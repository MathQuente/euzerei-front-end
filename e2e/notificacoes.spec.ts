import { type Page, expect, test } from '@playwright/test'
import { IGDB_ID, mockApi, problem } from './support'

const START = `/games/${IGDB_ID}/reviews`

const items = [
  {
    id: 'a1111111-1111-4111-8111-111111111111',
    type: 'NEW_FOLLOWER',
    createdAt: '2026-12-10T12:00:00.000Z',
    read: false,
    data: {},
    actor: {
      id: 'b2222222-2222-4222-8222-222222222222',
      userName: 'ana',
      profilePicture: null,
    },
  },
  {
    id: 'c3333333-3333-4333-8333-333333333333',
    type: 'IMPORT_FINISHED',
    createdAt: '2026-12-09T12:00:00.000Z',
    read: false,
    data: { store: 'steam', added: 2, updated: 0, warning: false },
    actor: null,
  },
]

/** API simulada com estado: o que é marcado como lido continua lido. */
async function mockNotifications(
  page: Page,
  options: { failFirstList?: boolean; empty?: boolean } = {}
) {
  const state = options.empty ? [] : items.map(item => ({ ...item }))
  const marked: unknown[] = []
  let lists = 0
  await mockApi(page)
  await page.route('**/api/notifications/unread-count', route =>
    route.fulfill({
      status: 200,
      json: { count: state.filter(item => !item.read).length },
    })
  )
  await page.route(
    url => url.pathname === '/api/notifications',
    route => {
      if (options.failFirstList && lists++ < 4) {
        return route.fulfill(problem(500))
      }
      return route.fulfill({
        status: 200,
        json: { items: state, nextCursor: null },
      })
    }
  )
  await page.route('**/api/notifications/read', route => {
    const body = route.request().postDataJSON()
    marked.push(body)
    for (const item of state) {
      if (body.before || body.ids.includes(item.id)) item.read = true
    }
    return route.fulfill({ status: 204 })
  })
  return { marked }
}

const bell = (page: Page) => page.getByRole('button', { name: /^Notificações/ })

test('mostra a contagem e abrir não marca como lida', async ({ page }) => {
  const api = await mockNotifications(page)
  await page.goto(START)

  await expect(bell(page)).toHaveAccessibleName('Notificações, 2 não lidas')
  await bell(page).click()

  const panel = page.getByRole('dialog', { name: 'Notificações' })
  await expect(panel.getByText('@ana começou a seguir você')).toBeVisible()
  await expect(
    panel.getByText('Importação da Steam concluída: 2 jogos novos')
  ).toBeVisible()
  expect(api.marked).toEqual([])
})

test('clicar num aviso marca só ele e navega', async ({ page }) => {
  const api = await mockNotifications(page)
  await page.goto(START)
  await bell(page).click()

  await page.getByRole('link', { name: /@ana começou/ }).click()

  await expect(page).toHaveURL(/\/users\/ana$/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(bell(page)).toHaveAccessibleName('Notificações, 1 não lida')
  expect(api.marked).toEqual([{ ids: [items[0].id] }])
})

test('marcar todas usa a data do aviso mais novo', async ({ page }) => {
  const api = await mockNotifications(page)
  await page.goto(START)
  await bell(page).click()

  await page.getByRole('button', { name: 'Marcar todas como lidas' }).click()

  await expect(bell(page)).toHaveAccessibleName('Notificações')
  expect(api.marked).toEqual([{ before: items[0].createdAt }])
})

test('Esc fecha o painel e devolve o foco ao sino', async ({ page }) => {
  await mockNotifications(page)
  await page.goto(START)
  await bell(page).focus()
  await page.keyboard.press('Enter')
  await expect(page.getByRole('dialog')).toBeVisible()

  await page.keyboard.press('Escape')

  await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(bell(page)).toBeFocused()
})

test('estado vazio', async ({ page }) => {
  await mockNotifications(page, { empty: true })
  await page.goto(START)
  await bell(page).click()

  await expect(page.getByText('Nada por aqui ainda')).toBeVisible()
  await expect(
    page.getByRole('button', { name: 'Marcar todas como lidas' })
  ).toBeDisabled()
})

test('erro com nova tentativa', async ({ page }) => {
  await mockNotifications(page, { failFirstList: true })
  await page.goto(START)
  await bell(page).click()

  await page
    .getByRole('button', { name: 'Tentar novamente' })
    .click({ timeout: 20_000 })

  await expect(page.getByText('@ana começou a seguir você')).toBeVisible()
})

test('no celular o sino fica ao lado do menu e o painel cabe na tela', async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 700 })
  await mockNotifications(page)
  await page.goto(START)

  await expect(bell(page)).toBeVisible()
  await expect(page.getByRole('button', { name: 'Abrir menu' })).toBeVisible()
  await bell(page).click()

  const box = await page.getByRole('dialog').boundingBox()
  expect(box?.x).toBeGreaterThanOrEqual(0)
  expect((box?.x ?? 0) + (box?.width ?? 0)).toBeLessThanOrEqual(375)
})

