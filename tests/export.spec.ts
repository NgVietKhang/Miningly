import { readFile } from 'node:fs/promises'
import { checkAccessibility } from './accessibility'
import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const open = (page: Page) => button(page, 'Export CSV')
const tonnes = (page: Page) => page.getByRole('textbox', { name: 'Tonnes to transfer' })
const saved = (page: Page) => page.evaluate(() => localStorage.getItem('miningly.project'))

async function download(page: Page, filename: string, touch = false) {
  const before = await saved(page)
  const url = page.url()
  const event = page.waitForEvent('download')
  const submit = button(page, 'Download CSV')
  if (touch) await submit.tap()
  else await submit.press('Enter')
  const file = await event
  expect(file.suggestedFilename()).toBe(filename)
  const data = await readFile(await file.path(), 'utf8')
  expect(data.startsWith('\uFEFFScenario')).toBe(true)
  expect(data.endsWith('\r\n')).toBe(true)
  expect(data).not.toMatch(/NaN|Infinity|undefined|null/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await saved(page)).toBe(before)
  expect(page.url()).toBe(url)
  return data
}

function reconcile(csv: string, rate: number, amount: number, delimiter: string) {
  const rows = csv
    .slice(1, -2)
    .split('\r\n')
    .map((line) => line.split(delimiter))
  expect(rows).toHaveLength(52)
  expect(rows.every((row) => row.length === 12)).toBe(true)
  const cell = (row: number, col: number) => {
    const raw = rows[row - 1][col - 1]
    expect(raw).not.toBe('')
    return Number(raw.replace(',', '.'))
  }
  expect(rows[0].slice(3, 9)).toEqual(['Year 0', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5'])
  expect(cell(11, 10)).toBe(rate)
  expect(cell(30, 5) - cell(12, 5)).toBe(amount)
  expect(cell(12, 8) - cell(30, 8)).toBe(amount)
  expect(cell(46, 5)).toBe(amount === 700000 ? 100000 : 0)
  expect(cell(47, 5)).toBe(0)
  const totals = [26, 44].map((cf) => {
    expect(cell(cf, 4)).toBe(-cell(9, 10))
    expect(cell(cf - 14, 10)).toBe(8000000)
    expect(cell(cf - 9, 10)).toBe(50900)
    expect(cell(cf - 8, 10)).toBe(45810)
    let total = 0
    for (let year = 0; year <= 5; year++) {
      if (year > 0) {
        const ore = cell(cf - 14, 4 + year)
        const waste = cell(cf - 13, 4 + year)
        const col = 4 + year
        const copper = (ore * cell(cf - 12, col)) / 100
        const revenue = ((copper * cell(4, 10)) / 100) * cell(5, 10)
        const cost = (ore + waste) * cell(6, 10) + ore * cell(7, 10) + cell(8, 10)
        expect(cell(cf - 9, col)).toBeCloseTo(copper, 8)
        expect(cell(cf, col)).toBeCloseTo(revenue - cost - (year === 5 ? cell(10, 10) : 0), 6)
        expect(cell(cf + 2, 4 + year)).toBe(Math.max(0, ore + waste - cell(2, 10)))
        expect(cell(cf + 3, 4 + year)).toBe(Math.max(0, ore - cell(3, 10)))
      }
      const pv = cell(cf, 4 + year) / (1 + cell(11, 10) / 100) ** year
      expect(cell(cf + 1, 4 + year)).toBeCloseTo(pv, 6)
      total += pv
    }
    expect(cell(cf + 1, 10)).toBeCloseTo(total, 6)
    return total
  })
  expect(totals[0]).toBeCloseTo(rate ? 17812255.75 : 59480000)
  const over = amount === 700000
  expect(totals[1]).toBeCloseTo(
    rate ? (over ? 22844739.87 : amount === 600000 ? 22125813.56 : 20687960.96) : 59480000,
  )
  expect(cell(52, 10)).toBeCloseTo(totals[1] - totals[0], 6)
  expect(cell(52, 10)).toBeCloseTo(
    rate ? (over ? 5032484.12 : amount === 600000 ? 4313557.82 : 2875705.21) : 0,
  )
}

test('chỉ A, dán năm không quặng, sửa giả định, tải lại và chọn dấu chấm', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/planner?year=3')
  await button(page, 'Paste from Excel').click()
  await button(page, 'Try the An Son sample').click()
  const entry = page.getByRole('textbox', { name: 'Five-year schedule' })
  await entry.fill((await entry.inputValue()).replace('1200000\t3200000', '0\t1000000'))
  await button(page, 'Apply to A').click()
  await button(page, 'Assumptions').click()
  await page.getByRole('textbox', { name: /Copper price/ }).fill('8500,25')
  await page.keyboard.press('Escape')
  await page.reload()
  await open(page).press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAccessibleName('Export CSV · A')
  await expect(dialog).toContainText('Imported schedule')
  await page.keyboard.press('Escape')
  await expect(open(page)).toBeFocused()
  if (hasTouch) await open(page).tap()
  else await open(page).click()
  await expect(dialog.getByRole('combobox')).toHaveValue('.')
  await expect(dialog.getByRole('button', { name: 'Close' })).toBeVisible()
  const csv = await download(page, 'miningly-a-5y-decimal-point.csv', hasTouch)
  expect(csv.split('\r\n').slice(0, -1)).toHaveLength(29)
  expect(csv).not.toMatch(/\r\nB|An Son/)
  expect(csv).toContain('Copper price,USD/t Cu,,,,,,,8500.25,')
  expect(csv).toContain('A,Copper grade,% Cu,,0.65,')
  expect(csv).toContain('A,Stripping ratio,t/t,,,1.7777777777777777,')
  expect(csv).toContain('A,Pre-tax cash flow (CF),USD,-120000000,-7000000,')
  expect(csv).toContain('A,Present value (PV) · Total = pre-tax NPV,USD,')
  expect(csv).toContain('Imported schedule')
})

for (const amount of [400000, 700000]) {
  test(`reconcile both formats at 10% and 0% after moving ${amount} t`, async ({ page }) => {
    await page.goto('/planner?year=4')
    await page.getByRole('button', { name: /Create B from A/ }).click()
    await tonnes(page).fill(String(amount))
    await tonnes(page).press('Enter')
    await page.reload()
    await button(page, 'Scenario A').click()
    for (const rate of [10, 0]) {
      if (rate === 0) {
        await button(page, 'Assumptions').click()
        await page.getByRole('textbox', { name: /Real discount rate/ }).fill('0')
        await page.keyboard.press('Escape')
      }
      for (const format of ['point', 'comma']) {
        await open(page).click()
        const dialog = page.getByRole('dialog')
        await expect(dialog).toHaveAccessibleName('Export CSV · A and B')
        const delta = amount === 400000 ? '+2,875,705.21' : '+5,032,484.12'
        await expect(dialog.locator('.export-delta strong')).toHaveText(
          `${rate ? delta : '0.00'} USD`,
        )
        const select = dialog.getByRole('combobox', { name: 'Excel number format' })
        await expect(select).toHaveValue('.')
        if (format === 'comma') await select.selectOption(',')
        const csv = await download(page, `miningly-ab-5y-decimal-${format}.csv`)
        reconcile(csv, rate, amount, format === 'comma' ? ';' : ',')
        await expect(button(page, 'Scenario A')).toHaveAttribute('aria-pressed', 'true')
      }
    }
    await button(page, 'Undo').click()
    await expect(page.locator('.scenario-values small').last()).toHaveText(
      amount === 400000 ? '+2,875,705.21 USD' : '+5,032,484.12 USD',
    )
    await button(page, 'Scenario B').click()
    await expect(tonnes(page)).toHaveValue(amount === 400000 ? '400,000' : '700,000')
    await expect(page).toHaveURL(/year=4$/)
  })
}

test('chạm rồi vượt ngưỡng, cảnh báo cả khi xem A, kiểm tra axe', async ({
  page,
  hasTouch,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 760 })
  await page.goto('/planner?year=1')
  await page.getByRole('button', { name: /Create B from A/ }).click()
  await tonnes(page).fill('600000')
  await open(page).click()
  const file = 'miningly-ab-5y-decimal-point.csv'
  const limit = await download(page, file)
  expect(limit).toContain('B,Total material moved,t,,5000000,')
  expect(limit).not.toContain('For reference only')
  await tonnes(page).fill('700000')
  await button(page, 'Scenario A').click()
  await open(page).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('B · Year 1 · Mine capacity exceeded by 100,000 t')
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await page.evaluate(() => document.fonts.ready)
  await checkAccessibility(page)
  const csv = await download(page, file, hasTouch)
  expect(csv).toContain('B,Ore mined,t,,1900000,')
  expect(csv).toContain('B,Mine capacity excess,t,,100000,0,0,0,0,100000,')
  expect(csv).toContain('B,Plant capacity excess,t,,0,0,0,0,0,0,')
  expect(csv).toMatch(/B − A,Present value .*For reference only/)
  expect(csv).toMatch(/A,Present value .*,Within annual capacity limits/)
  await button(page, 'Scenario B').click()
  await button(page, 'Undo').click()
  await expect(tonnes(page)).toHaveValue('600,000')
})

