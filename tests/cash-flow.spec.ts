import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

const cash = (page: Page) => page.getByRole('region', { name: 'Dòng tiền trước thuế' })
const labels = (page: Page) => cash(page).locator('.flow-value')
const explain = (page: Page) => page.getByRole('button', { name: /Giải thích NPV/ })
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Giải thích NPV' })
const input = (page: Page, name: RegExp) => page.getByRole('textbox', { name })
const toggle = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const sampleFlows = ['−120,00', '+24,56', '+50,12', '+44,00', '+52,40', '+8,40']
const amounts = ['-120,00', '24,56', '50,12', '44,00', '52,40', '8,40']

async function activate(button: Locator, touch?: boolean) {
  if (touch) await button.tap()
  else await button.press('Enter')
}

async function checkWidth(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    page.viewportSize()!.width,
  )
  const positions = await labels(page).evaluateAll((nodes) =>
    nodes.map((node) => {
      const { left, right } = node.getBoundingClientRect()
      return { left, right }
    }),
  )
  expect(positions).toHaveLength(6)
  for (let i = 1; i < positions.length; i++) {
    expect(positions[i].left).toBeGreaterThan(positions[i - 1].right)
  }
}

async function checkAccessibility(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)])).toEqual([])
}

test.beforeEach(async ({ page, hasTouch }) => {
  await page.goto('/planner?year=1')
  await expect(toggle(page, 'Khôi phục mẫu A')).toBeDisabled()
  await expect(toggle(page, 'Sản lượng')).toHaveAttribute('aria-pressed', 'true')
  await activate(toggle(page, 'Dòng tiền'), hasTouch)
  await expect(toggle(page, 'Dòng tiền')).toHaveAttribute('aria-pressed', 'true')
  await expect(labels(page)).toHaveText(sampleFlows)
})

