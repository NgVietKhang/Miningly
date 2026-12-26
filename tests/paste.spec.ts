import { readFileSync } from 'node:fs'
import { checkAccessibility } from './accessibility'
import { test, expect, type Page } from '@playwright/test'

const table = readFileSync('examples/miningly-cu-5y.csv', 'utf8').replaceAll(',', '\t')
const key = 'miningly.project'
const saved = (page: Page) => page.evaluate((k) => localStorage.getItem(k), key)
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const ore = (page: Page) => page.getByRole('textbox', { name: /Ore mined Year 1/ })
const tonnes = (page: Page) => page.getByRole('textbox', { name: 'Tonnes to transfer' })
const open = (page: Page) => button(page, 'Paste from Excel')
const entry = (page: Page) => page.getByRole('textbox', { name: 'Five-year schedule' })
const status = (page: Page) => page.locator('.save-state')

async function createB(page: Page) {
  await page.goto('/planner?year=1')
  await page.getByRole('button', { name: /Create B from A/ }).click()
  await tonnes(page).fill('400000')
  await tonnes(page).press('Enter')
}

test('dán qua clipboard, báo lỗi, Esc và hủy giữ mốc hoàn tác, xác nhận A', async ({
  page,
  context,
  hasTouch,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  await page.goto('/planner?year=1')
  await ore(page).fill('1100000')
  const before = await saved(page)
  if (hasTouch) await open(page).tap()
  else await open(page).press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(entry(page)).toBeFocused()
  await page.evaluate((value) => navigator.clipboard.writeText(value), table.replace('0.65', '101'))
  await page.keyboard.press('Control+v')
  await expect(dialog).toContainText('Row 2, column 4 (cu_grade_pct)')
  await expect(button(page, 'Apply to A')).toBeDisabled()
  await page.keyboard.press('Escape')
  await expect(open(page)).toBeFocused()
  await open(page).click()
  await expect(entry(page)).toBeEmpty()
  await button(page, 'Try the An Son sample').click()
  await expect(dialog).toContainText('17,812,255.75 USD')
  await button(page, 'Cancel').click()
  expect(await saved(page)).toBe(before)
  await expect(ore(page)).toHaveValue('1,100,000')
  await button(page, 'Undo').click()
  await expect(ore(page)).toHaveValue('1,200,000')
  await open(page).click()
  await page.evaluate(
    (value) => navigator.clipboard.writeText(value),
    table.replace('0.65', '0,65'),
  )
  await page.keyboard.press('Control+v')
  await expect(dialog.getByRole('row')).toHaveCount(6)
  expect(await saved(page)).toBeNull()
  if (hasTouch) await button(page, 'Apply to A').tap()
  else await button(page, 'Apply to A').press('Enter')
  await expect(page).toHaveTitle('Planner · Imported schedule | Miningly')
  await expect(page.locator('h1')).toHaveText('Your project')
  await expect(status(page)).toContainText('Saved in this browser')
  await page.reload()
  await expect(page.locator('.sample-label')).toHaveText('Imported schedule')
  await expect(button(page, 'Undo')).toBeDisabled()
  await button(page, 'Restore sample A').click()
  expect(await saved(page)).toBeNull()
  await page.reload()
  await expect(page.locator('h1')).toHaveText('An Son Copper Mine')
})

test('áp dụng B với giới hạn đã sửa, giữ A, hoàn tác khôi phục lần chuyển', async ({
  page,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 760 })
  await createB(page)
  await button(page, 'Assumptions').click()
  await page.getByRole('textbox', { name: /Mine capacity/ }).fill('4900000')
  await page.keyboard.press('Escape')
  const before = await saved(page)
  await open(page).click()
  await entry(page).fill(table.slice(table.indexOf('\n') + 1).replace('1200000', '2100000'))
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('Year 1 · Mine capacity exceeded by 400,000 t')
  await expect(dialog).toContainText('Plant capacity exceeded by 100,000 t')
  await expect(dialog).toContainText('43,830,437.56 USD')
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await page.evaluate(() => document.fonts.ready)
  await checkAccessibility(page)
  expect(await saved(page)).toBe(before)
  await button(page, 'Apply to B').click()
  await expect(tonnes(page)).toHaveValue('0')
  await expect(ore(page)).toHaveValue('2,100,000')
  await expect(page.locator('main .capacity-notice')).toContainText(
    'Mine capacity exceeded by 400,000 t',
  )
  await button(page, 'Scenario A').click()
  await expect(ore(page)).toHaveValue('1,200,000')
  await expect(page.locator('h1')).toHaveText('An Son Copper Mine')
  await expect(page.locator('.sample-label')).toHaveText('Synthetic data')
  await button(page, 'Scenario B').click()
  await button(page, 'Undo').click()
  expect(await saved(page)).toBe(before)
  await expect(tonnes(page)).toHaveValue('400,000')
  await expect(ore(page)).toHaveValue('1,600,000')
})

