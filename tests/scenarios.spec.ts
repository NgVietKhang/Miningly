import { checkAccessibility } from './accessibility'
import { test, expect, type Page } from '@playwright/test'

const option = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const input = (page: Page) => page.getByRole('textbox', { name: 'Tonnes to transfer' })
const values = (page: Page) => page.locator('.scenario-values b')
const ore = (page: Page) => page.getByRole('textbox', { name: /Ore mined Year 1/ })

test.beforeEach(async ({ page, hasTouch }) => {
  await page.goto('/planner?year=1')
  const copy = page.getByRole('button', { name: /Create B from A/ })
  if (hasTouch) await copy.tap()
  else await copy.press('Enter')
  await expect(option(page, 'Scenario B')).toBeFocused()
  await expect(values(page)).toHaveText(['17.81', '17.81', '0.00'])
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
  await expect(input(page)).toHaveValue('400,000')
  await expect(values(page)).toHaveText(['17.81', '20.69', '+2.88'])
  await expect(page.locator('.scenario-values')).toContainText('+2,875,705.21 USD')
  await expect(page.locator('.balance')).toContainText(
    '8,000,000 t of ore and 50,900 t of contained copper',
  )
  const table = page.getByRole('table')
  for (const year of [1, 4]) {
    await expect(
      page.getByRole('button', {
        name: new RegExp('Year ' + year + ' Total .*1,600,000 tonnes of ore'),
      }),
    ).toBeVisible()
    if (page.viewportSize()!.width > 760) {
      await expect(
        page.getByRole('textbox', { name: new RegExp('Ore mined Year ' + year) }),
      ).toHaveValue('1,600,000')
    } else {
      await expect(table.getByRole('row', { name: new RegExp('Year ' + year) })).toContainText(
        '1.60',
      )
    }
  }
  await expect(table).toContainText('37.28')
  await expect(table).toContainText('39.68')
  await option(page, 'Cash flow').click()
  await expect(page.locator('.flow-value')).toHaveText([
    '−120.00',
    '+37.28',
    '+50.12',
    '+44.00',
    '+39.68',
    '+8.40',
  ])
  await page.getByRole('button', { name: /Year 4 .*39\.68/ }).press('Enter')
  await expect(page).toHaveURL('/planner?year=4')
  await expect(page.locator('.cash-flow strong')).toHaveText('39.68 million USD')
  const explain = page.getByRole('button', { name: /Explain NPV/ })
  for (const [key, npv, flow] of [
    ['B', '20,687,960.96', '39.68'],
    ['A', '17,812,255.75', '52.40'],
  ]) {
    await option(page, 'Scenario ' + key).click()
    await expect(page.locator('.cash-flow strong')).toHaveText(flow + ' million USD')
    await explain.press('Enter')
    const dialog = page.getByRole('dialog')
    await expect(dialog).toContainText('Scenario ' + key)
    await expect(dialog).toContainText(npv + ' USD')
    await expect(dialog.locator('tfoot')).toContainText('59.48')
    await page.keyboard.press('Escape')
    await expect(explain).toBeFocused()
  }
  await option(page, 'Assumptions').click()
  await page.getByRole('textbox', { name: /Real discount rate/ }).fill('0')
  await page.keyboard.press('Escape')
  await expect(values(page)).toHaveText(['59.48', '59.48', '0.00'])
  await option(page, 'Scenario B').click()
  await expect(input(page)).toHaveValue('400,000')
  await expect(page).toHaveURL('/planner?year=4')
  await expect(option(page, 'Cash flow')).toHaveAttribute('aria-pressed', 'true')
})