test('lỗi ở phương án ẩn và giả định chặn tải, Esc giữ chuỗi sai', async ({ page }) => {
  await page.goto('/planner?year=1')
  await page.getByRole('button', { name: /Create B from A/ }).click()
  await tonnes(page).fill('3000000')
  await button(page, 'Scenario A').click()
  await button(page, 'Assumptions').click()
  await page.getByRole('textbox', { name: /Copper price/ }).fill('0,')
  await page.keyboard.press('Escape')
  await open(page).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('B · Tonnes to transfer')
  await expect(dialog).toContainText('Shared assumptions')
  await expect(button(page, 'Download CSV')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await button(page, 'Undo').click()
  await button(page, 'Scenario B').click()
  await expect(tonnes(page)).toHaveValue('3000000')
  await open(page).click()
  await expect(dialog).not.toContainText('Shared assumptions')
  await expect(button(page, 'Download CSV')).toHaveCount(0)
})

test('mở lại ngay trước khi nhận sự kiện đóng vẫn có biểu mẫu CSV mới', async ({ page }) => {
  await page.goto('/planner?year=3')
  await open(page).click()
  const decimal = page.getByRole('dialog').getByRole('combobox')
  await decimal.selectOption(',')
  // Close and reopen in one task so the old close event is still pending.
  await open(page).evaluate(async (trigger) => {
    const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')!
    const closed = new Promise<void>((resolve) =>
      dialog.addEventListener('close', () => resolve(), { once: true }),
    )
    dialog.close()
    if (!(trigger instanceof HTMLButtonElement)) throw new Error('Missing trigger')
    trigger.click()
    await closed
  })
  await expect(decimal).toHaveValue('.')
  await decimal.selectOption(',')
  await download(page, 'miningly-a-5y-decimal-comma.csv')
})

test('both CSV formats preserve a search transfer exactly across personal reload', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/planner?year=1')
  await page.getByRole('button', { name: /Create B from A/ }).click()
  await button(page, 'Paste from Excel').click()
  await button(page, 'Try the An Son sample').click()
  await button(page, 'Apply to B').click()
  await tonnes(page).fill('700000')
  await button(page, 'Find best transfer').click()
  await button(page, 'Apply to B').click()
  await button(page, 'Replace B').click()
  async function reports() {
    await expect(tonnes(page)).toHaveValue('600,000')
    await expect(page.getByRole('group', { name: 'B capacity in Year 1' })).toContainText(
      'Mine at capacity',
    )
    const files = []
    for (const format of ['point', 'comma']) {
      await open(page).click()
      if (format === 'comma')
        await page.getByRole('combobox', { name: 'Excel number format' }).selectOption(',')
      const data = await download(page, `miningly-ab-5y-decimal-${format}.csv`, hasTouch)
      reconcile(data, 10, 600000, format === 'point' ? ',' : ';')
      expect(data.match(/An Son Copper Mine · Synthetic data/g)).toHaveLength(36)
      expect(data).not.toMatch(/Imported schedule|For reference only/)
      files.push(data)
    }
    return files
  }
  const before = await reports()
  await page.reload()
  await expect(button(page, 'Undo')).toBeDisabled()
  expect(await reports()).toEqual(before)
})
