import { checkAccessibility } from './accessibility'
import { expect, test, type Page } from '@playwright/test'

const tonnes = (page: Page) => page.getByRole('textbox', { name: 'Tonnes to transfer' })
const capacity = (page: Page) => page.getByRole('group', { name: /B capacity in Year/ })
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })

test.beforeEach(async ({ page, hasTouch }) => {
  await page.goto('/')
  const open = page.getByRole('link', { name: 'Open sample mine' })
  if (hasTouch) await open.tap()
  else await open.press('Enter')
  const create = button(page, /Create B from A/)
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
    'Tick at 400,000 tonnes. Transferring 412,345 tonnes.',
  )
  await expect(page.locator('.transfer-track')).toHaveCSS('outline-style', 'solid')
  await expect(input).toHaveValue('412,345')
  if (hasTouch) await slider.tap()
  else await slider.click()
  await expect(input).toHaveValue('400,000')
  await button(page, 'Undo').click()
  await expect(input).toHaveValue('412,345')

  await input.fill('900000')
  await slider.press('End')
  await expect(input).toHaveValue('800,000')
  await expect(capacity(page)).toContainText('Plant at capacity')
  await slider.press('Control+z')
  await expect(input).toHaveValue('900,000')
  await input.fill('400')
  await slider.press('Home')
  await expect(input).toHaveValue('0')
  await expect(page.locator('.scenario-values small').last()).toHaveText('0.00 USD')
})

test('sửa dấu nhóm bằng xác nhận, không tự diễn giải số thập phân hoặc vượt nguồn', async ({
  page,
  hasTouch,
}) => {
  await page.setViewportSize({ width: 800, height: 360 })
  const input = tonnes(page)
  const fix = button(page, /Remove separators/)
  for (const text of [
    '1.5',
    '0.025',
    '1,5',
    '400,00',
    '1,000.000',
    '1.000,000',
    '2.000.001',
    '2,000,001',
  ]) {
    await input.fill(text)
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(fix).toHaveCount(0)
  }
  await input.fill('400')
  await input.press('End')
  await page.keyboard.type('.000')
  await input.press('Enter')
  await expect(input).toBeFocused()
  await expect(input).toHaveAccessibleDescription(/Still transferring 400 t/)
  await expect(input).toBeInViewport({ ratio: 1 })
  await expect(fix).toBeInViewport({ ratio: 1 })
  await checkAccessibility(page)
  if (hasTouch) await fix.tap()
  else {
    await page.keyboard.press('Tab')
    await expect(fix).toBeFocused()
    await page.keyboard.press('Enter')
  }
  await expect(capacity(page)).toBeFocused()
  await expect(input).toHaveValue('400,000')
  await expect(input).toHaveAttribute('aria-invalid', 'false')
  await expect(page.locator('.scenario-values')).toContainText('+2,875,705.21 USD')
  await button(page, 'Undo').click()
  await expect(input).toHaveAttribute('aria-invalid', 'true')
  await expect(fix).toBeVisible()
  const slider = page.getByRole('slider')
  if (hasTouch) await slider.tap({ position: { x: 8, y: 22 } })
  else await slider.press('Home')
  await expect(input).toHaveValue('0')
  await expect(fix).toHaveCount(0)
})

test('grouped tonnes require confirmation and must fit the source year', async ({
  page,
  hasTouch,
}) => {
  const input = tonnes(page)
  const fix = button(page, /Remove separators and transfer/)
  for (const text of ['1,000', '1,000,000', '1.000.000', '400.000', '400,000']) {
    await input.fill(text)
    await expect(input).toHaveAttribute('aria-invalid', 'true')
    await expect(input).toHaveAccessibleDescription(/Still transferring 0 t/)
    await expect(fix).toHaveText(
      'Remove separators and transfer ' + text.replaceAll('.', ',') + ' t',
    )
    await expect(page.locator('.scenario-values b')).toHaveText(['17.81', '17.81', '0.00'])
  }
  if (hasTouch) await fix.tap()
  else await fix.press('Enter')
  await expect(input).toHaveValue('400,000')
  await expect(input).toHaveAttribute('aria-invalid', 'false')
  await expect(page.locator('.scenario-values')).toContainText('+2,875,705.21 USD')
  await page.getByRole('combobox', { name: 'Source year' }).selectOption('5')
  await input.fill('1,000,001')
  await expect(input).toHaveAttribute('aria-invalid', 'true')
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
    await expect(status).toContainText('Transfer up to 600,000 t')
  }
  await expect(status).toContainText('Mine capacity exceeded by 100,000 t')
  await expect(status).toContainText('Plant has 100,000 t')
  await button(page, 'Assumptions').click()
  const plant = page.getByRole('textbox', { name: /Plant capacity/ })
  await plant.fill('1500000,75')
  await page.keyboard.press('Escape')
  await expect(status).toContainText('Transfer up to 300,000 t')
  await expect(input).toHaveValue('700,000')
  const destination = page.getByRole('combobox', { name: 'Target year' })
  await destination.selectOption('3')
  await expect(status).toContainText('Capacity already exceeded before transfer')
  await destination.selectOption('5')
  await expect(status).toContainText('Transfer up to 500,000 t')
  await button(page, 'Assumptions').click()
  await plant.fill('6000000')
  await page.keyboard.press('Escape')
  await expect(status).toContainText('Transfer up to 2,000,000 t')
  await page.getByRole('combobox', { name: 'Source year' }).selectOption('1')
  await expect(status).toContainText('Transfer up to 1,200,000 t')
  await expect(page.getByRole('slider')).toHaveAttribute('max', '800000')
  await expect(page).toHaveURL('/planner?year=1')
})

test('giải thích thời điểm thu tiền theo cả hai hướng chuyển', async ({ page }) => {
  const source = page.getByRole('combobox', { name: 'Source year' })
  const destination = page.getByRole('combobox', { name: 'Target year' })
  for (const [from, to, timing] of [
    ['4', '1', '3 years earlier'],
    ['1', '4', '3 years later'],
  ]) {
    await destination.selectOption('5')
    await source.selectOption(from)
    await destination.selectOption(to)
    await tonnes(page).fill('400000')
    await button(page, 'Compare by year').click()
    const summary = page.locator('.compare-summary')
    await expect(summary).toContainText(timing)
    await expect(summary).toContainText('12.72 million USD')
    await expect(summary).toContainText('Total cash flow is unchanged')
    await page.keyboard.press('Escape')
  }
})

test('pasted separators leave the saved transfer unchanged until confirmed', async ({
  page,
  context,
}) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write'])
  const input = tonnes(page)
  const saved = () => page.evaluate(() => localStorage.getItem('miningly.project'))
  const before = await saved()
  expect(JSON.parse(before!).b.tonnes).toBe(0)
  for (const text of ['400,000', '400.000']) {
    await input.focus()
    await input.press('Control+a')
    await page.evaluate((value) => navigator.clipboard.writeText(value), text)
    await page.keyboard.press('Control+v')
    await expect(input).toHaveValue(text)
    await expect(input).toHaveAccessibleDescription(/Still transferring 0 t/)
    expect(await saved()).toBe(before)
    await button(page, 'Remove separators and transfer 400,000 t').press('Enter')
    await expect(capacity(page)).toBeFocused()
    await expect(page.locator('.scenario-values')).toContainText('+2,875,705.21 USD')
    expect(JSON.parse((await saved())!).b.tonnes).toBe(400000)
    await button(page, 'Undo').click()
    await expect(input).toHaveValue(text)
    await expect(input).toHaveAccessibleDescription(/Still transferring 0 t/)
    expect(await saved()).toBe(before)
  }
})
