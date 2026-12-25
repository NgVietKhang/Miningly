import { readFile } from 'node:fs/promises'
import { checkAccessibility } from './accessibility'
import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const open = (page: Page) => button(page, 'Xuất CSV')
const tonnes = (page: Page) => page.getByRole('textbox', { name: 'Số tấn chuyển' })
const saved = (page: Page) => page.evaluate(() => localStorage.getItem('miningly.project'))

async function download(page: Page, filename: string, touch = false) {
  const before = await saved(page)
  const url = page.url()
  const event = page.waitForEvent('download')
  const submit = button(page, 'Tải CSV')
  if (touch) await submit.tap()
  else await submit.press('Enter')
  const file = await event
  expect(file.suggestedFilename()).toBe(filename)
  const data = await readFile(await file.path(), 'utf8')
  expect(data.startsWith('\uFEFFPhương án')).toBe(true)
  expect(data.endsWith('\r\n')).toBe(true)
  expect(data).not.toMatch(/NaN|Infinity|undefined|null/)
  await expect(page.getByRole('dialog')).toHaveCount(0)
  expect(await saved(page)).toBe(before)
  expect(page.url()).toBe(url)
  return data
}

function reconcile(csv: string, rate: number) {
  const rows = csv
    .slice(1, -2)
    .split('\r\n')
    .map((line) => line.split(';'))
  expect(rows).toHaveLength(52)
  expect(rows.every((row) => row.length === 12)).toBe(true)
  const cell = (row: number, col: number) => {
    const raw = rows[row - 1][col - 1]
    expect(raw).not.toBe('')
    return Number(raw.replace(',', '.'))
  }
  expect(cell(11, 10)).toBe(rate)
  const totals = [26, 44].map((cf) => {
    expect(cell(cf, 4)).toBe(-cell(9, 10))
    let total = 0
    for (let year = 0; year <= 5; year++) {
      const pv = cell(cf, 4 + year) / (1 + cell(11, 10) / 100) ** year
      expect(cell(cf + 1, 4 + year)).toBeCloseTo(pv, 6)
      total += pv
    }
    expect(cell(cf + 1, 10)).toBeCloseTo(total, 6)
    return total
  })
  expect(totals[0]).toBeCloseTo(rate ? 17812255.75 : 59480000)
  expect(totals[1]).toBeCloseTo(rate ? 20687960.96 : 59480000)
  expect(cell(52, 10)).toBeCloseTo(totals[1] - totals[0], 6)
  expect(cell(52, 10)).toBeCloseTo(rate ? 2875705.21 : 0)
}

test('chỉ A, dán năm không quặng, sửa giả định, tải lại và chọn dấu chấm', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/planner?year=3')
  await button(page, 'Dán từ Excel').click()
  await button(page, 'Thử mẫu An Sơn').click()
  const entry = page.getByRole('textbox', { name: 'Lịch 5 năm' })
  await entry.fill((await entry.inputValue()).replace('1200000\t3200000', '0\t1000000'))
  await button(page, 'Áp dụng cho A').click()
  await button(page, 'Giả định').click()
  await page.getByRole('textbox', { name: /Giá đồng/ }).fill('8500,25')
  await page.keyboard.press('Escape')
  await page.reload()
  await open(page).press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAccessibleName('Xuất CSV · A')
  await expect(dialog).toContainText('Lịch từ Excel')
  await page.keyboard.press('Escape')
  await expect(open(page)).toBeFocused()
  if (hasTouch) await open(page).tap()
  else await open(page).click()
  await dialog.getByRole('combobox').selectOption('.')
  const csv = await download(page, 'miningly-a-5y-en.csv', hasTouch)
  expect(csv.split('\r\n').slice(0, -1)).toHaveLength(29)
  expect(csv).not.toMatch(/\r\nB|An Sơn/)
  expect(csv).toContain('Giá đồng,USD/t Cu,,,,,,,8500.25,')
  expect(csv).toContain('A,Hàm lượng Cu,%,,0.65,')
  expect(csv).toContain('A,Hệ số bóc,t/t,,,1.7777777777777777,')
  expect(csv).toContain('A,Dòng tiền trước thuế (CF),USD,-120000000,-7000000,')
  expect(csv).toContain('A,"PV từng năm, tổng là NPV trước thuế",USD,')
  expect(csv).toContain('Lịch từ Excel')
})