test('opens DAY 15 v1 at Year 3 and reloads a new blend without rounding', async ({ page }) => {
  // Seed once. A reload must read the edit made by the Planner.
  const raw = readFileSync('tests/fixtures/day15-v1.json', 'utf8')
  await page.goto('/')
  await page.evaluate(([k, text]) => localStorage.setItem(k, text), [key, raw])
  await page.goto('/planner?year=3')
  await expect(page.getByRole('heading', { name: 'Year 3', exact: true })).toBeVisible()
  await expect(button(page, 'Scenario B')).toHaveAttribute('aria-pressed', 'true')
  await expect(page.locator('.sample-label')).toHaveText('Imported schedule')
  await expect(tonnes(page)).toHaveValue('400,000')
  await expect(page.locator('.scenario-values')).toContainText('+2,875,705.21 USD')
  expect(await saved(page)).toBe(raw)

  await page.getByRole('combobox', { name: 'Source year' }).selectOption('2')
  await page.getByRole('table').getByRole('button', { name: 'Year 1', exact: true }).click()
  const grade = page.getByRole('textbox', { name: /Copper grade Year 1/ })
  for (const amount of [300_000, 300_001]) {
    await tonnes(page).fill(String(amount))
    await tonnes(page).press('Enter')
    const before = await grade.inputValue()
    await page.reload()
    await expect(page.getByRole('combobox', { name: 'Source year' })).toHaveValue('2')
    await expect(page.getByRole('combobox', { name: 'Target year' })).toHaveValue('1')
    await expect(grade).toHaveValue(before)
    // Exactly 300,000 t gives 0.66% Cu. One more tonne exposes premature rounding.
    const expected = (1_200_000 * 0.65 + amount * 0.7) / (1_200_000 + amount)
    expect(before).toBe(String(expected))
  }
})

test('mở lại A/B, lần chuyển và chiết khấu không cộng dồn, loại chuỗi lỗi', async ({ page }) => {
  await createB(page)
  const before = await saved(page)
  await tonnes(page).fill('3000000')
  await expect(tonnes(page)).toHaveAttribute('aria-invalid', 'true')
  expect(await saved(page)).toBe(before)
  await page.reload()
  const delta = page.locator('.scenario-values small').last()
  await expect(delta).toHaveText('+2,875,705.21 USD')
  await expect(tonnes(page)).toHaveValue('400,000')
  await button(page, 'Assumptions').click()
  await page.getByRole('textbox', { name: /Real discount rate/ }).fill('0')
  await page.keyboard.press('Escape')
  await page.reload()
  await expect(delta).toHaveText('0.00 USD')
  await expect(page.locator('.scenario-values b')).toHaveText(['59.48', '59.48', '0.00'])
  await tonnes(page).fill('600000')
  await expect(ore(page)).toHaveValue('1,800,000')
  await expect(page.locator('main .capacity-notice')).toHaveCount(0)
  await page.reload()
  await tonnes(page).fill('700000')
  await expect(ore(page)).toHaveValue('1,900,000')
  await expect(page.locator('main .capacity-notice')).toContainText(
    'Year 1 · Mine capacity exceeded by 100,000 t',
  )
  await button(page, 'Scenario A').click()
  await page.reload()
  await expect(ore(page)).toHaveValue('1,200,000')
  await expect(button(page, 'Scenario A')).toHaveAttribute('aria-pressed', 'true')
})

test('không ghi đè bản hỏng hoặc phiên bản lạ khi chưa khôi phục mẫu', async ({ page }) => {
  await page.goto('/')
  for (const raw of ['{', '{"version":99}']) {
    await page.evaluate(([k, text]) => localStorage.setItem(k, text), [key, raw])
    await page.goto('/planner?year=1')
    await expect(status(page)).toContainText(
      raw === '{' ? 'is corrupt' : 'Unsupported saved project version',
    )
    await ore(page).fill('1600000')
    expect(await saved(page)).toBe(raw)
    await button(page, 'Restore sample A').click()
    expect(await saved(page)).toBeNull()
    await ore(page).fill('1100000')
    await expect(status(page)).toContainText('Saved in this browser')
  }
})

test('hết dung lượng hoặc bị chặn lưu vẫn tính được và không báo đã lưu', async ({ page }) => {
  await createB(page)
  const before = await saved(page)
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })
  await tonnes(page).fill('700000')
  await expect(status(page)).toContainText('Browser storage is full')
  expect(await saved(page)).toBe(before)
  await page.reload()
  await expect(tonnes(page)).toHaveValue('400,000')
  await page.addInitScript(() =>
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw new DOMException('blocked', 'SecurityError')
      },
    }),
  )
  await page.reload()
  await expect(status(page)).toContainText('Cannot read browser storage')
  await ore(page).fill('1700000')
  await expect(page.locator('.output')).toContainText('1,700,000 t')
  await expect(status(page)).toContainText('Saving paused')
})
