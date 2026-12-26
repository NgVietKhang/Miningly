import { checkAccessibility } from './accessibility'
import { expect, test, type Locator, type Page } from '@playwright/test'

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
const tonnes = (page: Page) => page.getByRole('textbox', { name: 'Tonnes to transfer' })
const capacity = (page: Page) => page.getByRole('group', { name: 'B capacity in Year 1' })

async function expectFocusVisible(page: Page) {
  // A bounding box can intersect the viewport while a sticky header covers the control.
  await expect
    .poll(() =>
      page.evaluate(() => {
        const focus = document.activeElement
        if (!focus || focus === document.body) return false
        const { top, bottom, left, right } = focus.getBoundingClientRect()
        return (
          top >= 0 &&
          bottom <= innerHeight &&
          left >= 0 &&
          right <= innerWidth &&
          [top + 2, bottom - 2].every((y) =>
            focus.contains(document.elementFromPoint((left + right) / 2, y)),
          )
        )
      }),
    )
    .toBe(true)
}

test('đi bằng phím từ mỏ mẫu đến giới hạn B, sửa và hoàn tác', async ({ page, isMobile }) => {
  const press = (key: string) => page.keyboard.press(key)
  await page.goto('/')
  await button(page, 'Year 1').focus()
  await press('ArrowRight')
  await press('ArrowRight')
  await expect(button(page, 'Year 3')).toBeFocused()
  await expect(button(page, 'Year 3')).toHaveAttribute('aria-pressed', 'true')
  const plan = page.getByRole('link', { name: 'View five-year plan' })
  await expect(plan).toHaveAttribute('href', '/planner?demo=timing&tonnes=400000&year=3')
  await press('Tab')
  await press('Tab')
  await press('Tab')
  await expect(plan).toBeFocused()
  await press('Enter')
  await expect(page).toHaveURL('/planner?demo=timing&tonnes=400000&year=3')
  await expect(tonnes(page)).toHaveValue('400,000')
  await button(page, 'Restore sample A').press('Enter')
  await button(page, /Create B/).press('Enter')
  await press('ArrowLeft')
  await expect(button(page, 'Scenario A')).toBeFocused()
  await press('ArrowRight')
  await expect(button(page, 'Scenario B')).toBeFocused()
  await press('Tab')
  await expect(button(page, 'Compare by year')).toBeFocused()
  await press('Tab')
  await press('Tab')
  await expect(page.getByRole('combobox', { name: 'Source year' })).toBeFocused()
  await press('Tab')
  await press('Tab')
  const slider = page.getByRole('slider')
  await expect(slider).toBeFocused()
  for (let i = 0; i < 4; i++) await press('ArrowRight')
  await expect(page.locator('.scenario-values')).toContainText('+2,875,705.21 USD')
  await expect(capacity(page)).toContainText('Mine has 200,000 t')
  await press('Tab')
  await page.keyboard.type('600000')
  await press('Enter')
  await expect(capacity(page)).toBeFocused()
  await expect(capacity(page)).toContainText('at capacity')
  await expect(capacity(page)).toContainText('Plant has 200,000 t')
  await press('Shift+Tab')
  await expect(tonnes(page)).toBeFocused()
  await press('Shift+Tab')
  await press('ArrowRight')
  await expect(capacity(page)).toContainText('Mine capacity exceeded by 100,000 t')
  await press('Meta+z')
  await expect(tonnes(page)).toHaveValue('600,000')
  await press('ArrowRight')
  await press('Tab')
  await press('Enter')
  const zoom = isMobile ? await page.context().newCDPSession(page) : undefined
  await zoom?.send('Emulation.setPageScaleFactor', { pageScaleFactor: 2 })
  await press('Tab')
  const warning = capacity(page).getByRole('button')
  await expect(warning).toBeFocused()
  if (zoom) {
    await expect
      .poll(() =>
        warning.evaluate((el) => {
          const viewport = window.visualViewport!
          const { left, right } = el.getBoundingClientRect()
          return (
            viewport.scale === 2 &&
            left >= viewport.offsetLeft &&
            right <= viewport.offsetLeft + viewport.width
          )
        }),
      )
      .toBe(true)
    await zoom.send('Emulation.setPageScaleFactor', { pageScaleFactor: 1 })
    await zoom.detach()
  }
  await expect(page).toHaveURL('/planner?demo=timing&tonnes=400000&year=3')
  await press('Enter')
  const waste = page.getByRole('textbox', { name: /Waste stripped Year 1/ })
  await expect(waste).toBeFocused()
  await expectFocusVisible(page)
  await page.keyboard.type('3100000')
  await press('Enter')
  await expect(tonnes(page)).toHaveValue('0')
  await expect(capacity(page)).toContainText('at capacity')
  await press('Control+z')
  await expect(tonnes(page)).toHaveValue('700,000')
  await expect(waste).toHaveValue('3,200,000')
  await expect(page).toHaveURL('/planner?demo=timing&tonnes=400000&year=1')
  await button(page, 'Production').press('ArrowRight')
  await expect(button(page, 'Cash flow')).toBeFocused()
  await press('Tab')
  await press('End')
  await expect(page).toHaveURL('/planner?demo=timing&tonnes=400000&year=5')
  await expect(page.locator('.cash-chart button').last()).toBeFocused()
  await press('ArrowRight')
  await expect(page).toHaveURL('/planner?demo=timing&tonnes=400000&year=1')
  await button(page, 'Calculations').press('Enter')
  await press('Escape')
  await expect(button(page, 'Calculations')).toBeFocused()
  const table = page.getByRole('table')
  const compact = page.viewportSize()!.width <= 760
  await table.getByRole('button', { name: 'Year 1' }).press(compact ? 'ArrowDown' : 'ArrowRight')
  await expect(table.getByRole('button', { name: 'Year 2' })).toBeFocused()
  await expect(page).toHaveURL('/planner?demo=timing&tonnes=400000&year=2')
  await expect(tonnes(page)).toHaveValue('700,000')
})

