import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Page } from '@playwright/test'

const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const compare = (page: Page) => button(page, 'So sánh theo năm')
const undo = (page: Page) => button(page, 'Hoàn tác')
const tonnes = (page: Page) => page.getByRole('textbox', { name: 'Số tấn chuyển' })
const ore = (page: Page, year = 1) =>
  page.getByRole('textbox', { name: new RegExp('Quặng khai thác năm ' + year) })
const dialog = (page: Page) => page.getByRole('dialog', { name: 'So sánh A/B theo năm' })

async function createB(page: Page) {
  await page.getByRole('button', { name: /Tạo B từ A/ }).click()
  await expect(undo(page)).toBeDisabled()
}

test.beforeEach(async ({ page }) => {
  await page.goto('/planner?year=1')
  await expect(compare(page)).toHaveCount(0)
})

test('đọc CF, PV và sản lượng từng năm, đổi chiết khấu rồi hoàn tác từ A', async ({
  page,
  hasTouch,
}) => {
  await createB(page)
  await tonnes(page).fill('400000')
  await tonnes(page).press('Enter')
  if (hasTouch) await compare(page).tap()
  else await compare(page).press('Enter')
  const guide = dialog(page)
  const table = (name: RegExp) => guide.getByRole('table', { name })
  const cash = table(/Dòng tiền trước thuế/)
  const pv = table(/Giá trị hiện tại/)
  const oreTable = table(/Quặng khai thác/)
  await expect(guide).toContainText('+2.875.705,21 USD')
  await expect(guide).toContainText('11.563.636,36 USD')
  await expect(guide).toContainText('8.687.931,15 USD')
  await expect(cash.locator('tbody tr').first().locator('td')).toHaveText([
    '−120,00',
    '−120,00',
    '0,00',
  ])
  await expect(cash.locator('tbody td:last-child')).toHaveText([
    '0,00',
    '+12,72',
    '0,00',
    '0,00',
    '−12,72',
    '0,00',
  ])
  await expect(cash.locator('tfoot td')).toHaveText(['59,48', '59,48', '0,00'])
  await expect(pv.locator('tbody td:last-child')).toHaveText([
    '0,00',
    '+11,56',
    '0,00',
    '0,00',
    '−8,69',
    '0,00',
  ])
  await expect(pv.locator('tfoot td')).toHaveText(['17,81', '20,69', '+2,88'])
  await expect(oreTable.locator('tbody td:last-child')).toHaveText([
    '+400.000',
    '0',
    '0',
    '−400.000',
    '0',
  ])
  await expect(oreTable.locator('tfoot td')).toHaveText(['8.000.000', '8.000.000', '0'])
  await expect(table(/Đất đá bóc/).locator('tfoot td')).toHaveText([
    '13.000.000',
    '13.000.000',
    '0',
  ])
  await expect(table(/Đồng chứa/).locator('tfoot td')).toHaveText(['50.900', '50.900', '0'])
  await page.keyboard.press('Escape')
  await expect(compare(page)).toBeFocused()
  await button(page, 'Giả định').click()
  await page.getByRole('textbox', { name: /Chiết khấu thực/ }).fill('0')
  await page.keyboard.press('Escape')
  await button(page, 'Dòng tiền').click()
  await compare(page).click()
  await expect(pv.locator('tfoot td')).toHaveText(['59,48', '59,48', '0,00'])
  await expect(pv.locator('tbody td')).toHaveText(await cash.locator('tbody td').allTextContents())
  await guide.getByRole('combobox').selectOption('4')
  await expect(page).toHaveURL('/planner?year=4')
  await expect(pv.locator('[aria-current=true] th')).toHaveText('4')
  await button(page, 'Xem A năm 4').press('Enter')
  await expect(ore(page, 4)).toBeFocused()
  await expect(ore(page, 4)).toHaveValue('2000000')
  await undo(page).click()
  await expect(undo(page)).toBeDisabled()
  await expect(page.locator('.scenario-values')).toContainText('+2.875.705,21 USD')
  await expect(button(page, 'Phương án A')).toHaveAttribute('aria-pressed', 'true')
  await expect(button(page, 'Dòng tiền')).toHaveAttribute('aria-pressed', 'true')
  await expect(page).toHaveURL('/planner?year=4')
})