test('năm 0 tách riêng, chọn năm và đọc từng đóng góp vào NPV ở 10%', async ({
  page,
  hasTouch,
}) => {
  const chart = cash(page)
  await expect(chart.getByRole('button')).toHaveCount(5)
  await expect(chart.getByRole('button', { name: /Năm 0/ })).toHaveCount(0)
  await expect(chart.getByRole('definition')).toHaveText(['-120,00 triệu USD', '22,33 triệu USD'])
  await expect(chart.getByRole('button', { pressed: true })).toHaveAccessibleName(
    'Năm 1 +24,56 triệu USD · Tiền vào',
  )
  await checkWidth(page)
  const line = (await chart.locator('.zero-line').boundingBox())!
  const investment = (await chart.locator('.investment .flow-bar').boundingBox())!
  const first = (await chart.locator('button .flow-bar').first().boundingBox())!
  expect(Math.abs(investment.y - line.y)).toBeLessThan(2)
  expect(Math.abs(first.y + first.height - line.y)).toBeLessThan(2)

  await activate(explain(page), hasTouch)
  const guide = dialog(page)
  await expect(guide.getByRole('button', { name: 'Đóng' })).toBeFocused()
  await expect(guide).toContainText('24,56 ÷ (1 + 10%)1 ≈ 22,33 triệu USD')
  await expect(guide.locator('tbody td:nth-child(2)')).toHaveText(amounts)
  await expect(guide.locator('tbody td:last-child')).toHaveText([
    '-120,00',
    '22,33',
    '41,42',
    '33,06',
    '35,79',
    '5,22',
  ])
  await expect(guide.locator('tfoot td')).toHaveText(['59,48', '17,81'])
  await expect(guide).toContainText('NPV trước thuế 17.812.255,75 USD')
  await expect(guide).toContainText('39,60 − 23,20 − 8,00 ≈ 8,40 triệu USD')
  await page.keyboard.press('Escape')
  await expect(explain(page)).toBeFocused()

  await activate(chart.getByRole('button', { name: /Năm 5/ }), hasTouch)
  await expect(page).toHaveURL('/planner?year=5')
  await expect(page.locator('.cash-flow strong')).toHaveText('8,40 triệu USD')
  const table = page.getByRole('table')
  await expect(table.getByRole('button', { pressed: true })).toHaveText('Năm 5')
  await activate(table.getByRole('button', { name: 'Năm 3' }), hasTouch)
  await expect(chart.getByRole('button', { pressed: true })).toHaveAccessibleName(/Năm 3/)
  await activate(explain(page), hasTouch)
  await expect(guide.locator('[aria-current]')).toHaveText('3')
  await expect(guide).toContainText('44,00 ÷ (1 + 10%)3 ≈ 33,06 triệu USD')
  await activate(guide.getByRole('button', { name: 'Đóng' }), hasTouch)
  await expect(explain(page)).toBeFocused()
  await activate(toggle(page, 'Sản lượng'), hasTouch)
  await expect(page).toHaveURL('/planner?year=3')
  await expect(page.getByRole('button', { name: /Năm 3 Tổng/ })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
})

test('chỉ đổi chiết khấu về 0%, giữ dòng tiền và chọn lại mẫu A', async ({ page, hasTouch }) => {
  const before = await page.getByRole('table').innerText()
  await activate(toggle(page, 'Giả định'), hasTouch)
  await input(page, /Chiết khấu thực/).fill('0')
  await page.keyboard.press('Escape')
  expect(await page.getByRole('table').innerText()).toBe(before)
  await expect(labels(page)).toHaveText(sampleFlows)
  await expect(cash(page).getByRole('definition').last()).toHaveText('24,56 triệu USD')
  await activate(explain(page), hasTouch)
  await expect(dialog(page).locator('tbody td:last-child')).toHaveText(amounts)
  await expect(dialog(page).locator('tfoot td')).toHaveText(['59,48', '59,48'])
  await expect(dialog(page)).toContainText('Ở 0%, PV từng năm bằng CF')
  await page.keyboard.press('Escape')
  await activate(toggle(page, 'Khôi phục mẫu A'), hasTouch)
  await expect(labels(page)).toHaveText(sampleFlows)
  await expect(explain(page)).toContainText('17,81 triệu USD')
  await expect(cash(page).getByRole('definition').last()).toHaveText('22,33 triệu USD')
})

test('tiền ra, lỗi nhập, chuyển chế độ, sửa lại và dòng tiền bằng 0', async ({
  page,
  hasTouch,
}) => {
  const grade = input(page, /Hàm lượng Cu năm 1/)
  await grade.fill('0')
  await expect(labels(page).nth(1)).toHaveText('−31,60')
  await expect(cash(page).getByRole('button', { pressed: true })).toHaveAccessibleName(
    'Năm 1 −31,60 triệu USD · Tiền ra',
  )
  await grade.fill('0,')
  await activate(toggle(page, 'Sản lượng'), hasTouch)
  await activate(toggle(page, 'Dòng tiền'), hasTouch)
  await activate(explain(page), hasTouch)
  await expect(dialog(page)).toContainText('giá trị hợp lệ gần nhất')
  await expect(dialog(page)).toContainText('-31,60 ÷ (1 + 10%)1 ≈ -28,73 triệu USD')
  await page.keyboard.press('Escape')
  await expect(grade).toHaveValue('0,')
  await expect(grade).toHaveAttribute('aria-invalid', 'true')
  await grade.fill('0,65')
  await expect(labels(page)).toHaveText(sampleFlows)

  await activate(toggle(page, 'Giả định'), hasTouch)
  await input(page, /Vốn đầu tư năm 0/).fill('0')
  await input(page, /Đóng mỏ cuối năm 5/).fill('16400000')
  await page.keyboard.press('Escape')
  const zero = cash(page).getByRole('button', { name: /Năm 5 0,00 triệu USD · Dòng tiền bằng 0/ })
  await activate(zero, hasTouch)
  await expect(labels(page)).toHaveText(['0,00', '+24,56', '+50,12', '+44,00', '+52,40', '0,00'])
  await expect(zero.locator('.no-flow')).toBeVisible()
  await expect(page.locator('.cash-flow strong')).toHaveText('0,00 triệu USD')
  await activate(explain(page), hasTouch)
  await expect(dialog(page)).toContainText('39,60 − 23,20 − 16,40 ≈ 0,00 triệu USD')
  await expect(dialog(page).locator('tbody tr:first-child td')).toHaveText(['0,00', '0,00'])
  await expect(dialog(page).locator('tfoot td').first()).toHaveText('171,08')
  await page.keyboard.press('Escape')
  await activate(toggle(page, 'Khôi phục mẫu A'), hasTouch)
  await expect(page).toHaveURL('/planner?year=5')
  await expect(labels(page)).toHaveText(sampleFlows)
})

test('giữ cảnh báo qua biểu đồ và giải thích, chọn đúng ô khi vượt công suất', async ({
  page,
  hasTouch,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 760 })
  const ore = input(page, /Quặng khai thác năm 1/)
  await ore.fill('2100000')
  await activate(toggle(page, 'Sản lượng'), hasTouch)
  await activate(toggle(page, 'Dòng tiền'), hasTouch)
  const first = cash(page).getByRole('button', { name: /Năm 1/ })
  await expect(first).toHaveAccessibleDescription(/Mỏ vượt 300.000 t.*Nhà máy tuyển vượt 100.000 t/)
  await expect(first.locator('svg')).toBeVisible()
  await expect(labels(page).nth(1)).toHaveText('+53,18')
  await checkWidth(page)
  await checkAccessibility(page)
  await activate(cash(page).getByRole('button', { name: /Năm 4/ }), hasTouch)
  await activate(explain(page), hasTouch)
  const guide = dialog(page)
  await expect(guide).toContainText('Vượt công suất. Kết quả tài chính chỉ để tham khảo.')
  await expect(guide.locator('tbody td').first()).toHaveText('-120,00')
  await expect(guide.locator('tbody td').nth(2)).toHaveText('53,18')
  expect(await guide.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await checkAccessibility(page)
  await page.keyboard.press('Escape')
  await expect(explain(page)).toBeFocused()
  await expect(page).toHaveURL('/planner?year=4')
  await activate(page.getByRole('button', { name: /Nhà máy tuyển vượt 100.000 t/ }), hasTouch)
  await expect(ore).toBeFocused()
  await expect(ore).toBeInViewport()
  await expect(page).toHaveURL('/planner?year=1')
  await expect(first).toHaveAttribute('aria-pressed', 'true')
  await ore.fill('1800000')
  await expect(page.locator('main .capacity-notice')).toHaveCount(0)
  await expect(first.locator('svg')).toHaveCount(0)
})
