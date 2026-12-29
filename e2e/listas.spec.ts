import { type Page, expect, test } from '@playwright/test'
import { VIEWER_ID, mockApi } from './support'

const LIST_ID = '44444444-4444-4444-8444-444444444444'
const PATH = `/listas/${LIST_ID}`

const item = (igdbId: number, name: string) => ({
  igdbId,
  name,
  slug: null,
  coverUrl: null,
  note: null,
  rating: null,
})

const LIST = {
  id: LIST_ID,
  title: 'Melhores',
  description: null,
  ranked: true,
  visibility: 'PUBLIC',
  version: 1,
  updatedAt: '2026-12-01T00:00:00.000Z',
  isOwner: true,
  owner: { id: VIEWER_ID, userName: 'viewer' },
  items: [item(1, 'Primeiro'), item(2, 'Segundo')],
  playedIds: [1],
  likesAmount: 0,
  likedByMe: false,
  reportedByMe: false,
  hidden: false,
  clonedFrom: null,
}

interface SavedBody {
  version: number
  items: { igdbId: number }[]
}

async function mockList(page: Page, saveStatus = 200) {
  await mockApi(page)
  const saves: SavedBody[] = []
  let current = LIST
  await page.route(`**/api/lists/${LIST_ID}`, async route => {
    if (route.request().method() === 'GET') {
      return route.fulfill({ json: current })
    }
    const body = route.request().postDataJSON() as SavedBody
    saves.push(body)
    // Segura a resposta: é nela que um segundo clique escaparia.
    await new Promise(resolve => setTimeout(resolve, 300))
    if (saveStatus !== 200) {
      return route.fulfill({ status: saveStatus, json: { message: 'x' } })
    }
    current = {
      ...current,
      version: body.version + 1,
      items: body.items.map(
        ({ igdbId }) => LIST.items.find(one => one.igdbId === igdbId) as never
      ),
    }
    return route.fulfill({ json: current })
  })
  return { saves }
}

async function moveFirstDown(page: Page) {
  await page.getByRole('button', { name: 'Arrastar Primeiro' }).focus()
  await page.keyboard.press('Space')
  await page.waitForTimeout(150)
  await page.keyboard.press('ArrowDown')
  await page.waitForTimeout(250)
  await page.keyboard.press('Space')
}

test('reordena pelo teclado e salva uma vez só, sem o aviso de saída', async ({
  page,
}) => {
  const { saves } = await mockList(page)
  await page.goto(`${PATH}/editar`)

  await moveFirstDown(page)
  await page.getByRole('button', { name: 'Salvar' }).dblclick()

  await expect(page).toHaveURL(new RegExp(`${PATH}$`))
  expect(saves).toHaveLength(1)
  expect(saves[0].version).toBe(1)
  expect(saves[0].items.map(one => one.igdbId)).toEqual([2, 1])
  await expect(page.getByRole('dialog')).toHaveCount(0)
})

test('conflito mantém o rascunho e oferece recarregar', async ({ page }) => {
  await mockList(page, 409)
  await page.goto(`${PATH}/editar`)

  await page.getByLabel('Título').fill('Outro nome')
  await page.getByRole('button', { name: 'Salvar' }).click()

  await expect(page.getByRole('alert')).toContainText('mudou em outro lugar')
  await expect(page.getByLabel('Título')).toHaveValue('Outro nome')
  await page.getByRole('button', { name: 'Recarregar lista' }).click()
  await expect(page.getByLabel('Título')).toHaveValue('Melhores')
})

test('sair com mudanças pede confirmação', async ({ page }) => {
  await mockList(page)
  await page.goto(`${PATH}/editar`)

  await page.getByRole('button', { name: 'Remover Segundo' }).click()
  await page.getByRole('button', { name: 'Cancelar' }).click()

  await expect(page.getByRole('dialog')).toContainText('nesta lista')
})

