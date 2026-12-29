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