test('visitante não vê o sino', async ({ page }) => {
  await mockApi(page, { signedIn: false })
  await page.goto(START)

  await expect(page.getByRole('link', { name: 'Entrar' }).first()).toBeVisible()
  await expect(bell(page)).toHaveCount(0)
})

for (const from of ['/configuracoes/importar', START]) {
  test(`aviso de importação leva ao cartão da loja, saindo de ${from}`, async ({
    page,
  }) => {
    await mockNotifications(page)
    await page.route('**/api/users/me', route =>
      route.fulfill({
        status: 200,
        json: {
          user: {
            id: '11111111-1111-4111-8111-111111111111',
            userName: 'viewer',
            email: 'zz-viewer@example.test',
            emailVerified: true,
            steamAccounts: [{ id: 's1', steamId: '1', personaName: 'zz' }],
            psnAccounts: [],
            xboxAccounts: [],
          },
        },
      })
    )
    await page.goto(from)
    await bell(page).click()

    await page.getByRole('link', { name: /Importação da Steam/ }).click()

    await expect(page).toHaveURL(/\/configuracoes\/importar#plataforma-steam$/)
    await expect(page.locator('#plataforma-steam')).toBeFocused()
    await expect(page.locator('#plataforma-steam')).toHaveCSS(
      'animation-name',
      'target-flash'
    )
    // O foco continua no cartão depois que o painel fecha e a tela assenta.
    await page.waitForTimeout(700)
    await expect(page.locator('#plataforma-steam')).toBeFocused()
    await expect(page.locator('#plataforma-steam')).toBeInViewport()
    // O destaque para sozinho.
    await expect(page.locator('#plataforma-steam')).not.toHaveAttribute(
      'data-flash'
    )
    await expect(page.locator('#plataforma-steam')).toHaveCSS(
      'animation-name',
      'none'
    )
  })
}

test('com redução de movimento o destaque é fixo e também some', async ({
  page,
}) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await mockNotifications(page)
  await page.route('**/api/users/me', route =>
    route.fulfill({
      status: 200,
      json: {
        user: {
          id: '11111111-1111-4111-8111-111111111111',
          userName: 'viewer',
          email: 'zz-viewer@example.test',
          emailVerified: true,
          steamAccounts: [{ id: 's1', steamId: '1', personaName: 'zz' }],
          psnAccounts: [],
          xboxAccounts: [],
        },
      },
    })
  )
  await page.goto('/configuracoes/importar')
  await bell(page).click()
  await page.getByRole('link', { name: /Importação da Steam/ }).click()
  const card = page.locator('#plataforma-steam')

  await expect(card).toHaveAttribute('data-flash', '')
  await expect(card).toHaveCSS('animation-name', 'none')
  await expect(card).not.toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
  await expect(card).not.toHaveAttribute('data-flash')
  await expect(card).toHaveCSS('background-color', 'rgba(0, 0, 0, 0)')
})

const COVER = 'https://images.igdb.com/igdb/image/upload/t_cover_big/zz.jpg'
const PIXEL =
  'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