test('chạm ngưỡng, vượt mỏ, kiểm tra lại B từ A và hoàn tác một lần kéo', async ({
  page,
  hasTouch,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 800 })
  await createB(page)
  await tonnes(page).fill('600000')
  await tonnes(page).press('Enter')
  await expect(page.locator('.capacity-readings')).toContainText('Chạm ngưỡng')
  await compare(page).click()
  await expect(dialog(page).getByText(/Vượt công suất/)).toHaveCount(0)
  await page.keyboard.press('Escape')
  const box = (await page.getByRole('slider').boundingBox())!
  const y = box.y + box.height / 2
  if (hasTouch) await page.touchscreen.tap(box.x + box.width * 0.875, y)
  else {
    await page.mouse.move(box.x + box.width * 0.75, y)
    await page.mouse.down()
    for (const part of [0.25, 0.5, 0.875])
      await page.mouse.move(box.x + box.width * part, y, { steps: 5 })
    await page.mouse.up()
  }
  await expect(tonnes(page)).toHaveValue('700.000')
  await button(page, 'Phương án A').click()
  await button(page, 'Năm tiếp theo').click()
  await compare(page).click()
  const guide = dialog(page)
  await expect(guide).toContainText('Kết quả chỉ để tham khảo')
  expect(await guide.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(violations.map((v) => [v.id, v.nodes.map((n) => n.target)])).toEqual([])
  const warning = guide.getByRole('button', { name: /B · Năm 1 · Mỏ vượt 100.000 t/ })
  if (hasTouch) await warning.tap()
  else await warning.press('Enter')
  await expect(page.getByRole('textbox', { name: /Đất đá bóc năm 1/ })).toBeFocused()
  await expect(button(page, 'Phương án B')).toHaveAttribute('aria-pressed', 'true')
  await expect(page).toHaveURL('/planner?year=1')
  await undo(page).click()
  await expect(tonnes(page)).toHaveValue('600.000')
  await expect(page.locator('main .capacity-notice:visible')).toHaveCount(0)
})

test('gom nhiều chữ số, sửa tay, lỗi nhập và trả B về A', async ({ page }) => {
  await ore(page).fill('1000000')
  await ore(page).press('Enter')
  await page.keyboard.press('Control+z')
  await expect(ore(page)).toHaveValue('1.200.000')
  await createB(page)
  await tonnes(page).focus()
  await page.keyboard.type('400000')
  await tonnes(page).press('Enter')
  await undo(page).click()
  await expect(tonnes(page)).toHaveValue('0')
  await tonnes(page).fill('400000')
  await ore(page).focus()
  await page.keyboard.type('1700000')
  await ore(page).press('Enter')
  await compare(page).click()
  await expect(dialog(page)).toContainText('Tổng khối lượng đã đổi')
  await expect(dialog(page)).toContainText('Quặng khai thác +100.000 t')
  await page.keyboard.press('Escape')
  await button(page, 'Phương án A').click()
  await undo(page).click()
  await button(page, 'Phương án B').click()
  await expect(tonnes(page)).toHaveValue('400.000')
  await tonnes(page).fill('2000001')
  await compare(page).click()
  await expect(dialog(page)).toContainText('giá trị hợp lệ gần nhất')
  await expect(dialog(page)).toContainText('+2.875.705,21 USD')
  await page.keyboard.press('Escape')
  await undo(page).click()
  await expect(tonnes(page)).toHaveValue('400.000')
  await button(page, 'Trả B về A').click()
  await expect(tonnes(page)).toHaveValue('0')
  await undo(page).click()
  await expect(tonnes(page)).toHaveValue('400.000')
  await tonnes(page).fill('600000')
  await expect(ore(page)).toHaveValue('1.800.000')
  await button(page, 'Khôi phục mẫu A').click()
  await expect(undo(page)).toBeDisabled()
  await expect(compare(page)).toHaveCount(0)
})

test('giữ hoàn tác văn bản và chọn cảnh báo tuyển trên đúng phương án', async ({ page }) => {
  await createB(page)
  await button(page, 'Phương án A').click()
  await ore(page).focus()
  await page.keyboard.type('2100000')
  await ore(page).press('Control+z')
  await expect(ore(page)).not.toHaveValue('2100000')
  await expect(undo(page)).toBeEnabled()
  await ore(page).fill('2100000')
  await button(page, 'Phương án B').click()
  await compare(page).click()
  const guide = dialog(page)
  await expect(guide.getByRole('button', { name: /A · Năm 1 · Mỏ vượt 300.000/ })).toBeVisible()
  await guide.getByRole('button', { name: /A · Năm 1 · Nhà máy tuyển vượt 100.000/ }).click()
  await expect(ore(page)).toBeFocused()
  await expect(ore(page)).toHaveValue('2100000')
  await expect(button(page, 'Phương án A')).toHaveAttribute('aria-pressed', 'true')
})
