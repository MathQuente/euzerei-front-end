import { type Locator, type Page, expect, test } from '@playwright/test'
import { IGDB_ID, mockApi } from './support'

const PLAYED = 1
const PLAYING = 3
const NAME = 'The Witcher 3'
const PIXEL =
  'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg=='

async function mockLibraryGame(
  page: Page,
  statusId: number,
  completedAt: string | null = null
) {
  await mockApi(page)
  await page.route('**/api/games?**', route =>
    route.fulfill({
      json: {
        games: [
          {
            igdbId: IGDB_ID,
            slug: 'the-witcher-3',
            name: NAME,
            coverUrl: PIXEL,
            releaseDate: 1431907200,
          },
        ],
        total: 1,
      },
    })
  )
  await page.route(`**/api/users/gameStatus/${IGDB_ID}`, route =>
    route.fulfill({
      json: {
        userGameStatus: { id: statusId, status: 'X' },
        endless: false,
        hundredPercent: false,
      },
    })
  )
  await page.route(`**/api/users/platforms/${IGDB_ID}`, route =>
    route.fulfill({
      json: {
        platforms: [
          {
            platform: 'STEAM',
            console: 'PC',
            hoursPlayed: 0,
            completions: 1,
            completedAt,
            accountHours: [],
          },
        ],
        totals: { hoursPlayed: 0, completions: 1, completedAt },
      },
    })
  )
  await page.route(`**/api/rating/${IGDB_ID}`, route =>
    route.fulfill({ json: { rating: 4.5 } })
  )
}

const rect = (locator: Locator) =>
  locator.evaluate(element => element.getBoundingClientRect().toJSON())

const overflow = (locator: Locator) =>
  locator.evaluate(element => element.scrollWidth - element.clientWidth)

async function openGameModal(page: Page) {
  await page.goto('/games')
  await page.locator(`main img[alt="${NAME}"]`).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByText('4,5')).toBeVisible()
  return dialog
}

async function statusRows(scope: Page | Locator) {
  const grid = scope
    .locator('button[aria-pressed]:visible', { hasText: 'Jogando' })
    .first()
    .locator('xpath=..')
  await expect(grid.getByRole('button')).toHaveCount(6)
  return grid.evaluate(element => {
    const buttons = Array.from(element.children) as HTMLElement[]
    return {
      rows: new Set(buttons.map(button => button.offsetTop)).size,
      overflowing: buttons
        .filter(
          button =>
            (button.querySelector('span')?.offsetWidth ?? 0) >
            button.clientWidth
        )
        .map(button => button.textContent),
    }
  })
}

async function openSteamEntry(page: Page) {
  await page.goto(`/games/${IGDB_ID}`)
  await page
    .locator('button[aria-expanded]:visible', { hasText: 'Steam' })
    .first()
    .click()
}

for (const width of [320, 360, 390]) {
  test.describe(`em ${width}px`, () => {
    test.use({ viewport: { width, height: 800 } })

    test('a janela do jogo não corta a nota nem os status', async ({
      page,
    }) => {
      await mockLibraryGame(page, PLAYING)
      const dialog = await openGameModal(page)

      expect(await overflow(dialog)).toBe(0)
      expect(await statusRows(dialog)).toEqual({ rows: 2, overflowing: [] })
      const label = await rect(dialog.getByText('Nota', { exact: true }))
      const value = await rect(dialog.getByText('4,5'))
      expect(value.top).toBeGreaterThanOrEqual(label.bottom)
    })

    for (const completedAt of [null, '2026-01-10T15:00:00.000Z']) {
      test(`a linha da data cabe ${completedAt ? 'preenchida' : 'vazia'}`, async ({
        page,
      }) => {
        await mockLibraryGame(page, PLAYED, completedAt)
        await openSteamEntry(page)
        const label = page.locator('label:visible', {
          hasText: 'Finalizado em',
        })
        const row = label.locator('xpath=..')

        await expect(row.locator('input')).toBeVisible()
        expect(await overflow(row)).toBe(0)
        expect((await rect(label)).height).toBeLessThan(24)
        if (!completedAt) {
          const skip = row.getByRole('button', { name: 'Não sei a data' })
          expect((await rect(skip)).height).toBeLessThan(24)
        }
      })
    }

    test('o erro da data não tira o campo do lugar', async ({ page }) => {
      await mockLibraryGame(page, PLAYED, '2026-01-10T15:00:00.000Z')
      await openSteamEntry(page)
      const input = page.locator('input[placeholder="dd/mm/aaaa"]:visible')
      const before = await rect(input)

      await input.fill('10/01/1960')
      await input.blur()

      await expect(page.getByText('anterior ao lançamento')).toBeVisible()
      expect(await rect(input)).toEqual(before)
    })

    test('o calendário cabe na tela', async ({ page }) => {
      await mockLibraryGame(page, PLAYED, '2026-09-10T15:00:00.000Z')
      await openSteamEntry(page)
      await page
        .locator('button[aria-label="Abrir calendário"]:visible')
        .click()
      const calendar = page.locator('[data-radix-popper-content-wrapper] > div')

      const box = await rect(calendar)
      expect(box.left).toBeGreaterThanOrEqual(0)
      expect(box.right).toBeLessThanOrEqual(width)
      const year = await rect(calendar.locator('select').last())
      const previous = await rect(calendar.locator('.rdp-button_previous'))
      expect(year.right).toBeLessThanOrEqual(previous.left)
      const day = await rect(calendar.locator('.rdp-day_button').first())
      expect(day.width).toBe(width < 360 ? 36 : 42)
    })
  })
}

test.describe('no computador', () => {
  test.use({ viewport: { width: 1280, height: 900 } })

  test('os seis status ficam numa linha e a nota ao lado do rótulo', async ({
    page,
  }) => {
    await mockLibraryGame(page, PLAYING)
    const dialog = await openGameModal(page)

    expect(await statusRows(dialog)).toEqual({ rows: 1, overflowing: [] })
    const label = await rect(dialog.getByText('Nota', { exact: true }))
    const value = await rect(dialog.getByText('4,5'))
    expect(value.top).toBeLessThan(label.bottom)

    await page.goto(`/games/${IGDB_ID}`)
    expect(await statusRows(page)).toEqual({ rows: 1, overflowing: [] })
  })
})
