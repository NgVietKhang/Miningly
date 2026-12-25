import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const input = (page: Page, name: RegExp) => page.getByRole('textbox', { name })
const assumptions = (page: Page) => page.getByRole('button', { name: /Giả định/ })
const reset = (page: Page) => page.getByRole('button', { name: 'Khôi phục mẫu A' })

async function checkResults(page: Page, npv: string, flow: string) {
  await expect(page.locator('.project-summary strong')).toHaveText(npv + ' triệu USD')
  await expect(page.locator('.cash-flow strong')).toHaveText(flow + ' triệu USD')
  await expect(page.locator('.schedule .draft-results strong')).toHaveText([
    npv + ' triệu USD',
    flow + ' triệu USD',
  ])
}

async function checkSample(page: Page) {
  await expect(page).toHaveURL('/planner?year=3')
  await checkResults(page, '17,81', '44,00')
  await expect(page.locator('.project-summary')).toContainText('10%/năm')
  await expect(page.locator('.project-subtitle')).toContainText('Phương án gốc A')
  await expect(reset(page)).toBeDisabled()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/planner?year=3')
  await checkSample(page)
})

for (const [name, value, flow, npv, formula] of [
  [/Giá đồng/, '8500', '49,40', '35,28', '10.800 × 8.500 = 91.800.000 USD'],
  [/Tuyển quặng/, '13', '42,00', '11,74', '2.000.000 × 13 = 26.000.000 USD'],
  [/Chiết khấu thực/, '0', '44,00', '59,48', 'NPV trước thuế ≈ 59.480.000,00 USD'],
] as const) {
  test(`năm 3 · sửa riêng ${name} và khôi phục A`, async ({ page, hasTouch }) => {
    const table = page.getByRole('table')
    const original = await table.innerText()
    await page.locator('summary').click()
    if (hasTouch) await assumptions(page).tap()
    else await assumptions(page).press('Enter')
    const dialog = page.getByRole('dialog')
    const field = input(page, name)
    await field.fill(value)
    await expect(field).toBeFocused()
    await expect(dialog.locator('.draft-results strong')).toHaveText([
      npv + ' triệu USD',
      flow + ' triệu USD',
    ])
    await page.keyboard.press('Escape')
    await expect(assumptions(page)).toBeFocused()
    await checkResults(page, npv, flow)
    if (value === '0') {
      await expect(page.locator('.project-summary')).toContainText('0%/năm')
      expect(await table.innerText()).toBe(original)
    } else {
      await expect(table).toContainText(flow)
    }
    if (value === '13')
      await expect(page.locator('details dd').nth(1)).toHaveText('26,00 triệu USD')
    await expect(page.locator('.project-subtitle')).toContainText('Bản nháp đã sửa')
    await page.getByRole('button', { name: 'Cách tính' }).click()
    await expect(dialog).toContainText(formula)
    await dialog.getByRole('button', { name: 'Đóng' }).click()
    await reset(page).click()
    await checkSample(page)
    expect(await table.innerText()).toBe(original)
  })
}

test('sửa quặng, chọn năm và quay lại, nhập sai rồi sửa ngay tại ô', async ({ page, hasTouch }) => {
  const ore = input(page, /Quặng khai thác năm 3/)
  await expect(ore).toHaveAttribute('inputmode', 'numeric')
  if (hasTouch) await ore.tap()
  else await ore.focus()
  await expect(ore).toHaveValue('2000000')
  await page.keyboard.press('Control+a')
  await page.keyboard.type('1900000')
  await checkResults(page, '15,69', '41,18')
  await expect(page.locator('.yield')).toContainText('10.260 t Cu')
  await expect(page.locator('.output')).toContainText('1,47 t/t')
  await expect(
    page.getByRole('button', { name: /Năm 3 Tổng khai thác 4,7 triệu tấn/ }),
  ).toHaveAttribute('aria-pressed', 'true')
  await ore.press('Enter')
  await expect(ore).toHaveValue('1.900.000')
  await page.getByRole('button', { name: 'Cách tính' }).click()
  await expect(page.getByRole('dialog')).toContainText('82.080.000 − 40.900.000 = 41.180.000 USD')
  await page.keyboard.press('Escape')
  await page.getByRole('table').getByRole('button', { name: 'Năm 4' }).click()
  await checkResults(page, '15,69', '52,40')
  await page.getByRole('button', { name: /Năm 3 Tổng khai thác/ }).click()
  await expect(ore).toHaveValue('1.900.000')
  for (const bad of ['', '1.900.000', '-1', '5,1']) {
    await ore.fill(bad)
    await expect(ore).toHaveAttribute('aria-invalid', 'true')
    await expect(ore).toHaveAccessibleDescription(/Cần nhập|Nhập số/)
    await checkResults(page, '15,69', '41,18')
  }
  await ore.fill('0')
  await expect(ore).toHaveAttribute('aria-invalid', 'false')
  await expect(page.locator('.output')).toContainText('—')
  await expect(page.locator('.cash-flow strong')).toHaveText('-12,40 triệu USD')
  await reset(page).click()
  await checkSample(page)
  await expect(ore).toHaveValue('2.000.000')
})

