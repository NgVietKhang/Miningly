import { checkAccessibility } from './accessibility'
import { expect, test, type Locator, type Page } from '@playwright/test'

const input = (page: Page, name: RegExp) => page.getByRole('textbox', { name })
const chart = (page: Page) => page.getByRole('region', { name: 'Mine production' })
const alerts = (page: Page) => page.locator('main .capacity-notice button')
const year = (page: Page, n: number) =>
  chart(page).getByRole('button', { name: new RegExp(`^Year ${n} Total`) })
const assumptions = (page: Page) => page.getByRole('button', { name: /Assumptions/ })
const reset = (page: Page) => page.getByRole('button', { name: 'Restore sample A' })

async function activate(button: Locator, touch?: boolean) {
  if (touch) await button.tap()
  else await button.press('Enter')
}

async function checkFocus(page: Page, field: Locator, n: number) {
  await expect(page).toHaveURL('/planner?year=' + n)
  await expect(field).toBeFocused()
  await expect(field).toBeInViewport()
  await expect(year(page, n)).toHaveAttribute('aria-pressed', 'true')
  await expect(page.getByRole('table').getByRole('button', { pressed: true })).toHaveText(
    'Year ' + n,
  )
  await expect(page.locator('.year-summary h2')).toHaveText('Year ' + n)
}

test.beforeEach(async ({ page }) => {
  await page.goto('/planner?year=1')
  await expect(reset(page)).toBeDisabled()
  await expect(alerts(page)).toHaveCount(0)
})

test('đọc phần còn trống và chạm ngưỡng từ A', async ({ page, hasTouch }) => {
  const rows = chart(page).locator('.capacity-line')
  await expect(rows.nth(0)).toContainText(/4,400,000 \/ 5,000,000 t.*88%.*Remaining 600,000 t/)
  await expect(rows.nth(1)).toContainText(/1,200,000 \/ 2,000,000 t.*60%.*Remaining 800,000 t/)
  for (const n of [2, 3, 4]) {
    await activate(year(page, n), hasTouch)
    const full = n === 2 ? rows.first() : rows.last()
    await expect(full).toContainText(
      n === 2 ? '5,000,000 / 5,000,000 t' : '2,000,000 / 2,000,000 t',
    )
    await expect(full).toContainText(/100%.*At capacity/)
    await expect(chart(page).locator('.at-limit')).toHaveCount(1)
    await expect(alerts(page)).toHaveCount(0)
  }
})

