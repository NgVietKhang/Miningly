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

test('bảng chỉ gồm 5 năm vận hành, chi phí đóng mỏ tách riêng ở năm 5', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/planner?year=5')
  const table = page.getByRole('table')
  const chart = page.getByRole('region', { name: 'Sản lượng khai thác' })
  await expect(table.getByRole('button')).toHaveText(['Năm 1', 'Năm 2', 'Năm 3', 'Năm 4', 'Năm 5'])
  await expect(chart.getByRole('button')).toHaveCount(5)
  await expect(chart.getByRole('button', { name: /Năm 0/ })).toHaveCount(0)
  const flows = (await table.getByRole('columnheader', { name: /Dòng tiền/ }).isVisible())
    ? table.locator('tbody td:last-child')
    : table.getByRole('row', { name: /Dòng tiền trước thuế/ }).getByRole('cell')
  await expect(flows).toHaveText(['24,56', '50,12', '44,00', '52,40', '8,40'])
  await activate(page.locator('summary'), hasTouch)
  await expect(page.locator('details dd')).toHaveText([
    '7,20 triệu USD',
    '12,00 triệu USD',
    '4,00 triệu USD',
  ])
  await expect(page.getByText('Chi phí đóng mỏ', { exact: true })).toBeVisible()

  const method = page.getByRole('button', { name: 'Cách tính' })
  await activate(method, hasTouch)
  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAccessibleName('Cách tính · Năm 5')
  await expect(dialog).toContainText('39.600.000 − 23.200.000 − 8.000.000 = 8.400.000 USD')
  await expect(dialog).toContainText('NPV trước thuế ≈ 17.812.255,75 USD')
  await page.keyboard.press('Escape')
  await expect(method).toBeFocused()
  const assumptions = page.getByRole('button', { name: 'Giả định' })
  await activate(assumptions, hasTouch)
  await expect(dialog.getByRole('textbox', { name: 'Vốn đầu tư năm 0 (USD)' })).toHaveValue(
    '120.000.000',
  )
  await expect(dialog.getByRole('textbox', { name: 'Đóng mỏ cuối năm 5 (USD)' })).toHaveValue(
    '8.000.000',
  )
  await expect(dialog.getByRole('textbox', { name: 'Chiết khấu thực (%/năm)' })).toHaveValue('10')
  await page.keyboard.press('Escape')
  await expect(assumptions).toBeFocused()
  await expect(page.locator('details')).toHaveAttribute('open')

  await activate(page.getByRole('button', { name: 'Năm tiếp theo' }), hasTouch)
  await expect(page).toHaveURL('/planner?year=1')
  await expect(page.locator('.cash-flow strong')).toHaveText('24,56 triệu USD')
  await expect(page.locator('.yield')).toContainText('7.020 t Cu')
  await activate(page.getByRole('button', { name: 'Năm trước' }), hasTouch)
  await expect(page).toHaveURL('/planner?year=5')
  await expect(page.locator('.cash-flow strong')).toHaveText('8,40 triệu USD')
})

