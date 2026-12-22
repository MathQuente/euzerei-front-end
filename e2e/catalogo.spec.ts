import { type Page, expect, test } from '@playwright/test'
import { IGDB_ID, mockApi } from './support'

const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

const game = (i: number) => ({
  igdbId: 100 + i,
  slug: `jogo-${i}`,
  name: `Jogo ${i}`,
  coverUrl: PIXEL,
  releaseDate: 1431907200,
  platforms: ['PC'],
  rating: 80,
  genres: ['Adventure'],
  summary: 'An English summary.',
  category: 0,
  parentGameId: null,
})

const games = (count: number) =>
  Array.from({ length: count }, (_, i) => game(i))

async function mockCatalog(page: Page) {
  const asked: string[] = []
  await mockApi(page, { signedIn: false })
  await page.route('**/api/games?**', route => {
    const q = new URL(route.request().url()).searchParams
    asked.push(`${q.get('sortBy')} ${q.get('sortOrder')} ${q.get('pageIndex')}`)
    return route.fulfill({ json: { games: games(48), total: 200 } })
  })
  return asked
}

test('o catálogo abre por popularidade', async ({ page }) => {
  const asked = await mockCatalog(page)
  await page.goto('/games')
  await expect(
    page.getByRole('button', { name: 'Ordenar Popularidade' })
  ).toBeVisible()
  expect(asked[0]).toBe('popularity desc 0')
  await expect(page.getByPlaceholder('Buscar no catálogo')).toBeVisible()
  await page.getByRole('button', { name: 'Ordenar Popularidade' }).click()
  await expect(
    page.getByRole('menuitemradio', { name: 'Mais populares' })
  ).toBeVisible()
  await expect(page.getByRole('menuitemradio')).toHaveCount(5)
})

test('link antigo por nome, sem a ordem, continua A–Z', async ({ page }) => {
  const asked = await mockCatalog(page)
  await page.goto('/games?sortField=name')
  await expect(
    page.getByRole('button', { name: 'Ordenar Nome A–Z' })
  ).toBeVisible()
  expect(asked[0]).toBe('name asc 0')

  await page.getByRole('button', { name: 'Ordenar Nome A–Z' }).click()
  await page.getByRole('menuitemradio', { name: 'Popularidade' }).click()
  await page.keyboard.press('Escape')
  await page.goBack()
  await expect(
    page.getByRole('button', { name: 'Ordenar Nome A–Z' })
  ).toBeVisible()
})

test('trocar a ordem volta à página 1', async ({ page }) => {
  const asked = await mockCatalog(page)
  await page.goto('/games?page=3')
  await page.getByRole('button', { name: 'Ordenar Popularidade' }).click()
  await page.getByRole('menuitemradio', { name: 'Nome' }).click()
  await expect.poll(() => asked).toContain('name asc 0')
  expect(new URL(page.url()).searchParams.get('page')).toBeNull()
  expect(asked).not.toContain('name asc 2')
})

test('quem entra pelo botão volta ao jogo', async ({ page }) => {
  await mockApi(page, { signedIn: false })
  let signedIn = false
  await page.route('**/api/users/me', route =>
    signedIn
      ? route.fulfill({
          json: { user: { id: 'u1', userName: 'viewer', emailVerified: true } },
        })
      : route.fulfill({ status: 401, json: {} })
  )
  await page.route('**/api/auth/login', route => {
    signedIn = true
    return route.fulfill({ json: { user: { id: 'u1' } } })
  })
  await page.goto(`/games/${IGDB_ID}`)
  await page.getByRole('link', { name: 'Entrar para adicionar' }).click()
  await expect(page).toHaveURL(/\/auth\?tab=login/)
  await page.getByLabel('Email').fill('zz-viewer@example.test')
  await page.getByLabel('Senha', { exact: true }).fill('senha-de-teste-123')
  await page
    .getByRole('tabpanel')
    .getByRole('button', { name: 'Entrar', exact: true })
    .click()
  await expect(page).toHaveURL(/\/games\/the-witcher-3$/)
})

test('a janela do jogo tem o botão, o gênero em português e o aviso', async ({
  page,
}) => {
  await mockCatalog(page)
  await page.route('**/api/games/100', route =>
    route.fulfill({ json: { game: game(0), relatedGames: [] } })
  )
  await page.goto('/games')
  await page.locator('main img[alt]').first().click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('Aventura')).toBeVisible()
  await expect(dialog.locator('p[lang="en"]')).toHaveText('An English summary.')
  await expect(
    dialog.getByText('Descrição em inglês, fornecida pela IGDB.')
  ).toBeVisible()
  await dialog.getByRole('link', { name: 'Entrar para adicionar' }).click()
  await expect(page).toHaveURL(/\/auth\?tab=login/)
  expect(
    await page.evaluate(() => sessionStorage.getItem('redirectAfterLogin'))
  ).toBe('/games/jogo-0')
})

