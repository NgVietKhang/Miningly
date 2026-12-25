import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const tonnes = (page: Page) => page.getByRole('textbox', { name: 'Số tấn chuyển' })
const capacity = (page: Page) => page.getByRole('group', { name: /Công suất B năm/ })
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })

test.beforeEach(async ({ page, hasTouch }) => {
  await page.goto('/')
  const open = page.getByRole('link', { name: 'Mở mỏ mẫu' })
  if (hasTouch) await open.tap()
  else await open.press('Enter')
  const create = button(page, /Tạo B từ A/)
  if (hasTouch) await create.tap()
  else await create.press('Enter')
})

test('chọn lại vạch gần nhất, kể cả hai đầu thanh, chỉ khi có thao tác', async ({
  page,
  hasTouch,
}) => {
  const input = tonnes(page)
  const slider = page.getByRole('slider')
  await input.fill('412345')
  await input.press('Shift+Tab')
  await expect(slider).toBeFocused()
  await expect(slider).toHaveAttribute(
    'aria-valuetext',
    'Vạch 400.000 tấn. Đang chuyển 412.345 tấn.',
  )
  await expect(page.locator('.transfer-track')).toHaveCSS('outline-style', 'solid')
  await expect(input).toHaveValue('412.345')
  if (hasTouch) await slider.tap()
  else await slider.click()
  await expect(input).toHaveValue('400.000')
  await button(page, 'Hoàn tác').click()
  await expect(input).toHaveValue('412.345')

  await input.fill('900000')
  await slider.press('End')
  await expect(input).toHaveValue('800.000')
  await expect(capacity(page)).toContainText('Tuyển chạm ngưỡng')
  await slider.press('Control+z')
  await expect(input).toHaveValue('900.000')
  await input.fill('400')
  await slider.press('Home')
  await expect(input).toHaveValue('0')
  await expect(page.locator('.scenario-values small').last()).toHaveText('0,00 USD')
})

test('sửa dấu nhóm bằng xác nhận, không tự diễn giải số thập phân hoặc vượt nguồn', async ({
  page,
  hasTouch,
}) => {
  await page.setViewportSize({ width: 800, height: 360 })
  const input = tonnes(page)
  const fix = button(page, /Bỏ dấu chấm/)
  for (const text of ['1.5', '0.025', '1,000', '2.000.001']) {
    await input.fill(text)
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(fix).toHaveCount(0)
  }
  await input.fill('400')
  await input.press('End')
  await page.keyboard.type('.000')
  await input.press('Enter')
  await expect(input).toBeFocused()
  await expect(input).toHaveAccessibleDescription(/Vẫn chuyển 400 t/)
  await expect(input).toBeInViewport({ ratio: 1 })
  await expect(fix).toBeInViewport({ ratio: 1 })
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(violations.map(({ id }) => id)).toEqual([])
  if (hasTouch) await fix.tap()
  else {
    await page.keyboard.press('Tab')
    await expect(fix).toBeFocused()
    await page.keyboard.press('Enter')
  }
  await expect(capacity(page)).toBeFocused()
  await expect(input).toHaveValue('400.000')
  await expect(input).toHaveAttribute('aria-invalid', 'false')
  await expect(page.locator('.scenario-values')).toContainText('+2.875.705,21 USD')
  await button(page, 'Hoàn tác').click()
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(fix).toBeVisible()
  const slider = page.getByRole('slider')
  if (hasTouch) await slider.tap({ position: { x: 8, y: 22 } })
  else await slider.press('Home')
  await expect(input).toHaveValue('0')
  await expect(fix).toHaveCount(0)
})

test('mức chuyển tối đa theo năm nhận, nguồn và giả định, tách khỏi phần còn trống', async ({
  page,
  isMobile,
}) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 740 })
  const input = tonnes(page)
  const status = capacity(page)
  for (const text of ['0', '400000', '600000', '700000']) {
    await input.fill(text)
    await input.press('Enter')
    await expect(status).toContainText('Chuyển tối đa 600.000 t')
  }
  await expect(status).toContainText('Mỏ vượt 100.000 t')
  await expect(status).toContainText('Tuyển còn 100.000 t')
  await button(page, 'Giả định').click()
  const plant = page.getByRole('textbox', { name: /Công suất tuyển/ })
  await plant.fill('1500000,75')
  await page.keyboard.press('Escape')
  await expect(status).toContainText('Chuyển tối đa 300.000 t')
  await expect(input).toHaveValue('700.000')
  const destination = page.getByRole('combobox', { name: 'Năm đích' })
  await destination.selectOption('3')
  await expect(status).toContainText('Đã vượt công suất trước khi chuyển')
  await destination.selectOption('5')
  await expect(status).toContainText('Chuyển tối đa 500.000 t')
  await button(page, 'Giả định').click()
  await plant.fill('6000000')
  await page.keyboard.press('Escape')
  await expect(status).toContainText('Chuyển tối đa 2.000.000 t')
  await page.getByRole('combobox', { name: 'Năm nguồn' }).selectOption('1')
  await expect(status).toContainText('Chuyển tối đa 1.200.000 t')
  await expect(page.getByRole('slider')).toHaveAttribute('max', '800000')
  await expect(page).toHaveURL('/planner?year=1')
})

test('giải thích thời điểm thu tiền theo cả hai hướng chuyển', async ({ page }) => {
  const source = page.getByRole('combobox', { name: 'Năm nguồn' })
  const destination = page.getByRole('combobox', { name: 'Năm đích' })
  for (const [from, to, timing] of [
    ['4', '1', 'sớm hơn 3 năm'],
    ['1', '4', 'muộn hơn 3 năm'],
  ]) {
    await destination.selectOption('5')
    await source.selectOption(from)
    await destination.selectOption(to)
    await tonnes(page).fill('400000')
    await button(page, 'So sánh theo năm').click()
    const summary = page.locator('.compare-summary')
    await expect(summary).toContainText(timing)
    await expect(summary).toContainText('12,72 triệu USD')
    await expect(summary).toContainText('Tổng dòng tiền không đổi')
    await page.keyboard.press('Escape')
  }
})