test('dấu thập phân, nhập dở, giữ lỗi qua ngăn và năm, giữ số hợp lệ khi tải lại', async ({
  page,
}) => {
  const grade = input(page, /Hàm lượng Cu năm 3/)
  await expect(grade).toHaveAttribute('inputmode', 'decimal')
  await grade.fill('0,625')
  await expect(page.locator('.yield')).toContainText('11.250 t Cu')
  await grade.fill('0,')
  await expect(grade).toHaveAttribute('aria-invalid', 'true')
  await assumptions(page).click()
  const recovery = input(page, /Thực thu Cu/)
  await recovery.fill('101')
  await expect(recovery).toHaveAccessibleDescription('Nhập từ 0 đến 100%.')
  await page.keyboard.press('Escape')
  await page.getByRole('button', { name: 'Năm tiếp theo' }).click()
  await page.getByRole('button', { name: 'Năm trước' }).click()
  await expect(grade).toHaveValue('0,')
  await expect(page.locator('.yield')).toContainText('11.250 t Cu')
  await grade.fill('0.625')
  await assumptions(page).click()
  await expect(recovery).toHaveValue('101')
  await recovery.fill('87,5')
  await page.keyboard.press('Escape')
  await expect(page.locator('.yield')).toContainText('10.937,5 t Cu')
  await page.getByRole('button', { name: 'Cách tính' }).click()
  await expect(page.getByRole('dialog')).toContainText('2.000.000 × 0,625% × 87,5% = 10.937,5 t Cu')
  await page.reload()
  await expect(grade).toHaveValue('0,625')
  await expect(page.locator('.yield')).toContainText('10.937,5 t Cu')
  await reset(page).click()
  await checkSample(page)
})

test('Tab, chọn đúng năm, chạm ngưỡng và vượt hai công suất', async ({ page }) => {
  const small = page.viewportSize()!.width <= 760
  await expect(page.getByRole('textbox')).toHaveCount(small ? 3 : 15)
  if (small) await page.getByRole('table').getByRole('button', { name: 'Năm 1' }).tap()
  const ore = input(page, /Quặng khai thác năm 1/)
  await ore.focus()
  await expect(page).toHaveURL('/planner?year=1')
  await page.keyboard.press('Tab')
  await expect(input(page, small ? /Đất đá bóc năm 1/ : /Quặng khai thác năm 2/)).toBeFocused()
  await ore.fill('1800000')
  const alerts = page.locator('main .capacity-notice')
  await expect(alerts).toHaveCount(0)
  await ore.fill('2100000')
  await expect(alerts.locator('li')).toHaveText([
    'Năm 1 · Mỏ vượt 300.000 t',
    'Năm 1 · Nhà máy tuyển vượt 100.000 t',
  ])
  await expect(page.locator('.output')).toContainText('5.300.000 t')
  await expect(page.locator('.project-summary')).toContainText('chỉ để tham khảo')
  await input(page, /Đất đá bóc năm 1/).fill('2400000')
  await expect(alerts.locator('li')).toHaveText(['Năm 1 · Nhà máy tuyển vượt 100.000 t'])
  await assumptions(page).click()
  const limit = input(page, /Công suất tuyển/)
  await limit.fill('0')
  await expect(limit).toHaveAttribute('aria-invalid', 'true')
  await expect(page.locator('dialog .capacity-notice')).toContainText('100.000 t')
  await limit.fill('2100000')
  await page.keyboard.press('Escape')
  await expect(alerts).toHaveCount(0)
  await expect(page.locator('.output')).toContainText('4.500.000 t')
})

test('đóng mỏ, vốn đầu tư và phạm vi bản nháp khi về trang chủ', async ({ page }) => {
  await page.getByRole('table').getByRole('button', { name: 'Năm 5' }).click()
  await assumptions(page).click()
  await input(page, /Đóng mỏ cuối năm 5/).fill('9000000')
  await input(page, /Vốn đầu tư năm 0/).fill('100000000')
  await page.keyboard.press('Escape')
  await checkResults(page, '37,19', '7,40')
  await expect(page.locator('.amount strong').last()).toHaveText('9,00 triệu USD')
  await page.getByRole('link', { name: 'Miningly · Trang chủ' }).click()
  await expect(page).toHaveURL('/?year=5')
  await page.getByRole('link', { name: 'Tiếp tục dự án' }).click()
  await checkResults(page, '37,19', '7,40')
})

test('ngăn giả định có lỗi vẫn đọc được và không tràn ngang', async ({ page }, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 760 })
  await assumptions(page).click()
  await input(page, /Giá đồng/).fill('-1')
  const dialog = page.getByRole('dialog')
  await expect(dialog.getByRole('alert')).toBeVisible()
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)])).toEqual([])
})
