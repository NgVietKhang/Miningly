import { AxeBuilder } from '@axe-core/playwright'
import { test, expect, type Page } from '@playwright/test'

const option = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const input = (page: Page) => page.getByRole('textbox', { name: 'Số tấn chuyển' })
const values = (page: Page) => page.locator('.scenario-values b')
const ore = (page: Page) => page.getByRole('textbox', { name: /Quặng khai thác năm 1/ })

test.beforeEach(async ({ page, hasTouch }) => {
  await page.goto('/planner?year=1')
  const copy = page.getByRole('button', { name: /Tạo B từ A/ })
  if (hasTouch) await copy.tap()
  else await copy.press('Enter')
  await expect(option(page, 'Phương án B')).toBeFocused()
  await expect(values(page)).toHaveText(['17,81', '17,81', '0,00'])
})

test('kéo qua lại, chọn năm, kiểm chứng dòng tiền và NPV từ lịch đang xem', async ({
  page,
  hasTouch,
}) => {
  const slider = page.getByRole('slider')
  await expect(slider).toHaveAttribute('step', '100000')
  await expect(slider).toHaveAttribute('max', '800000')
  const box = (await slider.boundingBox())!
  if (hasTouch) {
    await page.touchscreen.tap(box.x + box.width / 2, box.y + box.height / 2)
  } else {
    await page.mouse.move(box.x + 8, box.y + box.height / 2)
    await page.mouse.down()
    for (const fraction of [1, 0.25, 0.75, 0.5])
      await page.mouse.move(box.x + box.width * fraction, box.y + box.height / 2, { steps: 5 })
    await page.mouse.up()
  }
  await expect(input(page)).toHaveValue('400.000')
  await expect(values(page)).toHaveText(['17,81', '20,69', '+2,88'])
  await expect(page.locator('.scenario-values')).toContainText('+2.875.705,21 USD')
  await expect(page.locator('.balance')).toContainText('8.000.000 t quặng và 50.900 t Cu chứa')
  const table = page.getByRole('table')
  for (const year of [1, 4]) {
    await expect(
      page.getByRole('button', { name: new RegExp('Năm ' + year + ' Tổng .*1.600.000 tấn quặng') }),
    ).toBeVisible()
    if (page.viewportSize()!.width > 760) {
      await expect(
        page.getByRole('textbox', { name: new RegExp('Quặng khai thác năm ' + year) }),
      ).toHaveValue('1.600.000')
    } else {
      await expect(table.getByRole('row', { name: new RegExp('Năm ' + year) })).toContainText(
        '1,60',
      )
    }
  }
  await expect(table).toContainText('37,28')
  await expect(table).toContainText('39,68')
  await option(page, 'Dòng tiền').click()
  await expect(page.locator('.flow-value')).toHaveText([
    '−120,00',
    '+37,28',
    '+50,12',
    '+44,00',
    '+39,68',
    '+8,40',
  ])
  await page.getByRole('button', { name: /Năm 4 .*39,68/ }).press('Enter')
  await expect(page).toHaveURL('/planner?year=4')
  await expect(page.locator('.cash-flow strong')).toHaveText('39,68 triệu USD')
  const explain = page.getByRole('button', { name: /Giải thích NPV/ })
  for (const [key, npv, flow] of [
    ['B', '20.687.960,96', '39,68'],
    ['A', '17.812.255,75', '52,40'],
  ]) {
    await option(page, 'Phương án ' + key).click()
    await expect(page.locator('.cash-flow strong')).toHaveText(flow + ' triệu USD')
    await explain.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('Phương án ' + key)
    await expect(dialog).toContainText(npv + ' USD')
    await expect(dialog.locator('tfoot')).toContainText('59,48')
    await page.keyboard.press('Escape')
    await expect(explain).toBeFocused()
  }
  await option(page, 'Giả định').click()
  await page.getByRole('textbox', { name: /Chiết khấu thực/ }).fill('0')
  await page.keyboard.press('Escape')
  await expect(values(page)).toHaveText(['59,48', '59,48', '0,00'])
  await option(page, 'Phương án B').click()
  await expect(input(page)).toHaveValue('400.000')
  await expect(page).toHaveURL('/planner?year=4')
  await expect(option(page, 'Dòng tiền')).toHaveAttribute('aria-pressed', 'true')
})

