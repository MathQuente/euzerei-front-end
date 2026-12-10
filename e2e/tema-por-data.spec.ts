import { expect, test } from '@playwright/test'
import { mockApi } from './support'

const season = (page: import('@playwright/test').Page) =>
  page.locator('html[data-season="natal"]')

for (const date of ['2026-12-10', '2027-01-01']) {
  test(`tema de Natal ativo em ${date}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`${date}T12:00:00`))
    await mockApi(page, { signedIn: false })
    await page.goto('/sobre')

    await expect(season(page)).toHaveCount(1)
    await expect(
      page.getByRole('button', { name: 'Tema de Natal' })
    ).toHaveAttribute('aria-pressed', 'true')
  })
}

for (const date of ['2027-01-02', '2027-07-15']) {
  test(`sem tema em ${date}`, async ({ page }) => {
    await page.clock.setFixedTime(new Date(`${date}T12:00:00`))
    await mockApi(page, { signedIn: false })
    await page.goto('/sobre')

    await expect(page.locator('footer')).toBeVisible()
    await expect(season(page)).toHaveCount(0)
    await expect(
      page.getByRole('button', { name: 'Tema de Natal' })
    ).toHaveCount(0)
  })
}

test('desligar o tema vale depois de recarregar', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-10T12:00:00'))
  await mockApi(page, { signedIn: false })
  await page.goto('/sobre')
  const toggle = page.getByRole('button', { name: 'Tema de Natal' })

  await toggle.click()
  await expect(season(page)).toHaveCount(0)
  await page.reload()
  await expect(toggle).toHaveAttribute('aria-pressed', 'false')
  await expect(season(page)).toHaveCount(0)

  await toggle.click()
  await expect(season(page)).toHaveCount(1)
})

test('aba aberta troca de tema ao voltar depois do fim do período', async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date('2027-01-01T23:50:00'))
  await mockApi(page, { signedIn: false })
  await page.goto('/sobre')
  await expect(season(page)).toHaveCount(1)

  await page.clock.setFixedTime(new Date('2027-01-02T00:10:00'))
  await page.evaluate(() =>
    document.dispatchEvent(new Event('visibilitychange'))
  )
  await expect(season(page)).toHaveCount(0)
})

test('a neve segue caindo e o botão do tema a para', async ({ page }) => {
  await page.clock.setFixedTime(new Date('2026-12-10T12:00:00'))
  await mockApi(page, { signedIn: false })
  await page.goto('/sobre')
  const snow = page.getByTestId('snowfall')

  await page.waitForTimeout(6000)
  await expect(snow).toBeVisible()
  await expect(snow.locator('span').first()).toHaveCSS(
    'animation-iteration-count',
    'infinite'
  )
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await expect(snow).toBeHidden()
  await page.emulateMedia({ reducedMotion: 'no-preference' })

  await page.getByRole('button', { name: 'Tema de Natal' }).click()
  await expect(snow).toHaveCount(0)
})
