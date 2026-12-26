import { readFile } from 'node:fs/promises'
import { expect, test, type Page } from '@playwright/test'
import { checkAccessibility } from './accessibility'

test.use({ locale: 'vi-VN' })
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const saved = (page: Page) => page.evaluate(() => localStorage.getItem('miningly.project'))
const study = (page: Page) =>
  page.getByRole('dialog', { name: /When does the preferred source year change/ })

async function open(page: Page) {
  await button(page, 'Find best transfer').press('Enter')
  await button(page, 'Test sensitivity').press('Enter')
  await expect(study(page)).toBeVisible()
}

async function download(page: Page, format: string) {
  await button(page, 'Export CSV').click()
  await page.getByRole('combobox', { name: 'Excel number format' }).selectOption(format)
  const event = page.waitForEvent('download')
  await button(page, 'Download CSV').click()
  return readFile(await (await event).path())
}

test('read both sweeps from overloaded demo B without accessing storage or applying a move', async ({
  page,
  isMobile,
  hasTouch,
}) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 740 })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        document.documentElement.dataset.access = 'yes'
        throw new Error('No sample storage')
      },
    })
  })
  const url = '/planner?demo=timing&tonnes=700000&year=3'
  await page.goto(url)
  await open(page)
  const dialog = study(page)
  await expect(dialog.getByRole('button', { name: 'Apply to B' })).toHaveCount(0)
  const rows = dialog.getByRole('table').locator('tbody tr')
  await expect(rows).toHaveCount(4)
  await expect(
    rows.nth(1).getByRole('cell', { name: 'Y5 → Y1 600,000 t', exact: true }),
  ).toBeVisible()
  await expect(dialog).toContainText('-70.32 USD')
  await expect(dialog).toContainText('+65.88 USD')
  await dialog.locator('summary').press('Enter')
  await expect(dialog.getByText(/At the unrounded root/)).toContainText('0.47 USD')
  await page.keyboard.press('Enter')
  for (const [i, text] of [
    'Keep A · Tie',
    '+2,492,296.64',
    '+4,313,557.82',
    '+5,682,252.42',
  ].entries()) {
    await page.keyboard.press('Tab')
    await expect(rows.nth(i)).toBeFocused()
    await expect(rows.nth(i)).toContainText(text)
    await expect(rows.nth(i)).toBeInViewport({ ratio: 0.95 })
  }
  await checkAccessibility(page)
  await button(page, 'Discount rate').press('ArrowRight')
  await expect(button(page, 'Copper price')).toBeFocused()
  await expect(rows).toHaveCount(3)
  await expect(rows.first()).toContainText('-6,455,201.40')
  await expect(rows.last()).toContainText('+5,537,178.60')
  await expect(dialog).toContainText('A gain alone cannot justify investment')
  await checkAccessibility(page)
  if (hasTouch) await button(page, 'Discount rate').tap()
  else await page.keyboard.press('ArrowLeft')
  await expect(rows).toHaveCount(4)
  await page.keyboard.press('Escape')
  await expect(button(page, 'Test sensitivity')).toBeFocused()
  await page.keyboard.press('Escape')
  await expect(button(page, 'Find best transfer')).toBeFocused()
  await expect(page).toHaveURL(url)
  await expect(page.getByRole('textbox', { name: 'Tonnes to transfer' })).toHaveValue('700,000')
  await expect(button(page, 'Undo')).toBeDisabled()
  await expect(page.locator('html')).not.toHaveAttribute('data-access', 'yes')
})

test('saved assumptions, CSV bytes, selected pair and prior Undo survive inspection', async ({
  page,
}) => {
  await page.goto('/planner?year=3')
  await page.getByRole('button', { name: /Create B from A/ }).click()
  await button(page, 'Assumptions').click()
  await page.getByRole('textbox', { name: /Real discount rate/ }).fill('5')
  await page.keyboard.press('Escape')
  const before = await saved(page)
  const csv = [await download(page, '.'), await download(page, ',')]
  await button(page, 'Find best transfer').click()
  const pair = page.getByRole('button', { name: /Y4 → Y1/ })
  await pair.click()
  await button(page, 'Test sensitivity').click()
  await button(page, 'Copper price').click()
  await page.keyboard.press('Control+z')
  await page.keyboard.press('Escape')
  await expect(pair).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Escape')
  await expect(page).toHaveURL('/planner?year=3')
  expect(await saved(page)).toBe(before)
  expect([await download(page, '.'), await download(page, ',')]).toEqual(csv)
  await button(page, 'Undo').click()
  expect(JSON.parse((await saved(page))!).assumptions.discount_rate_pct).toBe(10)
})

test('do not reuse a sample conclusion after an edit or offer trials for invalid drafts', async ({
  page,
}) => {
  await page.goto('/planner?year=1')
  const waste = page.getByRole('textbox', { name: /Waste stripped Year 1/ })
  await waste.fill('3499999')
  await open(page)
  await expect(study(page)).toContainText('300,001 t')
  await expect(study(page)).not.toContainText('6.6452%')
  await page.keyboard.press('Escape')
  await page.keyboard.press('Escape')
  for (const value of ['1.5', '3900000']) {
    await waste.fill(value)
    await button(page, 'Find best transfer').click()
    await expect(page.locator('.search-errors')).toBeVisible()
    await expect(button(page, 'Test sensitivity')).toHaveCount(0)
    await page.keyboard.press('Escape')
  }
})