test('nhập chính xác, sửa lỗi, chạm ngưỡng và theo cảnh báo trên B', async ({ page }, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 800 })
  const exact = input(page)
  await exact.fill('412345')
  await exact.press('Enter')
  await expect(exact).toHaveValue('412,345')
  await expect(ore(page)).toHaveValue('1,612,345')
  await exact.fill('700000')
  await exact.press('Enter')
  await expect(exact).toHaveValue('700,000')
  await exact.fill('412345')
  for (const text of ['2000001', '', '-1', '3,5']) {
    await exact.fill(text)
    await expect(exact).toHaveAttribute('aria-invalid', 'true')
    await expect(ore(page)).toHaveValue('1,612,345')
  }
  await option(page, 'Scenario A').click()
  await expect(ore(page)).toHaveValue('1,200,000')
  await option(page, 'Scenario B').click()
  await expect(exact).toHaveValue('3,5')
  await exact.fill('600000')
  await exact.press('Enter')
  await expect(exact).toHaveAttribute('aria-invalid', 'false')
  await expect(page.locator('.capacity-readings')).toContainText('At capacity')
  await expect(page.locator('main .capacity-notice')).toHaveCount(0)
  const slider = page.getByRole('slider')
  await slider.press('ArrowRight')
  await expect(exact).toHaveValue('700,000')
  await expect(page.locator('main .capacity-notice li')).toHaveText([
    'Year 1 · Mine capacity exceeded by 100,000 t',
  ])
  await expect(page.locator('.capacity-readings')).toContainText('Remaining 100,000 t')
  await expect(page.locator('.comparison-notice')).toContainText('B over capacity')
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
  await checkAccessibility(page)
  await page.locator('main .capacity-notice button').click()
  await expect(page.getByRole('textbox', { name: /Waste stripped Year 1/ })).toBeFocused()
  await slider.press('Home')
  await expect(ore(page)).toHaveValue('1,200,000')
  await expect(values(page)).toHaveText(['17.81', '17.81', '0.00'])
})

test('phối trộn, sửa tay, trả B về A và khôi phục toàn bộ', async ({ page }) => {
  await page.getByRole('combobox', { name: 'Source year' }).selectOption('2')
  await input(page).fill('300000')
  await expect(page.getByRole('textbox', { name: /Copper grade Year 1/ })).toHaveValue('0.66')
  await ore(page).fill('1600000')
  await expect(input(page)).toHaveValue('0')
  await expect(page.locator('.balance')).toContainText('Ore +100,000 t · Contained copper +660 t')
  await input(page).fill('12345')
  await expect(ore(page)).toHaveValue('1,612,345')
  await option(page, 'Scenario A').click()
  await expect(ore(page)).toHaveValue('1,200,000')
  await ore(page).fill('1100000')
  await option(page, 'Assumptions').click()
  await page.getByRole('textbox', { name: /Copper price/ }).fill('8500')
  await page.keyboard.press('Escape')
  await option(page, 'Scenario B').click()
  await expect(ore(page)).toHaveValue('1,612,345')
  await option(page, 'Reset B to A').click()
  await expect(ore(page)).toHaveValue('1,100,000')
  await expect(values(page).last()).toHaveText('0.00')
  await expect(page.locator('.amount strong').first()).toHaveText('54.70 million USD')
  await option(page, 'Restore sample A').click()
  await expect(page.getByRole('slider')).toHaveCount(0)
  await expect(ore(page)).toHaveValue('1,200,000')
  await expect(page.locator('.project-summary strong')).toHaveText('17.81 million USD')
})

test('giữ lỗi từng lịch, chuyển hết nguồn nhỏ và tải lại', async ({ page }) => {
  await ore(page).fill('45678')
  await page.getByRole('combobox', { name: 'Target year' }).selectOption('3')
  await page.getByRole('combobox', { name: 'Source year' }).selectOption('1')
  await expect(page.getByRole('slider')).toBeDisabled()
  await input(page).fill('45678')
  await expect(ore(page)).toHaveValue('0')
  await ore(page).fill('1,')
  await expect(page.getByRole('combobox', { name: 'Source year' })).toBeDisabled()
  await option(page, 'Scenario A').click()
  await expect(ore(page)).toHaveValue('1,200,000')
  await option(page, 'Scenario B').click()
  await expect(ore(page)).toHaveValue('1,')
  await ore(page).fill('0')
  await expect(input(page)).toHaveValue('45,678')
  await page.reload()
  await expect(ore(page)).toHaveValue('0')
  await expect(input(page)).toHaveValue('45,678')
  await expect(page.getByRole('combobox', { name: 'Source year' })).toHaveValue('1')
  await expect(page.getByRole('combobox', { name: 'Target year' })).toHaveValue('3')
})