test('chạm cảnh báo tuyển, xoay khi nhập dở, trở về so sánh và hoàn tác', async ({
  page,
  hasTouch,
}) => {
  const activate = (target: Locator) => (hasTouch ? target.tap() : target.click())
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/planner?year=5')
  await activate(button(page, /Create B/))
  await activate(tonnes(page))
  await tonnes(page).fill('900000')
  await activate(capacity(page).getByRole('button', { name: /Plant capacity exceeded by 100,000/ }))
  const ore = page.getByRole('textbox', { name: /Ore mined Year 1/ })
  await expect(ore).toBeFocused()
  await page.keyboard.type('20,')
  await page.keyboard.press('ArrowLeft')
  for (const [width, height] of [
    [800, 360],
    [360, 320],
    [360, 740],
  ]) {
    await page.setViewportSize({ width, height })
    await expect(ore).toBeFocused()
    await expect(ore).toHaveValue('20,')
    await expect(ore).toHaveAttribute('aria-invalid', 'true')
    await expect.poll(() => ore.evaluate((el: HTMLInputElement) => el.selectionStart)).toBe(2)
    await expectFocusVisible(page)
  }
  await ore.fill('2000000')
  await page.keyboard.press('Enter')
  await expect(capacity(page)).toContainText('Plant at capacity')
  await activate(button(page, 'Back to A/B comparison'))
  await expect(button(page, 'Compare by year')).toBeFocused()
  await expectFocusVisible(page)
  await activate(button(page, 'Undo'))
  await expect(tonnes(page)).toHaveValue('900,000')
  await expect(ore).toHaveValue('2,100,000')
  await expect(button(page, 'Compare by year')).toBeFocused()
})

test('ngăn thấp, nội dung dài, đi tới và lùi qua tiêu điểm', async ({ page }) => {
  await page.goto('/planner?year=3')
  await button(page, /Create B/).click()
  await tonnes(page).fill('700000')
  await tonnes(page).press('Enter')
  await button(page, 'Assumptions').press('Enter')
  const dialog = page.getByRole('dialog')
  const close = button(page, 'Close')
  await dialog.getByRole('textbox', { name: /Mine capacity/ }).fill('1')
  await dialog.getByRole('textbox', { name: /Plant capacity/ }).fill('1')
  await dialog.getByRole('textbox', { name: /Copper price/ }).fill('999999999999999')
  for (const [width, height] of [
    [800, 360],
    [360, 300],
    [320, 400],
  ]) {
    await page.setViewportSize({ width, height })
    const last = dialog.getByRole('textbox', { name: /Real discount rate/ })
    await last.focus()
    await expectFocusVisible(page)
    await expect(close).toBeInViewport({ ratio: 1 })
    for (let i = 0; i < 10; i++) {
      await page.keyboard.press('Shift+Tab')
      await expectFocusVisible(page)
    }
    await expect(close).toBeInViewport({ ratio: 1 })
    expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  }
  await page.keyboard.press('Escape')
  await expect(button(page, 'Assumptions')).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await button(page, 'Compare by year').press('Enter')
  await button(page, /Exercise/).press('Enter')
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Tab')
  await expectFocusVisible(page)
  await page.keyboard.press('Enter')
  await expectFocusVisible(page)
  await expect(close).toBeInViewport({ ratio: 1 })
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await checkAccessibility(page)
})