test('chọn năm, vào Planner và quay lại qua logo', async ({ page, hasTouch }) => {
  await page.goto('/')
  await verifyWidth(page)
  await activate(page.getByText('Xem dữ liệu'), hasTouch)
  await activate(page.getByRole('button', { name: 'Năm 3' }), hasTouch)
  await expect(page.locator('.reading')).toHaveText(['2.000.000 tấn', '2.800.000 tấn', '0,60%'])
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
  const chart = page.getByRole('region', { name: 'Sản lượng khai thác' })
  const table = page.getByRole('table')
  const npv = page.getByRole('region', { name: 'NPV toàn dự án' })
  async function checkYear(year: number, cashFlow: string) {
    await expect(page).toHaveURL(`/planner?year=${year}`)
    await expect(page.getByRole('heading', { name: `Năm ${year}`, exact: true })).toBeVisible()
    await expect(chart.getByRole('button', { pressed: true })).toHaveAccessibleName(
      new RegExp(`^Năm ${year} `),
    )
    await expect(table.getByRole('button', { pressed: true })).toHaveText(`Năm ${year}`)
    await expect(page.locator('.cash-flow strong')).toHaveText(`${cashFlow} triệu USD`)
    await expect(npv.locator('strong')).toHaveText('17,81 triệu USD')
    await expect(npv.locator('p')).toHaveText('Trước thuế Chiết khấu 10%/năm')
  }
  await checkYear(3, '44,00')
  await expect(page.locator('.yield')).toContainText('10.800 t Cu')
  await expect(page.locator('.amount strong')).toHaveText([
    '86,40 triệu USD',
    '42,40 triệu USD',
    '0,00 triệu USD',
  ])
  await activate(
    chart.getByRole('button', { name: /Năm 4 Tổng khai thác 4,4 triệu tấn/ }),
    hasTouch,
  )
  await checkYear(4, '52,40')
  await expect(page.locator('.amount strong')).toHaveText([
    '93,60 triệu USD',
    '41,20 triệu USD',
    '0,00 triệu USD',
  ])
  await activate(table.getByRole('button', { name: 'Năm 5' }), hasTouch)
  await checkYear(5, '8,40')
  await expect(page.locator('.yield')).toContainText('4.950 t Cu')
  await expect(page.locator('.amount strong')).toHaveText([
    '39,60 triệu USD',
    '23,20 triệu USD',
    '8,00 triệu USD',
  ])
  await page.reload()
  await expect(page.getByRole('heading', { name: 'Năm 5', exact: true })).toBeVisible()
  await expect(page.locator('.cash-flow strong')).toHaveText('8,40 triệu USD')
  await activate(page.getByRole('link', { name: 'Miningly · Trang chủ' }), hasTouch)
  const years = page.getByRole('group', { name: 'Chọn năm khai thác' })
  await expect(years.getByRole('button', { pressed: true })).toHaveText('Năm 5')
})

