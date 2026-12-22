import { type Page, expect, test } from '@playwright/test'
import { mockApi } from './support'

const bar = (page: Page) =>
  page.getByRole('navigation', { name: 'Barra de navegação' })
const tab = (page: Page, name: string) => bar(page).getByRole('link', { name })
const field = (page: Page) => page.locator('#busca-pagina')
const account = (page: Page) => page.getByRole('button', { name: 'Sua conta' })

test.describe('celular', () => {
  test.use({ viewport: { width: 390, height: 844 } })

  test('a aba da rota atual fica marcada', async ({ page }) => {
    await mockApi(page)
    for (const [url, name] of [
      ['/', 'Início'],
      ['/games/1942', 'Jogos'],
      ['/search/zelda', 'Buscar'],
      ['/userLibrary', 'Biblioteca'],
    ]) {
      await page.goto(url)
      await expect(tab(page, name)).toHaveAttribute('aria-current', 'page')
      await expect(bar(page).locator('[aria-current]')).toHaveCount(1)
    }
    await page.goto('/sobre')
    await expect(tab(page, 'Início')).toBeVisible()
    await expect(bar(page).locator('[aria-current]')).toHaveCount(0)
  })

  test('sem conta a última aba é Entrar e o topo oferece criar conta', async ({
    page,
  }) => {
    await mockApi(page, { signedIn: false })
    await page.goto('/auth?tab=signUp')
    await expect(tab(page, 'Entrar')).toHaveAttribute('aria-current', 'page')
    await expect(tab(page, 'Biblioteca')).toHaveCount(0)
    await expect(account(page)).toHaveCount(0)
    await expect(
      page.getByRole('link', { name: 'Criar conta' }).first()
    ).toBeVisible()
  })

  test('tocar na aba atual volta ao topo mesmo mudando só a página', async ({
    page,
  }) => {
    await mockApi(page)
    await page.goto('/games?page=3')
    await expect(tab(page, 'Jogos')).toBeVisible()
    await page.evaluate(() => {
      document.body.style.minHeight = '3000px'
      window.scrollTo(0, 1500)
    })
    await tab(page, 'Jogos').click()
    await expect(page).toHaveURL(/\/games$/)
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0)
  })

  test('buscar: foco só na tela vazia, termo mantido e teclado fechado', async ({
    page,
  }) => {
    await mockApi(page)
    await page.goto('/')
    await tab(page, 'Buscar').click()
    await expect(page).toHaveURL(/\/search$/)
    await expect(field(page)).toBeFocused()

    await field(page).fill('zelda')
    await field(page).press('Enter')
    await expect(page).toHaveURL(/\/search\/zelda$/)
    await expect(field(page)).toHaveValue('zelda')
    await expect(field(page)).not.toBeFocused()

    await tab(page, 'Buscar').click()
    await expect(field(page)).toBeFocused()
    await expect(page).toHaveURL(/\/search\/zelda$/)

    // Nos resultados o campo continua montado: enviar também fecha o teclado.
    // O mesmo termo duas vezes: repetir a busca não pode esvaziar o campo.
    for (const term of ['mario', 'mario']) {
      await field(page).fill(term)
      await field(page).press('Enter')
      await expect(page).toHaveURL(/\/search\/mario$/)
      await expect(field(page)).not.toBeFocused()
      await expect(field(page)).toHaveValue(term)
    }

    await page.reload()
    await expect(field(page)).toHaveValue('mario')
    await expect(field(page)).not.toBeFocused()
  })

  test('menu do avatar leva ao destino e o foco vai para o título', async ({
    page,
  }) => {
    await mockApi(page)
    await page.goto('/')
    await account(page).click()
    await expect(
      page.getByRole('menuitem', { name: 'Ver perfil público' })
    ).toHaveAttribute('href', '/users/viewer')
    await expect(
      page.getByRole('menuitem', { name: 'Configurações' })
    ).toBeVisible()
    await page.getByRole('menuitem', { name: 'Roleta' }).click()
    await expect(page).toHaveURL(/\/roleta$/)
    // O Radix devolve o foco ao avatar num passo depois de fechar.
    await page.waitForTimeout(300)
    await expect(page.locator('main h1')).toBeFocused()
  })

  test('o conteúdo da página passa por baixo da barra', async ({ page }) => {
    await mockApi(page)
    await page.goto('/')
    await expect(tab(page, 'Início')).toBeVisible()
    // A coroa do favorito usa z-index 40, o maior dentro do <main>.
    await page.evaluate(() => {
      const probe = document.createElement('div')
      probe.style.cssText = 'position:fixed;inset:0;z-index:40'
      document.querySelector('main')?.append(probe)
    })
    await tab(page, 'Jogos').click({ trial: true, timeout: 3000 })

    // Modais vão para o <body> com z-40 no fundo escuro: continuam cobrindo a barra.
    const covered = await page.evaluate(() => {
      const overlay = document.createElement('div')
      overlay.style.cssText = 'position:fixed;inset:0;z-index:40'
      document.body.append(overlay)
      return document.elementFromPoint(150, innerHeight - 20) === overlay
    })
    expect(covered).toBe(true)
  })

  test('tema no menu liga e desliga sem fechar', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2026-12-10T12:00:00'))
    await mockApi(page)
    await page.goto('/')
    await account(page).click()
    const theme = page.getByRole('menuitemcheckbox', { name: 'Tema de Natal' })
    await expect(theme).toBeChecked()
    await theme.click()
    await expect(theme).not.toBeChecked()
    await expect(page.locator('html')).not.toHaveAttribute('data-season')
  })

  test('sair pelo menu encerra a sessão', async ({ page }) => {
    await mockApi(page)
    await page.route('**/api/auth/logout', route =>
      route.fulfill({ status: 204 })
    )
    await page.goto('/')
    await account(page).click()
    const request = page.waitForRequest('**/api/auth/logout')
    await page.getByRole('menuitem', { name: 'Sair' }).click()
    expect((await request).method()).toBe('POST')
  })
})

test('no computador não há barra e o menu do avatar substitui o Sair', async ({
  page,
}) => {
  await mockApi(page)
  await page.goto('/games/1942')
  await expect(bar(page)).toBeHidden()
  const nav = page.getByRole('navigation', { name: 'Principal' })
  await expect(nav.getByRole('link', { name: 'Jogos' })).toHaveAttribute(
    'aria-current',
    'page'
  )
  await expect(nav.getByRole('button', { name: 'Sair' })).toHaveCount(0)
  await nav.getByRole('button', { name: 'Sua conta' }).click()
  await expect(page.getByRole('menuitem', { name: 'Sair' })).toBeVisible()
})

test('em 768px sem conta o topo não aperta', async ({ page }) => {
  await page.setViewportSize({ width: 768, height: 800 })
  await mockApi(page, { signedIn: false })
  await page.goto('/')
  const nav = page.getByRole('navigation', { name: 'Principal' })
  const box = async (locator: ReturnType<typeof nav.getByRole>) => {
    const found = await locator.boundingBox()
    if (!found) throw new Error('fora da tela')
    return found
  }
  const logo = await box(nav.getByRole('img', { name: 'EuZerei' }))
  const home = await box(nav.getByRole('link', { name: 'Início' }))
  const signUp = await box(nav.getByRole('link', { name: 'Criar conta' }))
  expect(home.x - (logo.x + logo.width)).toBeGreaterThanOrEqual(12)
  expect(signUp.height).toBeLessThan(40)
})