test('tính lại A/B từ tệp thật sau khi tải lại, giữ năm, mốc và hoàn tác', async ({ page }) => {
  await page.goto('/planner?year=4')
  await page.getByRole('button', { name: /Tạo B từ A/ }).click()
  await tonnes(page).fill('400000')
  await tonnes(page).press('Enter')
  await page.reload()
  await button(page, 'Phương án A').click()
  await open(page).click()
  await expect(page.getByRole('dialog')).toContainText('+2.875.705,21 USD')
  const file = 'miningly-ab-5y-vi.csv'
  reconcile(await download(page, file), 10)
  await expect(button(page, 'Phương án A')).toHaveAttribute('aria-pressed', 'true')
  await button(page, 'Giả định').click()
  await page.getByRole('textbox', { name: /Chiết khấu thực/ }).fill('0')
  await page.keyboard.press('Escape')
  await open(page).click()
  reconcile(await download(page, file), 0)
  await button(page, 'Hoàn tác').click()
  await expect(page.locator('.scenario-values small').last()).toHaveText('+2.875.705,21 USD')
  await button(page, 'Phương án B').click()
  await expect(tonnes(page)).toHaveValue('400.000')
  await expect(page).toHaveURL(/year=4$/)
})

test('chạm rồi vượt ngưỡng, cảnh báo cả khi xem A, kiểm tra axe', async ({
  page,
  hasTouch,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 760 })
  await page.goto('/planner?year=1')
  await page.getByRole('button', { name: /Tạo B từ A/ }).click()
  await tonnes(page).fill('600000')
  await open(page).click()
  const file = 'miningly-ab-5y-vi.csv'
  const limit = await download(page, file)
  expect(limit).toContain('B;Tổng khai thác;t;;5000000;')
  expect(limit).not.toContain('Chỉ để tham khảo')
  await tonnes(page).fill('700000')
  await button(page, 'Phương án A').click()
  await open(page).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('B · Năm 1 · Mỏ vượt 100.000 t')
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await page.evaluate(() => document.fonts.ready)
  await checkAccessibility(page)
  const csv = await download(page, file, hasTouch)
  expect(csv).toContain('B;Quặng khai thác;t;;1900000;')
  expect(csv).toContain('B;Vượt công suất mỏ;t;;100000;0;0;0;0;100000;')
  expect(csv).toContain('B;Vượt công suất tuyển;t;;0;0;0;0;0;0;')
  expect(csv).toMatch(/B − A;PV .*Chỉ để tham khảo/)
  expect(csv).toMatch(/A;PV .*;Đạt công suất/)
  await button(page, 'Phương án B').click()
  await button(page, 'Hoàn tác').click()
  await expect(tonnes(page)).toHaveValue('600.000')
})

test('lỗi ở phương án ẩn và giả định chặn tải, Esc giữ chuỗi sai', async ({ page }) => {
  await page.goto('/planner?year=1')
  await page.getByRole('button', { name: /Tạo B từ A/ }).click()
  await tonnes(page).fill('3000000')
  await button(page, 'Phương án A').click()
  await button(page, 'Giả định').click()
  await page.getByRole('textbox', { name: /Giá đồng/ }).fill('0,')
  await page.keyboard.press('Escape')
  await open(page).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('B · Số tấn chuyển')
  await expect(dialog).toContainText('Giả định chung')
  await expect(button(page, 'Tải CSV')).toHaveCount(0)
  await page.keyboard.press('Escape')
  await button(page, 'Hoàn tác').click()
  await button(page, 'Phương án B').click()
  await expect(tonnes(page)).toHaveValue('3000000')
  await open(page).click()
  await expect(dialog).not.toContainText('Giả định chung')
  await expect(button(page, 'Tải CSV')).toHaveCount(0)
})

test('mở lại ngay trước khi nhận sự kiện đóng vẫn có biểu mẫu CSV mới', async ({ page }) => {
  await page.goto('/planner?year=3')
  await open(page).click()
  const decimal = page.getByRole('dialog').getByRole('combobox')
  await decimal.selectOption('.')
  // Close and reopen in one task so the old close event is still pending.
  await open(page).evaluate(async (trigger) => {
    const dialog = document.querySelector<HTMLDialogElement>('dialog[open]')!
    const closed = new Promise<void>((resolve) =>
      dialog.addEventListener('close', () => resolve(), { once: true }),
    )
    dialog.close()
    if (!(trigger instanceof HTMLButtonElement)) throw new Error('Thiếu nút mở')
    trigger.click()
    await closed
  })
  await expect(decimal).toHaveValue(',')
  await download(page, 'miningly-a-5y-vi.csv')
})