for (const [oreT, wasteT, expected, cash] of [
  ['1900000', '3200000', ['Year 1 · Mine capacity exceeded by 100,000 t'], '46.82'],
  ['2100000', '2400000', ['Year 1 · Plant capacity exceeded by 100,000 t'], '55.58'],
  [
    '2100000',
    '3200000',
    [
      'Year 1 · Mine capacity exceeded by 300,000 t',
      'Year 1 · Plant capacity exceeded by 100,000 t',
    ],
    '53.18',
  ],
] as const) {
  test(`năm 1 · ${oreT} t quặng và ${wasteT} t đất đá`, async ({ page, hasTouch }) => {
    const ore = input(page, /Ore mined Year 1/)
    const waste = input(page, /Waste stripped Year 1/)
    await waste.fill(wasteT)
    await ore.fill(oreT)
    await expect(alerts(page)).toHaveText([...expected])
    await expect(page.locator('.cash-flow strong')).toHaveText(cash + ' million USD')
    await expect(page.locator('.year-summary')).toContainText('for reference only')
    const header = page.getByRole('table').getByRole('button', { name: 'Year 1' })
    for (const marker of [year(page, 1), header]) {
      await expect(marker).toHaveAccessibleDescription(expected.join('. '))
      await expect(marker.locator('svg')).toBeVisible()
    }
    await expect(chart(page).locator('.capacity-line button')).toHaveCount(expected.length)
    if (expected.length === 2) {
      await expect(chart(page)).toContainText('106%')
      await expect(chart(page)).toContainText('105%')
      await ore.fill('2,')
      await expect(ore).toHaveAttribute('aria-invalid', 'true')
      await expect(alerts(page)).toHaveText([...expected])
      await expect(page.locator('.output')).toContainText('5,300,000 t')
    }
    await activate(year(page, 5), hasTouch)
    await expect(page.locator('.year-summary .limit-note')).toHaveCount(0)
    await expect(page.locator('.project-summary')).toContainText('NPV for reference only')
    if (wasteT === '3200000') {
      await activate(alerts(page).first(), hasTouch)
      await checkFocus(page, waste, 1)
      await expect(waste).toHaveAccessibleDescription(/Mine capacity exceeded by/)
      await waste.fill(oreT === '1900000' ? '3100000' : '2900000')
      await expect(chart(page).locator('.capacity-line').first()).toContainText('At capacity')
    }
    if (oreT === '2100000') {
      await expect(alerts(page)).toHaveText(['Year 1 · Plant capacity exceeded by 100,000 t'])
      await activate(alerts(page).first(), hasTouch)
      await checkFocus(page, ore, 1)
      await expect(ore).toHaveAccessibleDescription(/Plant capacity exceeded by 100,000 t/)
      if (expected.length === 2) await expect(ore).toHaveValue('2,')
      await ore.fill('2000000')
    }
    await expect(alerts(page)).toHaveCount(0)
    await expect(page.locator('main .limit-note, main .capacity-notice')).toHaveCount(0)
    await expect(header.locator('svg')).toHaveCount(0)
    await expect(year(page, 1).locator('svg')).toHaveCount(0)
    await activate(reset(page), hasTouch)
    await expect(ore).toHaveValue('1,200,000')
    await expect(waste).toHaveValue('3,200,000')
  })
}

test('giảm hai giới hạn · 4 vi phạm, từ ngăn và biểu đồ đến đúng ô', async ({
  page,
  hasTouch,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 760 })
  await activate(assumptions(page), hasTouch)
  const dialog = page.getByRole('dialog')
  const mine = input(page, /Mine capacity/)
  await mine.fill('4800000')
  await input(page, /Plant capacity/).fill('1700000')
  const expected = [
    'Year 2 · Mine capacity exceeded by 200,000 t',
    'Year 2 · Plant capacity exceeded by 100,000 t',
    'Year 3 · Plant capacity exceeded by 300,000 t',
    'Year 4 · Plant capacity exceeded by 300,000 t',
  ]
  const actions = dialog.locator('.capacity-notice button')
  await expect(actions).toHaveText(expected)
  await mine.fill('0')
  await expect(mine).toHaveAttribute('aria-invalid', 'true')
  await expect(actions).toHaveText(expected)
  await expect(dialog.locator('.draft-results')).toContainText('17.81 million USD')
  expect(await dialog.evaluate((el) => el.scrollWidth - el.clientWidth)).toBe(0)
  await activate(actions.first(), hasTouch)
  await expect(dialog).toBeHidden()
  await checkFocus(page, input(page, /Waste stripped Year 2/), 2)
  await expect(alerts(page)).toHaveText(expected)
  await expect(page.locator('.project-summary strong')).toHaveText('17.81 million USD')
  await expect(chart(page)).toContainText('5,000,000 / 4,800,000 t')
  await expect(chart(page)).toContainText('1,800,000 / 1,700,000 t')
  await expect(chart(page).locator('.bar-total svg')).toHaveCount(3)
  await expect(page.getByRole('table').locator('button svg')).toHaveCount(3)
  await expect(chart(page).locator('.limit.mining')).toHaveAttribute('style', /bottom: 96%/)
  await expect(chart(page).locator('.limit.plant')).toHaveAttribute('style', /bottom: 34%/)
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(
    page.viewportSize()!.width,
  )
  await checkAccessibility(page)
  await activate(year(page, 3), hasTouch)
  await activate(chart(page).getByRole('button', { name: /Over by 300,000 t/ }), hasTouch)
  const ore = input(page, /Ore mined Year 3/)
  await checkFocus(page, ore, 3)
  await ore.fill('1700000')
  await expect(alerts(page)).toHaveText([expected[0], expected[1], expected[3]])
  await activate(assumptions(page), hasTouch)
  await activate(actions.last(), hasTouch)
  await checkFocus(page, input(page, /Ore mined Year 4/), 4)
  await activate(reset(page), hasTouch)
  await expect(page).toHaveURL('/planner?year=4')
  await expect(alerts(page)).toHaveCount(0)
  await expect(page.locator('.project-summary strong')).toHaveText('17.81 million USD')
  await activate(assumptions(page), hasTouch)
  await expect(mine).toHaveValue('5,000,000')
  await expect(input(page, /Plant capacity/)).toHaveValue('2,000,000')
  await page.keyboard.press('Escape')
  await expect(assumptions(page)).toBeFocused()
})