async function openHome(page: Page, motion: 'reduce' | 'no-preference') {
  await page.clock.setFixedTime(new Date('2026-07-15T12:00:00'))
  await page.emulateMedia({ reducedMotion: motion })
  await mockApi(page, { signedIn: false })
  await page.route('**/api/games/featured', route =>
    route.fulfill({
      json: {
        recentGames: games(8),
        futureGames: [],
        trendingGames: [],
        mostRatedGames: games(2),
      },
    })
  )
  await page.route('**/api/rating/*/average', route =>
    route.fulfill({
      json: {
        average: 5,
        count: route.request().url().includes('100') ? 1 : 7,
      },
    })
  )
  await page.goto('/')
}

// Posição da faixa do carrossel de lançamentos.
const trackPosition = (page: Page) =>
  page
    .locator('ul.touch-pan-y')
    .first()
    .evaluate(el => el.getBoundingClientRect().left)

async function expectStill(page: Page) {
  const before = await trackPosition(page)
  await page.waitForTimeout(3000)
  expect(await trackPosition(page)).toBe(before)
}

async function expectMoving(page: Page) {
  const before = await trackPosition(page)
  await expect
    .poll(() => trackPosition(page), { timeout: 8000 })
    .not.toBe(before)
}

test('a pausa resiste ao mouse e à troca de largura', async ({ page }) => {
  await openHome(page, 'no-preference')
  const carousel = page.locator('.season-room-carousel').first()
  await carousel.scrollIntoViewIfNeeded()
  await page.getByRole('button', { name: 'Pausar capas' }).last().click()
  await page.mouse.move(0, 0)
  await page.waitForTimeout(1000)
  await expectStill(page)
  await carousel.hover()
  await page.mouse.move(0, 0)
  await expectStill(page)
  await page.setViewportSize({ width: 700, height: 800 })
  await page.waitForTimeout(500)
  await expectStill(page)
  await page.getByRole('button', { name: 'Retomar capas' }).click()
  await page.mouse.move(0, 0)
  await expectMoving(page)
})

test('sem pausa, o mouse só segura enquanto está em cima', async ({ page }) => {
  await openHome(page, 'no-preference')
  const carousel = page.locator('.season-room-carousel').first()
  await carousel.hover()
  await page.waitForTimeout(1000)
  await expectStill(page)
  await page.mouse.move(0, 0)
  await expectMoving(page)
})

for (const action of ['arrastar', 'usar as setas'] as const) {
  test(`${action} para o carrossel de vez`, async ({ page }) => {
    await openHome(page, 'no-preference')
    const carousel = page.locator('.season-room-carousel').first()
    await carousel.scrollIntoViewIfNeeded()
    if (action === 'arrastar') {
      const box = (await carousel.boundingBox())!
      const y = box.y + 60
      await page.mouse.move(box.x + 400, y)
      await page.mouse.down()
      await page.mouse.move(box.x + 150, y, { steps: 10 })
      await page.mouse.up()
    } else {
      await page.getByRole('button', { name: 'Próximas capas' }).first().click()
    }
    await page.mouse.move(0, 0)
    await expect(
      page.getByRole('button', { name: 'Retomar capas' })
    ).toBeVisible()
    await page.waitForTimeout(1000)
    await expectStill(page)
  })
}

test('a parede de capas pausa e retoma', async ({ page }) => {
  await openHome(page, 'no-preference')
  const row = page.locator('.animate-wall-slide').first()
  const state = () =>
    row.evaluate(el => getComputedStyle(el).animationPlayState)
  await page.getByRole('button', { name: 'Pausar capas' }).first().click()
  await expect.poll(state).toBe('paused')
  await page.getByRole('button', { name: 'Retomar capas' }).click()
  await expect.poll(state).toBe('running')
})

test('com reduzir movimento não há botão de pausa', async ({ page }) => {
  await openHome(page, 'reduce')
  await expect(page.getByText('Lançamentos recentes')).toBeVisible()
  await expect(page.locator('ul.touch-pan-y li').first()).toBeVisible()
  await expect(
    page.getByRole('button', { name: /(Pausar|Retomar) capas/ })
  ).toHaveCount(0)
})

test('a home diz de quantas avaliações vem a nota', async ({ page }) => {
  await openHome(page, 'reduce')
  await expect(page.getByText('Mais bem avaliados')).toBeVisible()
  await expect(
    page.getByText('1 avaliação', { exact: true }).filter({ visible: true })
  ).toHaveCount(1)
  await expect(
    page.getByText('7 avaliações').filter({ visible: true })
  ).toHaveCount(1)
})

test('o campo do topo só alonga o texto quando cabe', async ({ page }) => {
  await mockCatalog(page)
  await page.setViewportSize({ width: 1280, height: 800 })
  await page.goto('/games')
  await expect(page.getByPlaceholder('Jogos e pessoas')).toBeVisible()
  await page.setViewportSize({ width: 900, height: 800 })
  await expect(page.getByPlaceholder('Buscar', { exact: true })).toBeVisible()
})