test('excluir pede confirmação e volta à biblioteca', async ({ page }) => {
  await mockList(page)
  let deletes = 0
  await page.route(`**/api/lists/${LIST_ID}`, route => {
    if (route.request().method() !== 'DELETE') return route.fallback()
    deletes++
    return route.fulfill({ status: 204 })
  })
  await page.goto(PATH)
  await expect(page.getByText('Você jogou 1 de 2')).toBeVisible()
  // A troca de rota leva o foco ao título; antes disso o menu fecharia.
  await expect(page.getByRole('heading', { level: 1 })).toBeFocused()

  await page.getByRole('button', { name: 'Mais ações' }).click()
  await page.getByRole('menuitem', { name: 'Excluir lista' }).click()
  expect(deletes).toBe(0)
  await page
    .getByRole('dialog')
    .getByRole('button', { name: 'Excluir lista' })
    .click()

  await expect(page).toHaveURL(/\/userLibrary$/)
  expect(deletes).toBe(1)
})

test('digitar enquanto salva não gera conflito no salvar seguinte', async ({
  page,
}) => {
  const { saves } = await mockList(page)
  await page.goto(`${PATH}/editar`)
  const title = page.getByLabel('Título')

  await title.fill('Um')
  await page.getByRole('button', { name: 'Salvar' }).click()
  await title.fill('Dois')
  await expect(page.getByRole('button', { name: 'Salvar' })).toBeEnabled()

  // Desfazer o que foi digitado não pode tirar a pessoa do editor sozinho.
  await title.fill('Um')
  await page.waitForTimeout(300)
  await expect(page).toHaveURL(/\/editar$/)

  await title.fill('Três')
  await page.getByRole('button', { name: 'Salvar' }).click()
  await expect(page).toHaveURL(new RegExp(`${PATH}$`))
  expect(saves.map(save => save.version)).toEqual([1, 2])
})

const AUTHOR_ID = '55555555-5555-4555-8555-555555555555'
const COPY_ID = '66666666-6666-4666-8666-666666666666'

const OTHERS_LIST = {
  ...LIST,
  isOwner: false,
  owner: { id: AUTHOR_ID, userName: 'marina' },
  likesAmount: 12,
  likedByMe: false,
  reportedByMe: false,
  hidden: false,
  clonedFrom: null,
}

/** Lista de outra pessoa; conta os pedidos de curtir, clonar e denunciar. */
async function mockVisit(
  page: Page,
  { likeStatus = 204, signedIn = true } = {}
) {
  await mockApi(page, { signedIn })
  const calls: string[] = []
  const current = { ...OTHERS_LIST }
  await page.route(`**/api/lists/${LIST_ID}**`, async route => {
    const method = route.request().method()
    const action = route.request().url().split(LIST_ID)[1]
    if (!action) return route.fulfill({ json: current })
    calls.push(`${method} ${action}`)
    await new Promise(resolve => setTimeout(resolve, 300))
    if (action === '/like') {
      if (likeStatus === 204) {
        current.likedByMe = method === 'PUT'
        current.likesAmount = 12 + Number(current.likedByMe)
      }
      return route.fulfill({ status: likeStatus })
    }
    if (action === '/clone') {
      return route.fulfill({ status: 201, json: { id: COPY_ID } })
    }
    current.reportedByMe = true
    return route.fulfill({ status: 201, json: { reported: true } })
  })
  return { calls }
}

test('curte na hora e tira a curtida', async ({ page }) => {
  const { calls } = await mockVisit(page)
  await page.goto(PATH)

  await page.getByRole('button', { name: 'Curtir 12' }).click()
  const liked = page.getByRole('button', { name: 'Curtida 13' })
  await expect(liked).toHaveAttribute('aria-pressed', 'true')
  await expect(liked).not.toHaveAttribute('aria-disabled', 'true')
  await liked.click()

  await expect(page.getByRole('button', { name: 'Curtir 12' })).toBeVisible()
  expect(calls).toEqual(['PUT /like', 'DELETE /like'])
})

test('desfaz a curtida que o servidor recusou', async ({ page }) => {
  await mockVisit(page, { likeStatus: 500 })
  await page.goto(PATH)

  await page.getByRole('button', { name: 'Curtir 12' }).click()

  await expect(page.getByRole('button', { name: 'Curtida 13' })).toBeVisible()
  await expect(page.getByRole('button', { name: 'Curtir 12' })).toBeVisible()
})

test('clonar duas vezes seguidas cria uma cópia só', async ({ page }) => {
  const { calls } = await mockVisit(page)
  await page.goto(PATH)

  await page.getByRole('button', { name: 'Clonar' }).dblclick()

  await expect(page).toHaveURL(new RegExp(`/listas/${COPY_ID}/editar$`))
  expect(calls).toEqual(['POST /clone'])
})