for (const cover of ['carrega', 'falha'] as const) {
  test(`aviso de lançamento leva à página do jogo, quando a capa ${cover}`, async ({
    page,
  }) => {
    await mockApi(page)
    await page.route(COVER, route =>
      cover === 'carrega'
        ? route.fulfill({
            status: 200,
            contentType: 'image/png',
            body: Buffer.from(PIXEL, 'base64'),
          })
        : route.fulfill({ status: 404 })
    )
    await page.route('**/api/notifications/unread-count', route =>
      route.fulfill({ status: 200, json: { count: 1 } })
    )
    await page.route(
      url => url.pathname === '/api/notifications',
      route =>
        route.fulfill({
          status: 200,
          json: {
            items: [
              {
                id: 'd4444444-4444-4444-8444-444444444444',
                type: 'WISHLIST_RELEASED',
                createdAt: '2026-12-10T03:05:00.000Z',
                read: false,
                data: {
                  igdbId: IGDB_ID,
                  name: 'The Witcher 3',
                  slug: 'the-witcher-3',
                  coverUrl: COVER,
                },
                actor: null,
              },
            ],
            nextCursor: null,
          },
        })
    )
    await page.route('**/api/notifications/read', route =>
      route.fulfill({ status: 204 })
    )
    await page.goto('/sobre')
    await bell(page).click()
    const link = page.getByRole('link', { name: /The Witcher 3 já saiu/ })

    await expect(link).toContainText('Da sua lista de desejos')
    if (cover === 'carrega') {
      await expect(link.locator('img')).toHaveAttribute('src', COVER)
    } else {
      await expect(link.locator('img')).toHaveCount(0)
      await expect(link.locator('svg')).toBeVisible()
    }
    await link.click()

    await expect(page).toHaveURL(/\/games\/the-witcher-3$/)
  })
}

for (const from of ['/sobre', START]) {
  test(`aviso de moderação leva à própria análise, saindo de ${from}`, async ({
    page,
  }) => {
    await mockApi(page)
    await page.route('**/api/users/gameStatus/**', route =>
      route.fulfill({
        status: 200,
        json: { userGameStatus: { id: 1, status: 'PLAYED' } },
      })
    )
    // A análise só aparece oculta depois do aviso: o clique tem de rebuscar.
    let reads = 0
    await page.route(`**/api/reviews/${IGDB_ID}`, route =>
      route.fulfill({
        status: 200,
        json: {
          review: {
            text: 'Minha análise',
            updatedAt: '2026-12-01T12:00:00.000Z',
            hidden: from === START ? reads++ > 0 : true,
          },
        },
      })
    )
    await page.route('**/api/notifications/unread-count', route =>
      route.fulfill({ status: 200, json: { count: 1 } })
    )
    await page.route(
      url => url.pathname === '/api/notifications',
      route =>
        route.fulfill({
          status: 200,
          json: {
            items: [
              {
                id: 'e5555555-5555-4555-8555-555555555555',
                type: 'REVIEW_HIDDEN',
                createdAt: '2026-12-10T12:00:00.000Z',
                read: false,
                data: {
                  igdbId: IGDB_ID,
                  name: 'The Witcher 3',
                  slug: null,
                  coverUrl: null,
                  reason: 'SPOILER',
                },
                actor: null,
              },
            ],
            nextCursor: null,
          },
        })
    )
    await page.route('**/api/notifications/read', route =>
      route.fulfill({ status: 204 })
    )
    await page.goto(from)
    await bell(page).click()
    const link = page.getByRole('link', { name: /foi ocultada/ })
    await expect(link).toContainText('Motivo: spoiler')

    await link.click()

    await expect(page).toHaveURL(/\/games\/[^\/]+\/reviews#sua-analise$/)
    const card = page.locator('#sua-analise')
    await expect(card).toBeFocused()
    await expect(card).toHaveCSS('animation-name', 'target-flash')
    await expect(card).toContainText('Oculta pela moderação')
    await expect(card).not.toHaveAttribute('data-flash')
  })
}
