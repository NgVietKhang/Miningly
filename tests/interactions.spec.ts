import { AxeBuilder } from '@axe-core/playwright'
import { expect, test, type Locator, type Page } from '@playwright/test'

const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
const tonnes = (page: Page) => page.getByRole('textbox', { name: 'Số tấn chuyển' })
const capacity = (page: Page) => page.getByRole('group', { name: 'Công suất B năm 1' })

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
  await button(page, 'Năm 1').focus()
  await press('ArrowRight')
  await press('ArrowRight')
  await expect(button(page, 'Năm 3')).toBeFocused()
  await press('Tab')
  await press('Tab')
  await press('Tab')
  await press('Enter')
  await expect(page).toHaveURL('/planner?year=3')
  await button(page, /Tạo B/).press('Enter')
  await press('ArrowLeft')
  await expect(button(page, 'Phương án A')).toBeFocused()
  await press('ArrowRight')
  await expect(button(page, 'Phương án B')).toBeFocused()
  await press('Tab')
  await expect(button(page, 'So sánh theo năm')).toBeFocused()
  await press('Tab')
  await press('Tab')
  await expect(page.getByRole('combobox', { name: 'Năm nguồn' })).toBeFocused()
  await press('Tab')
  await press('Tab')
  const slider = page.getByRole('slider')
  await expect(slider).toBeFocused()
  for (let i = 0; i < 4; i++) await press('ArrowRight')
  await expect(page.locator('.scenario-values')).toContainText('+2.875.705,21 USD')
  await expect(capacity(page)).toContainText('Mỏ còn 200.000 t')
  await press('Tab')
  await page.keyboard.type('600000')
  await press('Enter')
  await expect(capacity(page)).toBeFocused()
  await expect(capacity(page)).toContainText('chạm ngưỡng')
  await expect(capacity(page)).toContainText('Tuyển còn 200.000 t')
  await press('Shift+Tab')
  await expect(tonnes(page)).toBeFocused()
  await press('Shift+Tab')
  await press('ArrowRight')
  await expect(capacity(page)).toContainText('Mỏ vượt 100.000 t')
  await press('Meta+z')
  await expect(tonnes(page)).toHaveValue('600.000')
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
  await expect(page).toHaveURL('/planner?year=3')
  await press('Enter')
  const waste = page.getByRole('textbox', { name: /Đất đá bóc năm 1/ })
  await expect(waste).toBeFocused()
  await expectFocusVisible(page)
  await page.keyboard.type('3100000')
  await press('Enter')
  await expect(tonnes(page)).toHaveValue('0')
  await expect(capacity(page)).toContainText('chạm ngưỡng')
  await press('Control+z')
  await expect(tonnes(page)).toHaveValue('700.000')
  await expect(waste).toHaveValue('3.200.000')
  await expect(page).toHaveURL('/planner?year=1')
  await button(page, 'Sản lượng').press('ArrowRight')
  await expect(button(page, 'Dòng tiền')).toBeFocused()
  await press('Tab')
  await press('End')
  await expect(page).toHaveURL('/planner?year=5')
  await expect(page.locator('.cash-chart button').last()).toBeFocused()
  await press('ArrowRight')
  await expect(page).toHaveURL('/planner?year=1')
  await button(page, 'Cách tính').press('Enter')
  await press('Escape')
  await expect(button(page, 'Cách tính')).toBeFocused()
  const table = page.getByRole('table')
  const compact = page.viewportSize()!.width <= 760
  await table.getByRole('button', { name: 'Năm 1' }).press(compact ? 'ArrowDown' : 'ArrowRight')
  await expect(table.getByRole('button', { name: 'Năm 2' })).toBeFocused()
  await expect(page).toHaveURL('/planner?year=2')
  await expect(tonnes(page)).toHaveValue('700.000')
})

test('chạm cảnh báo tuyển, xoay khi nhập dở, trở về so sánh và hoàn tác', async ({
  page,
  hasTouch,
}) => {
  const activate = (target: Locator) => (hasTouch ? target.tap() : target.click())
  await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/planner?year=5')
  await activate(button(page, /Tạo B/))
  await activate(tonnes(page))
  await tonnes(page).fill('900000')
  await activate(capacity(page).getByRole('button', { name: /Tuyển vượt 100.000/ }))
  const ore = page.getByRole('textbox', { name: /Quặng khai thác năm 1/ })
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
  await expect(capacity(page)).toContainText('Tuyển chạm ngưỡng')
  await activate(button(page, 'Về so sánh A/B'))
  await expect(button(page, 'So sánh theo năm')).toBeFocused()
  await expectFocusVisible(page)
  await activate(button(page, 'Hoàn tác'))
  await expect(tonnes(page)).toHaveValue('900.000')
  await expect(ore).toHaveValue('2.100.000')
  await expect(button(page, 'So sánh theo năm')).toBeFocused()
})

test('ngăn thấp, nội dung dài, đi tới và lùi qua tiêu điểm', async ({ page }) => {
  await page.goto('/planner?year=3')
  await button(page, /Tạo B/).click()
  await tonnes(page).fill('700000')
  await tonnes(page).press('Enter')
  await button(page, 'Giả định').press('Enter')
  const dialog = page.getByRole('dialog')
  const close = button(page, 'Đóng')
  await dialog.getByRole('textbox', { name: /Công suất mỏ/ }).fill('1')
  await dialog.getByRole('textbox', { name: /Công suất tuyển/ }).fill('1')
  await dialog.getByRole('textbox', { name: /Giá đồng/ }).fill('999999999999999')
  for (const [width, height] of [
    [800, 360],
    [360, 300],
    [320, 400],
  ]) {
    await page.setViewportSize({ width, height })
    const last = dialog.getByRole('textbox', { name: /Chiết khấu thực/ })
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
  await expect(button(page, 'Giả định')).toBeFocused()
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(320)
  await button(page, 'So sánh theo năm').press('Enter')
  await button(page, /Bài tập/).press('Enter')
  await page.keyboard.press('Tab')
  await page.keyboard.press('ArrowRight')
  await page.keyboard.press('Tab')
  await expectFocusVisible(page)
  await page.keyboard.press('Enter')
  await expectFocusVisible(page)
  await expect(close).toBeInViewport({ ratio: 1 })
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  const { violations } = await new AxeBuilder({ page })
    .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
    .analyze()
  expect(violations.map(({ id }) => id)).toEqual([])
})