test('em breve, sem menu de ordem, mantém os mais próximos primeiro', async ({
  page,
}) => {
  const asked: string[] = []
  await mockApi(page, { signedIn: false })
  await page.route('**/api/games/comingSoon**', route => {
    const q = new URL(route.request().url()).searchParams
    asked.push(`${q.get('sortBy')} ${q.get('sortOrder')}`)
    return route.fulfill({ json: { games: games(4), total: 4 } })
  })
  await page.goto('/games/comingSoon?sortField=releaseDate')
  await expect.poll(() => asked[0]).toBe('releaseDate asc')
})

test('perfil público: escolher outra ordem muda a lista', async ({ page }) => {
  const asked: string[] = []
  await mockApi(page, { signedIn: false })
  await page.route('**/api/users/dono', route =>
    route.fulfill({
      json: {
        user: {
          id: 'u9',
          userName: 'dono',
          profilePicture: '',
          userBanner: '',
          followersCount: 0,
          followingCount: 0,
        },
      },
    })
  )
  await page.route('**/api/users/dono/games**', route => {
    const q = new URL(route.request().url()).searchParams
    asked.push(`${q.get('sortBy')} ${q.get('sortOrder')}`)
    return route.fulfill({
      json: {
        games: { PLAYED: games(4) },
        total: 4,
        totalPerStatus: [{ status: 'PLAYED', totalGames: 4 }],
      },
    })
  })
  await page.goto('/users/dono/playedGames')
  await page.getByRole('button', { name: /Finalização/ }).click()
  await page.getByRole('menuitemradio', { name: 'Nome' }).click()
  await expect(
    page.getByRole('menu', { name: 'Ordenar Nome A–Z' })
  ).toBeVisible()
  await expect.poll(() => asked.at(-1)).toBe('gameName asc')
  await page.getByRole('menuitemradio', { name: 'Z–A' }).click()
  await expect.poll(() => asked.at(-1)).toBe('gameName desc')
})

test('cadastro por e-mail volta ao jogo mesmo em outra aba', async ({
  page,
  context,
}) => {
  await mockApi(page, { signedIn: false })
  await page.route('**/api/auth/register', route =>
    route.fulfill({ status: 201, json: { message: 'ok' } })
  )
  await page.goto(`/games/${IGDB_ID}`)
  await page.getByRole('link', { name: 'Entrar para adicionar' }).click()
  await page.getByRole('tab', { name: 'Criar conta' }).click()
  const panel = page.getByRole('tabpanel')
  await panel.getByLabel('Email').fill('zz-novo@example.test')
  await panel.getByLabel('Senha', { exact: true }).fill('Senha-de-teste-123!')
  await panel.getByRole('checkbox').check()
  await panel.getByRole('button', { name: /Criar conta/ }).click()
  await expect(page.getByText('Confira seu e-mail')).toBeVisible()

  const mail = await context.newPage()
  await mockApi(mail, { signedIn: false })
  let confirmed = false
  await mail.route('**/api/users/me', route =>
    confirmed
      ? route.fulfill({ json: { user: { id: 'u1', userName: 'novo' } } })
      : route.fulfill({ status: 401, json: {} })
  )
  await mail.route('**/api/auth/register/confirm', route => {
    confirmed = true
    return route.fulfill({ json: { user: { id: 'u1' } } })
  })
  await mail.goto('/confirmar-cadastro?token=abc')
  await mail.locator('main').getByRole('button').click()
  await expect(mail).toHaveURL(/\/games\/the-witcher-3$/)
})

for (const [name, path, api] of [
  ['catálogo', '/games', '**/api/games?**'],
  ['em breve', '/games/comingSoon', '**/api/games/comingSoon**'],
]) {
  test(`${name}: erro da API mostra aviso e deixa tentar de novo`, async ({
    page,
  }) => {
    let down = true
    let answer = () => {}
    const held = new Promise<void>(resolve => {
      answer = resolve
    })
    await mockApi(page, { signedIn: false })
    await page.route(api, async route => {
      await held
      return down
        ? route.fulfill({ status: 500, json: {} })
        : route.fulfill({ json: { games: games(4), total: 4 } })
    })
    await page.goto(path)
    const retry = page.getByRole('button', { name: 'Tentar de novo' })
    await expect(page.locator('main .animate-pulse').first()).toBeVisible()
    await expect(retry).toBeHidden()
    answer()
    await expect(retry).toBeVisible({ timeout: 20_000 })
    down = false
    await retry.click()
    await expect(page.locator('main img[alt]')).toHaveCount(4)
  })
}

test('busca gigante na URL é cortada no limite da API', async ({ page }) => {
  const asked: number[] = []
  await mockApi(page, { signedIn: false })
  await page.route('**/api/games?**', route => {
    const query = new URL(route.request().url()).searchParams.get('query')
    asked.push(query?.length ?? 0)
    return route.fulfill({ json: { games: [], total: 0 } })
  })
  await page.goto(`/games?search=${'a'.repeat(400)}`)
  await expect.poll(() => asked[0]).toBe(100)
})
