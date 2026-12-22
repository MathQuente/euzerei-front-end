import { type Page, expect, test } from '@playwright/test'
import { AUTHOR_A, VIEWER_ID, mockApi } from './support'

const profile = (id: string, userName: string) => ({
  id,
  userName,
  profilePicture: '',
  userBanner: null,
  gamesAmount: 214,
  totalHoursPlayed: 1532,
  followersCount: 0,
  followingCount: 0,
})

const library = {
  games: {
    PLAYED: [],
    PLAYING: [],
    PAUSED: [],
    BACKLOG: [],
    DROPPED: [],
    WISHLIST: [],
    REPLAYING: [],
  },
  totalPerStatus: [{ status: 'PLAYED', totalGames: 87 }],
  total: 214,
}

async function mockProfiles(page: Page, favoritesStatus = () => 200) {
  await mockApi(page)
  await page.route('**/api/users/me', route =>
    route.fulfill({
      json: {
        user: {
          ...profile(VIEWER_ID, 'ana_joga'),
          email: 'zz-viewer@example.test',
          emailVerified: true,
          steamAccounts: [],
          psnAccounts: [],
          xboxAccounts: [],
        },
      },
    })
  )
  for (const [id, name] of [
    [VIEWER_ID, 'ana_joga'],
    [AUTHOR_A, 'outra'],
  ]) {
    for (const ref of [id, name]) {
      await page.route(`**/api/users/${ref}`, route =>
        route.fulfill({ json: { user: profile(id, name) } })
      )
      await page.route(`**/api/users/${ref}/games**`, route =>
        route.fulfill({ json: library })
      )
    }
    await page.route(`**/api/users/${id}/favorites`, route => {
      const status = favoritesStatus()
      return route.fulfill({ status, json: { games: [] } })
    })
  }
  await page.route('**/api/users/userGames**', route =>
    route.fulfill({ json: library })
  )
}

const shareButton = (page: Page) =>
  page.getByRole('button', { name: 'Compartilhar', exact: true })

async function openCard(page: Page) {
  await shareButton(page).click()
  await page.getByRole('menuitem', { name: 'Imagem para o Instagram' }).click()
  return page.getByRole('dialog', { name: 'Imagem para o Instagram' })
}

const size = (page: Page) =>
  page
    .getByRole('img', { name: /Card do perfil/ })
    .evaluate((img: HTMLImageElement) => [img.naturalWidth, img.naturalHeight])

for (const path of ['/userLibrary', '/users/ana_joga']) {
  test(`gera e baixa o card em ${path}`, async ({ page }) => {
    await mockProfiles(page)
    await page.goto(path)
    const dialog = await openCard(page)

    await expect(dialog.getByRole('img')).toBeVisible()
    expect(await size(page)).toEqual([1080, 1920])
    const download = page.waitForEvent('download')
    await dialog.getByRole('button', { name: 'Baixar imagem' }).click()
    expect((await download).suggestedFilename()).toBe('euzerei-ana_joga.png')

    await page.keyboard.press('Escape')
    await expect(shareButton(page)).toBeFocused()
    await shareButton(page).click()
    await expect(
      page.getByRole('menuitem', { name: 'Copiar link' })
    ).toBeVisible()
  })
}

test('no perfil de outra pessoa não há imagem', async ({ page }) => {
  await mockProfiles(page)
  await page.goto('/users/outra')
  await expect(shareButton(page)).toBeVisible()
  await shareButton(page).click()
  await expect(
    page.getByRole('menuitem', { name: 'Imagem para o Instagram' })
  ).toHaveCount(0)
})

test('se os favoritos falham, avisa e tenta de novo', async ({ page }) => {
  let failing = true
  await mockProfiles(page, () => (failing ? 500 : 200))
  await page.goto('/users/ana_joga')
  const dialog = await openCard(page)

  await expect(dialog.getByText('Não deu para gerar a imagem.')).toBeVisible({
    timeout: 20_000,
  })
  failing = false
  await dialog.getByRole('button', { name: 'Tentar de novo' }).click()
  await expect(dialog.getByRole('img')).toBeVisible()
})

test.describe('em 320px', () => {
  test.use({ viewport: { width: 320, height: 640 } })

  test('o aparelho recebe só o arquivo e a janela cabe', async ({ page }) => {
    await page.addInitScript(() => {
      const shared: string[] = []
      Object.assign(window, { shared })
      navigator.canShare = () => true
      navigator.share = async data => {
        shared.push(
          `${Object.keys(data ?? {}).join()} ${data?.files?.[0].type}`
        )
      }
    })
    await mockProfiles(page)
    await page.goto('/users/ana_joga')
    const dialog = await openCard(page)

    await dialog.getByRole('button', { name: 'Compartilhar imagem' }).click()
    expect(await page.evaluate(() => Reflect.get(window, 'shared'))).toEqual([
      'files image/png',
    ])
    expect(await dialog.evaluate(d => d.scrollWidth - d.clientWidth)).toBe(0)
  })
})

test('voltar a outro perfil e avançar não reabre a janela', async ({
  page,
}) => {
  await mockProfiles(page)
  // Navegação interna, como um link: `goto` recarregaria a página inteira.
  const visit = (path: string) =>
    page.evaluate(to => {
      history.pushState({}, '', to)
      dispatchEvent(new PopStateEvent('popstate'))
    }, path)
  await page.goto('/users/outra')
  await expect(shareButton(page)).toBeVisible()
  await visit('/users/ana_joga')
  await openCard(page)
  await page.goBack()
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.getByRole('heading', { name: '@outra' })).toBeVisible()
  await page.goForward()
  // `includeHidden`: com a janela aberta o resto da página sai da árvore.
  await expect(
    page.getByRole('heading', { name: '@ana_joga', includeHidden: true })
  ).toBeVisible()
  await expect(page.getByRole('dialog')).toHaveCount(0)
})