test('nhập chính xác, sửa lỗi, chạm ngưỡng và theo cảnh báo trên B', async ({ page }, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 800 })
  const exact = input(page)
  await exact.fill('412345')
  await exact.press('Enter')
  await expect(exact).toHaveValue('412.345')
  await expect(ore(page)).toHaveValue('1.612.345')
  await exact.fill('700000')
  await exact.press('Enter')
  await expect(exact).toHaveValue('700.000')
  await exact.fill('412345')
  for (const text of ['2000001', '', '-1', '3,5']) {
    await exact.fill(text)
    await expect(exact).toHaveAttribute('aria-invalid', 'true')
    await expect(ore(page)).toHaveValue('1.612.345')
  }
  await option(page, 'Phương án A').click()
  await expect(ore(page)).toHaveValue('1.200.000')
  await option(page, 'Phương án B').click()
  await expect(exact).toHaveValue('3,5')
  await exact.fill('600000')
  await exact.press('Enter')
  await expect(exact).toHaveAttribute('aria-invalid', 'false')
  await expect(page.locator('.capacity-readings')).toContainText('Chạm ngưỡng')
  await expect(page.locator('main .capacity-notice')).toHaveCount(0)
  const slider = page.getByRole('slider')
  await slider.press('ArrowRight')
  await expect(exact).toHaveValue('700.000')
  await expect(page.locator('main .capacity-notice li')).toHaveText(['Năm 1 · Mỏ vượt 100.000 t'])
  await expect(page.locator('.capacity-readings')).toContainText('Còn 100.000 t')
  await expect(page.locator('.comparison-notice')).toContainText('B vượt công suất')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)])).toEqual([])
  await page.locator('main .capacity-notice button').click()
  await expect(page.getByRole('textbox', { name: /Đất đá bóc năm 1/ })).toBeFocused()
  await slider.press('Home')
  await expect(ore(page)).toHaveValue('1.200.000')
  await expect(values(page)).toHaveText(['17,81', '17,81', '0,00'])
})

test('phối trộn, sửa tay, trả B về A và khôi phục toàn bộ', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Năm nguồn' }).selectOption('2')
  await input(page).fill('300000')
  await expect(page.getByRole('textbox', { name: /Hàm lượng Cu năm 1/ })).toHaveValue('0,66')
  await ore(page).fill('1600000')
  await expect(input(page)).toHaveValue('0')
  await expect(page.locator('.balance')).toContainText('Quặng +100.000 t · Cu chứa +660 t')
  await input(page).fill('12345')
  await expect(ore(page)).toHaveValue('1.612.345')
  await option(page, 'Phương án A').click()
  await expect(ore(page)).toHaveValue('1.200.000')
  await ore(page).fill('1100000')
  await option(page, 'Giả định').click()
  await page.getByRole('textbox', { name: /Giá đồng/ }).fill('8500')
  await page.keyboard.press('Escape')
  await option(page, 'Phương án B').click()
  await expect(ore(page)).toHaveValue('1.612.345')
  await option(page, 'Trả B về A').click()
  await expect(ore(page)).toHaveValue('1.100.000')
  await expect(values(page).last()).toHaveText('0,00')
  await expect(page.locator('.amount strong').first()).toHaveText('54,70 triệu USD')
  await option(page, 'Khôi phục mẫu A').click()
  await expect(page.getByRole('slider')).toHaveCount(0)
  await expect(ore(page)).toHaveValue('1.200.000')
  await expect(page.locator('.project-summary strong')).toHaveText('17,81 triệu USD')
})

test('giữ lỗi từng lịch, chuyển hết nguồn nhỏ và tải lại', async ({ page }) => {
  await ore(page).fill('45678')
  await page.getByRole('combobox', { name: 'Năm đích' }).selectOption('3')
  await page.getByRole('combobox', { name: 'Năm nguồn' }).selectOption('1')
  await expect(page.getByRole('slider')).toBeDisabled()
  await input(page).fill('45678')
  await expect(ore(page)).toHaveValue('0')
  await ore(page).fill('1,')
  await expect(page.getByRole('combobox', { name: 'Năm nguồn' })).toBeDisabled()
  await option(page, 'Phương án A').click()
  await expect(ore(page)).toHaveValue('1.200.000')
  await option(page, 'Phương án B').click()
  await expect(ore(page)).toHaveValue('1,')
  await ore(page).fill('0')
  await expect(input(page)).toHaveValue('45.678')
  await page.reload()
  await expect(ore(page)).toHaveValue('0')
  await expect(input(page)).toHaveValue('45.678')
  await expect(page.getByRole('combobox', { name: 'Năm nguồn' })).toHaveValue('1')
  await expect(page.getByRole('combobox', { name: 'Năm đích' })).toHaveValue('3')
})