test('denuncia uma vez e o menu passa a dizer Denunciada', async ({ page }) => {
  const { calls } = await mockVisit(page)
  await page.goto(PATH)

  // A página foca o título ao abrir; um menu aberto antes disso fecharia.
  await expect(page.getByRole('heading', { name: 'Melhores' })).toBeFocused()
  await page.getByRole('button', { name: 'Mais ações' }).click()
  await page.getByRole('menuitem', { name: 'Denunciar' }).click()
  await page.getByRole('radio', { name: 'Spam ou propaganda' }).click()
  await page.getByRole('button', { name: 'Enviar denúncia' }).click()
  await expect(page.getByRole('dialog')).toBeHidden()
  await page.getByRole('button', { name: 'Mais ações' }).click()

  await expect(
    page.getByRole('menuitem', { name: 'Denunciada' })
  ).toHaveAttribute('aria-disabled', 'true')
  expect(calls).toEqual(['POST /reports'])
})

test('sem conta, curtir leva à entrada e guarda a volta', async ({ page }) => {
  const { calls } = await mockVisit(page, { signedIn: false })
  await page.goto(PATH)

  await expect(page.getByRole('button', { name: 'Mais ações' })).toHaveCount(0)
  await page.getByRole('button', { name: 'Curtir 12' }).click()

  await expect(page).toHaveURL(/\/auth$/)
  expect(
    await page.evaluate(() => sessionStorage.getItem('redirectAfterLogin'))
  ).toBe(PATH)
  expect(calls).toEqual([])
})

test.describe('compartilhar lista', () => {
  async function open(page: Page, over: object) {
    await mockApi(page)
    await page.route(`**/api/lists/${LIST_ID}`, route =>
      route.fulfill({ json: { ...LIST, ...over } })
    )
    await page.goto(PATH)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  }

  test('pública: menu com o link e a imagem, que sai em 1080x1920', async ({
    page,
  }) => {
    await open(page, {})
    await page.getByRole('button', { name: 'Compartilhar' }).click()
    await expect(
      page.getByRole('menuitem', { name: 'Copiar link' })
    ).toBeVisible()
    await page
      .getByRole('menuitem', { name: 'Imagem para o Instagram' })
      .click()

    const preview = page.getByRole('img', { name: 'Imagem da lista Melhores' })
    await expect(preview).toBeVisible()
    await expect(page.getByRole('dialog').locator(':focus')).toHaveCount(1)
    expect(
      await preview.evaluate((img: HTMLImageElement) => [
        img.naturalWidth,
        img.naturalHeight,
      ])
    ).toEqual([1080, 1920])
    const download = page.waitForEvent('download')
    await page.getByRole('button', { name: 'Baixar imagem' }).click()
    expect((await download).suggestedFilename()).toBe(
      'euzerei-lista-melhores.png'
    )
    await page.getByRole('button', { name: 'Fechar' }).click()
    await expect(
      page.getByRole('button', { name: 'Compartilhar' })
    ).toBeFocused()
  })

  test('privada: só a imagem, com aviso e sem link', async ({ page }) => {
    await open(page, { visibility: 'PRIVATE' })
    await expect(
      page.getByRole('button', { name: 'Compartilhar' })
    ).toHaveCount(0)
    await page.getByRole('button', { name: 'Imagem para o Instagram' }).click()

    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('só você consegue abrir')
    await expect(dialog.getByText('Copiar link')).toHaveCount(0)
  })

  test('oculta: nem link nem imagem', async ({ page }) => {
    await open(page, { hidden: true })
    for (const name of [
      'Compartilhar',
      'Imagem para o Instagram',
      'Copiar link',
    ])
      await expect(page.getByRole('button', { name })).toHaveCount(0)
  })

  test('sem jogos: a pública só copia o link', async ({ page }) => {
    await open(page, { items: [], playedIds: null })
    await expect(
      page.getByRole('button', { name: 'Copiar link' })
    ).toBeVisible()
    await expect(
      page.getByRole('button', { name: 'Compartilhar' })
    ).toHaveCount(0)
  })
})