test('cột trống, ngưỡng trùng nhau và ngưỡng tuyển cao hơn mỏ', async ({ page }) => {
  await input(page, /Ore mined Year 1/).fill('0')
  await input(page, /Waste stripped Year 1/).fill('0')
  await assumptions(page).click()
  await input(page, /Plant capacity/).fill('5000000')
  await page.keyboard.press('Escape')
  await expect(chart(page)).toContainText('Both limits coincide at 5,000,000 t/year')
  await expect(chart(page).getByText('Remaining 5,000,000 t')).toHaveCount(2)
  await expect(year(page, 1).locator('.ore, .waste')).toHaveCount(2)
  await expect(year(page, 1).locator('.ore')).toHaveCSS('height', '0px')
  await expect(year(page, 1).locator('.waste')).toHaveCSS('height', '0px')
  await expect(year(page, 1).locator('.bar-total')).toHaveText('0.0')
  await expect(alerts(page)).toHaveCount(0)
  await assumptions(page).click()
  await input(page, /Plant capacity/).fill('8000000')
  await page.keyboard.press('Escape')
  await expect(chart(page).locator('.shared-limit')).toHaveCount(0)
  await expect(chart(page).locator('.limit.plant')).toHaveAttribute('style', /bottom: 100%/)
  await expect(chart(page).locator('.limit.mining')).toHaveAttribute('style', /bottom: 62.5%/)
})

test('tỷ lệ sát ngưỡng và nhãn số lớn', async ({ page }, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 760 })
  const ore = input(page, /Ore mined Year 1/)
  const plant = chart(page).locator('.capacity-line').last()
  await ore.fill('1')
  await expect(plant).toContainText('<0.1%')
  await expect(year(page, 1)).toHaveAccessibleName(
    /including 1 tonne of ore and 3,200,000 tonnes of waste/,
  )
  await ore.fill('1999999')
  await expect(plant).toContainText('<100%')
  await expect(plant).toContainText('Remaining 1 t')
  await ore.fill('2000001')
  await expect(plant).toContainText('>100%')
  await expect(plant).toContainText('Over by 1 t')
  await ore.fill(String(Number.MAX_SAFE_INTEGER))
  await expect(plant).toContainText('9,007,199,254,740,991 / 2,000,000 t')
  const column = year(page, 1)
  const box = (await column.boundingBox())!
  const label = (await column.locator('.bar-total').boundingBox())!
  expect(label.x).toBeGreaterThanOrEqual(box.x)
  expect(label.x + label.width).toBeLessThanOrEqual(box.x + box.width)
})

test('a fractional capacity excess stays visible in warnings and calculations', async ({
  page,
}) => {
  await assumptions(page).click()
  await input(page, /Plant capacity/).fill('1199999.999999999')
  await page.keyboard.press('Escape')
  const plant = chart(page).locator('.capacity-line').last()
  await expect(plant).toContainText('1,200,000 / 1,199,999.999999999 t')
  await expect(plant).toContainText('Over by <0.00000001 t')
  await expect(alerts(page).first()).toHaveAccessibleName(
    'Year 1 · Plant capacity exceeded by <0.00000001 t. Edit ore mined in Year 1',
  )
  await page.getByRole('button', { name: 'Calculations' }).click()
  await expect(page.getByRole('dialog')).toContainText('Over by <0.00000001 t')
})