test('đối chiếu sản lượng, doanh thu và chi phí theo năm đang chọn', async ({ page, hasTouch }) => {
  await page.goto('/planner?year=1')
  const year = page.getByRole('region', { name: 'Chi tiết năm' })
  const output = page.getByRole('region', { name: /Đồng thu hồi/ })
  await expect(output).toContainText('2,67 t/t')
  await expect(output).toContainText('7.800 t Cu')
  await expect(year.locator('.amount strong')).toHaveText([
    '56,16 triệu USD',
    '31,60 triệu USD',
    '0,00 triệu USD',
  ])
  const costs = year.locator('summary')
  const breakdown = year.locator('details dd')
  await expect(breakdown.first()).toBeHidden()
  if (hasTouch) await costs.tap()
  else await costs.press('Enter')
  await expect(breakdown.first()).toBeVisible()
  await expect(breakdown).toHaveText(['13,20 triệu USD', '14,40 triệu USD', '4,00 triệu USD'])

  const method = page.getByRole('button', { name: 'Cách tính' })
  await activate(method, hasTouch)
  const dialog = page.getByRole('dialog')
  await expect(dialog).toHaveAccessibleName('Cách tính · Năm 1')
  await expect(dialog).toContainText('3.200.000 ÷ 1.200.000 ≈ 2,67 t/t')
  await expect(dialog).toContainText('1.200.000 × 0,65% = 7.800 t Cu')
  await expect(dialog).toContainText('7.020 × 8.000 = 56.160.000 USD')
  await expect(dialog).toContainText('4.400.000 × 3 = 13.200.000 USD')
  await expect(dialog).toContainText('1.200.000 × 12 = 14.400.000 USD')
  await expect(dialog).toContainText('56.160.000 − 31.600.000 = 24.560.000 USD')
  const total = dialog.getByText('13.200.000 + 14.400.000 + 4.000.000 = 31.600.000 USD')
  await page.keyboard.press('End')
  await expect(total).toBeInViewport()
  const close = dialog.getByRole('button', { name: 'Đóng' })
  await expect(close).toBeInViewport()
  await activate(close, hasTouch)

  await activate(page.getByRole('button', { name: /Năm 2 Tổng khai thác 5,0 triệu tấn/ }), hasTouch)
  await expect(output).toContainText('1,78 t/t')
  await expect(year.locator('.cash-flow strong')).toHaveText('50,12 triệu USD')
  await expect(year.locator('.amount strong')).toHaveText([
    '90,72 triệu USD',
    '40,60 triệu USD',
    '0,00 triệu USD',
  ])
  await expect(breakdown).toHaveText(['15,00 triệu USD', '21,60 triệu USD', '4,00 triệu USD'])
  if (hasTouch) await costs.tap()
  else await costs.press('Space')
  await expect(breakdown.first()).toBeHidden()
  await activate(method, hasTouch)
  await expect(dialog).toHaveAccessibleName('Cách tính · Năm 2')
  await expect(dialog.getByText('Tổng lượng khai thác')).toBeInViewport()
  await expect(dialog).toContainText('11.340 × 8.000 = 90.720.000 USD')
  await expect(dialog).toContainText('15.000.000 + 21.600.000 + 4.000.000 = 40.600.000 USD')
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
  // Both pages have a “Cách tính” button. The URL can change before Planner renders.
  await expect(page.getByRole('heading', { name: 'Năm 4', exact: true })).toBeVisible()
  await page.getByRole('button', { name: 'Cách tính' }).press('Enter')
  const dialog = page.getByRole('dialog')
  await expect(dialog).toContainText('2.000.000 × 0,65% × 90% = 11.700 t Cu')
  await page.keyboard.press('Escape')
  await expect(page.getByRole('button', { name: 'Cách tính' })).toBeFocused()
  await page.getByRole('button', { name: 'Giả định' }).click()
  await expect(dialog.getByRole('textbox')).toHaveCount(10)
  await expect(dialog.getByRole('textbox', { name: 'Công suất mỏ (t/năm)' })).toHaveValue(
    '5.000.000',
  )
  await expect(dialog.getByRole('textbox', { name: 'Giá đồng (USD/t Cu)' })).toHaveValue('8.000')
  await dialog.getByRole('button', { name: 'Đóng' }).click()
  const chartYear = page.getByRole('button', { name: /Năm 3 Tổng khai thác/ })
  await chartYear.press('Enter')
  await expect(chartYear).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('table').getByRole('button', { pressed: true })).toHaveText('Năm 3')
  await page.goto('/planner?year=7')
  await expect(page.getByRole('heading', { name: 'Năm 1', exact: true })).toBeVisible()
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
  const sizes = widths[info.project.name]
  await page.goto('/')
  await expect(page.getByRole('heading', { level: 1 })).toBeVisible()
  const labels = await page.locator('.map-label').all()
  expect(labels).toHaveLength(3)
  for (const width of sizes) {
    await page.setViewportSize({ width, height: 900 })
    await verifyWidth(page)
    for (const label of labels) {
      const rect = (await label.boundingBox())!
      expect(rect.x).toBeGreaterThan(0)
      expect(rect.x + rect.width).toBeLessThan(width)
    }
  }

  await page.goto('/planner?year=5')
  await page.locator('summary').click()
  for (const width of sizes) {
    await page.setViewportSize({ width, height: 900 })
    await expect(page.getByRole('table')).toBeVisible()
    await verifyWidth(page)
  }

  await page.getByRole('button', { name: 'Cách tính' }).click()
  const dialog = page.getByRole('dialog')
  await expect(dialog).toBeVisible()
  for (const width of sizes) {
    await page.setViewportSize({ width, height: 900 })
    expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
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
