import { expect, test, type Locator, type Page } from '@playwright/test'
import { AxeBuilder } from '@axe-core/playwright'

async function verifyWidth(page: Page) {
  await page.evaluate(() => document.fonts.ready)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(
    page.viewportSize()!.width,
  )
}

async function activate(element: Locator, touch?: boolean) {
  if (touch) await element.tap()
  else await element.click()
}

test('chọn năm, vào Planner và quay lại qua logo', async ({ page, hasTouch }) => {
  await page.goto('/')
  await verifyWidth(page)
  await activate(page.getByText('Xem dữ liệu'), hasTouch)
  await activate(page.getByRole('button', { name: 'Năm 3' }), hasTouch)
  await expect(page.locator('.reading')).toHaveText(['2.000.000 tấn', '2.800.000 tấn', '0,60 %'])
  await expect(page.getByRole('link', { name: 'Mở Planner' })).toHaveAttribute(
    'href',
    '/planner?year=3',
  )
  await expect(page.getByRole('link', { name: 'Xem kế hoạch 5 năm' })).toHaveAttribute(
    'href',
    '/planner?year=3',
  )
  await activate(page.getByRole('link', { name: 'Mở mỏ mẫu' }), hasTouch)
  await expect(page).toHaveURL('/planner?year=3')
  await verifyWidth(page)
  await expect(page.getByRole('heading', { name: 'Năm 3' })).toBeVisible()
  await expect(page.locator('.yield')).toContainText('10.800 t Cu')
  await expect(page.getByRole('table').getByRole('button', { pressed: true })).toHaveText('Năm 3')
  await activate(page.getByRole('button', { name: /Năm 2 Tổng khai thác 5,0 triệu tấn/ }), hasTouch)
  await expect(page.getByRole('table').getByRole('button', { pressed: true })).toHaveText('Năm 2')
  await activate(page.getByRole('table').getByRole('button', { name: 'Năm 5' }), hasTouch)
  await expect(page.locator('.yield')).toContainText('4.950 t Cu')
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Năm 5' })).toBeVisible()
  await activate(page.getByRole('button', { name: 'Năm tiếp theo' }), hasTouch)
  await expect(page.locator('.yield')).toContainText('7.020 t Cu')
  await activate(page.getByRole('button', { name: 'Năm trước' }), hasTouch)
  await activate(page.getByRole('link', { name: 'Miningly · Trang chủ' }), hasTouch)
  await expect(page.getByRole('button', { pressed: true })).toHaveText('Năm 5')
})

test('mở giải thích, kiểm tra giả định và điều hướng bằng bàn phím', async ({ page }) => {
  await page.goto('/')
  const year = page.getByRole('button', { name: 'Năm 4' })
  await year.focus()
  await page.keyboard.press('Enter')
  await expect(year).toHaveAttribute('aria-pressed', 'true')
  await page.keyboard.press('Tab')
  await expect(page.getByRole('button', { name: 'Năm 5' })).toBeFocused()
  await page.keyboard.press('Tab')
  await page.keyboard.press('Enter')
  await expect(page).toHaveURL('/planner?year=4')
  await page.getByRole('button', { name: 'Cách tính' }).press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('2.000.000 × 0,65% × 90% = 11.700 t Cu')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Cách tính' })).toBeFocused()
  await page.getByRole('button', { name: 'Giả định' }).click()
  await expect(dialog.getByRole('definition')).toHaveCount(10)
  await expect(dialog).toContainText('5.000.000 t/năm')
  await expect(dialog).toContainText('8.000 USD/t Cu')
  await dialog.getByRole('button', { name: 'Đóng' }).click()
  await page.goto('/planner?year=7')
  await expect(page.getByRole('heading', { name: 'Năm 1' })).toBeVisible()
})

test('xem các điểm trên hình mỏ và cách tính', async ({ page, hasTouch }) => {
  await page.goto('/')
  for (const name of ['Tầng khai thác', 'Đường vận tải', 'Đáy moong']) {
    const label = page.getByText(name, { exact: true }).first()
    await activate(label, hasTouch)
    const dialog = page.getByRole('dialog', { name })
    await expect(dialog).toBeVisible()
    await activate(dialog.getByRole('button', { name: 'Đóng' }), hasTouch)
  }
  const menu = page.getByRole('button', { name: 'Mở menu' })
  if (await menu.isVisible()) await activate(menu, hasTouch)
  await activate(page.getByRole('button', { name: 'Cách tính' }), hasTouch)
  await expect(page.getByRole('dialog')).toContainText('7.020 t Cu')
})

test('không cắt chú thích hoặc tràn ngang', async ({ page }, info) => {
  const widths: Record<string, number[]> = {
    mobile: [320, 360, 390, 430],
    tablet: [600, 760, 768, 820, 1024],
    desktop: [1100, 1280, 1440, 1920],
  }
  for (const width of widths[info.project.name]) {
    await page.setViewportSize({ width, height: 900 })
    await page.goto('/')
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    await verifyWidth(page)
    const labels = await page.locator('.map-label').all()
    expect(labels).toHaveLength(3)
    for (const label of labels) {
      const rect = (await label.boundingBox())!
      expect(rect.x).toBeGreaterThan(0)
      expect(rect.x + rect.width).toBeLessThan(width)
    }
    await page.goto('/planner')
    await expect(page.getByRole('table')).toBeVisible()
    await verifyWidth(page)
  }
})

test('khả năng tiếp cận trên hai trang', async ({ page }) => {
  for (const path of ['/', '/planner']) {
    await page.goto(path)
    await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
    // Scan the settled UI. The decorative survey pins pulse indefinitely.
    await page.evaluate(async () => {
      await document.fonts.ready
      await Promise.all(
        document
          .getAnimations()
          .filter((anim) => anim.effect?.getTiming().iterations !== Infinity)
          .map((anim) => anim.finished),
      )
    })
    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa'])
      .analyze()
    expect(violations.map(({ id, nodes }) => [id, nodes.map((n) => n.target)])).toEqual([])
  }
})
