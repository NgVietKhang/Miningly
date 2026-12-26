import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { checkAccessibility } from './accessibility'

test.use({ locale: 'vi-VN' })
const key = 'miningly.project'
const raw = readFileSync('tests/fixtures/day15-v1.json', 'utf8')
const saved = (page: Page) => page.evaluate((k) => localStorage.getItem(k), key)
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
const textbox = (page: Page, name: RegExp) => page.getByRole('textbox', { name })
const open = (page: Page) => button(page, 'Find best transfer')
const dialog = (page: Page) => page.getByRole('dialog', { name: 'Find best transfer' })
const detail = (page: Page) => dialog(page).getByRole('region', { name: 'Pair details' })
const pair = (page: Page, name: RegExp) => dialog(page).getByRole('button', { name })
async function close(page: Page) {
  await page.keyboard.press('Escape')
  await expect(open(page)).toBeFocused()
}
async function assumption(page: Page, name: RegExp, value: string) {
  await button(page, 'Assumptions').click()
  await textbox(page, name).fill(value)
  await page.keyboard.press('Escape')
}
async function checkWidth(page: Page) {
  expect(
    await dialog(page).evaluate((d) =>
      [d, ...d.querySelectorAll('button,table,p,td,th')]
        .filter((el) => el.scrollWidth > el.clientWidth + 1)
        .map((el) => el.textContent),
    ),
  ).toEqual([])
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
}

test('rank A and all directed pairs, inspect limits and loss without edits', async ({
  page,
  isMobile,
  hasTouch,
}) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/planner?year=3')
  await open(page).press('Enter')
  const d = dialog(page)
  await expect(d).toContainText('Best single transfer under annual capacity limits.')
  for (const text of [
    'Baseline A 17,812,255.75 USD',
    'Y4 → Y1 · 600,000 t',
    '22,125,813.56 USD',
    '+4,313,557.82 USD',
    'Y5 → Y1',
    '22,065,638.83 USD',
    '+4,253,383.09 USD',
    '60,174.73 USD',
    '31.80 vs 24.60 USD/t',
    'one extra year',
    '8 within limits · 12 blocked',
    'Reject 700,000 t',
    '100,000 t over',
    '100,000 t left',
    '22,844,739.87 USD',
  ])
    await expect(d).toContainText(text)
  for (const text of [
    '3 years earlier',
    '0.65% Cu',
    '31.80 USD/t',
    '19,080,000.00 USD',
    'Mine at capacity',
    'Plant 200,000 t left',
    'ΔNPV = 600,000',
    '+4,313,557.82 USD',
  ])
    await expect(detail(page)).toContainText(text)
  await expect(pair(page, /Y\d → Y\d/)).toHaveCount(20)
  await checkWidth(page)
  await checkAccessibility(page)
  if (!isMobile) {
    const matrix = d.getByRole('table', { name: /source years/ })
    await expect(matrix.getByRole('rowheader')).toHaveCount(5)
    await expect(matrix.getByRole('cell')).toHaveCount(25)
    await expect(matrix.getByText('Same year')).toHaveCount(5)
    await pair(page, /Y1 → Y2/).press('ArrowRight')
    await expect(pair(page, /Y1 → Y3/)).toBeFocused()
    await expect(detail(page)).toContainText('Plant at capacity')
    await pair(page, /Y4 → Y1/).press('ArrowDown')
    await expect(pair(page, /Y5 → Y1/)).toBeFocused()
    await expect(detail(page)).toContainText('+4,253,383.09 USD')
    await d.getByRole('button', { name: 'Ranked list' }).press('Enter')
    await expect(matrix).toBeHidden()
  }
  await expect(d.getByText('#5 Keep A')).toBeVisible()
  const second = pair(page, /Y5 → Y1/)
  if (hasTouch) await second.tap()
  else await second.press('Space')
  for (const text of ['0.55% Cu', '4 years earlier', '24.60 USD/t', '+4,253,383.09 USD'])
    await expect(detail(page)).toContainText(text)
  await second.press('ArrowDown')
  await expect(pair(page, /Y3 → Y1/)).toBeFocused()
  await pair(page, /Y1 → Y5 · No gain/).press('Enter')
  await expect(detail(page)).toContainText('Waiting reduces')
  await expect(pair(page, /Apply to B/)).toHaveCount(0)
  await pair(page, /Y1 → Y2 · No room/).press('Enter')
  await expect(pair(page, /Apply to B/)).toHaveCount(0)
  await expect(detail(page)).toContainText('Mine at capacity')
  await checkWidth(page)
  await checkAccessibility(page)
  await close(page)
  await expect(page).toHaveURL('/planner?year=3')
  expect(await saved(page)).toBeNull()
  await expect(button(page, 'Undo')).toBeDisabled()
})

test('v1 and manual B stay intact including Undo, even with Ctrl+Z in the dialog', async ({
  page,
}) => {
  await page.goto('/')
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, raw])
  await page.goto('/planner?year=3')
  await open(page).click()
  await expect(dialog(page)).toContainText('Scenario B is excluded')
  await close(page)
  expect(await saved(page)).toBe(raw)
  const ore = textbox(page, /Ore mined Year 3/)
  await ore.fill('1999000')
  await ore.press('Enter')
  const before = await saved(page)
  await open(page).click()
  await expect(dialog(page)).toContainText('+4,313,557.82 USD')
  await pair(page, /Y2 → Y1/).click()
  await page.keyboard.press('Control+z')
  await close(page)
  await expect(page).toHaveURL('/planner?year=3')
  expect(await saved(page)).toBe(before)
  await expect(ore).toHaveValue('1,999,000')
  await button(page, 'Undo').click()
  await expect(ore).toHaveValue('2,000,000')
  expect(JSON.parse((await saved(page))!)).toEqual(JSON.parse(raw))
})

test('sample B may exceed capacity, search always uses A and the current shared rate', async ({
  page,
}) => {
  const accesses: string[] = []
  page.on('console', (m) => {
    if (m.text() === 'storage access') accesses.push(m.text())
  })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        console.warn('storage access')
        throw new Error('no storage')
      },
    })
  })
  for (const amount of ['400000', '700000']) {
    const url = '/planner?demo=timing&tonnes=' + amount + '&year=4'
    await page.goto(url)
    await open(page).click()
    await expect(dialog(page)).toContainText('60,174.73 USD')
    await close(page)
    await expect(page).toHaveURL(url)
    await expect(textbox(page, /Tonnes to transfer/)).toHaveValue(amount[0] + '00,000')
  }
  await assumption(page, /Real discount rate/, '5')
  await open(page).click()
  await expect(detail(page)).toContainText('Y5 → Y1 · 600,000 t')
  await expect(dialog(page)).toContainText('39,043,174.10 USD')
  await expect(dialog(page)).toContainText('+2,492,296.64 USD')
  await expect(dialog(page)).toContainText('+2,474,265.35 USD')
  await close(page)
  await assumption(page, /Real discount rate/, '0')
  await open(page).click()
  await expect(dialog(page)).toContainText('Keep A · 0 t')
  await expect(dialog(page)).toContainText('59,480,000.00 USD')
  await expect(pair(page, /· Tied/)).toHaveCount(8)
  await expect(pair(page, /Apply to B/)).toHaveCount(0)
  await close(page)
  expect(accesses).toEqual([])
})

test('invalid drafts including hidden edits block ranking and link to the exact field', async ({
  page,
}) => {
  await page.goto('/planner?demo=timing&tonnes=400000&year=2')
  await textbox(page, /Tonnes to transfer/).fill('1.5')
  await button(page, 'Scenario A').click()
  await textbox(page, /Copper grade Year 2/).fill('101')
  await assumption(page, /Real discount rate/, '5.')
  await open(page).click()
  await expect(dialog(page)).not.toContainText('NPV')
  await expect(dialog(page).getByRole('button')).toHaveCount(4)
  await checkAccessibility(page)
  await pair(page, /Real discount rate/).click()
  await expect(textbox(page, /Real discount rate/)).toBeFocused()
  await textbox(page, /Real discount rate/).fill('10')
  await page.keyboard.press('Escape')
  await open(page).click()
  await pair(page, /B · Tonnes to transfer/).click()
  await expect(textbox(page, /Tonnes to transfer/)).toBeFocused()
  await textbox(page, /Tonnes to transfer/).fill('0')
  await open(page).click()
  await pair(page, /A · Year 2 · Copper grade/).click()
  await expect(textbox(page, /Copper grade Year 2/)).toBeFocused()
  await textbox(page, /Copper grade Year 2/).fill('0.70')
  await button(page, 'Scenario B').click()
  await textbox(page, /Tonnes to transfer/).fill('1.5')
  await textbox(page, /Ore mined Year 2/).fill('')
  await button(page, 'Scenario A').click()
  await open(page).click()
  await expect(dialog(page)).toContainText('Check the transfer amount after correcting schedule B')
  await pair(page, /B · Year 2 · Ore mined/).click()
  await expect(textbox(page, /Ore mined Year 2/)).toBeFocused()
})

test('all baseline violations navigate from B to the matching year and input in A', async ({
  page,
}) => {
  await page.goto('/planner?demo=timing&year=5')
  await assumption(page, /Mine capacity/, '4800000')
  await assumption(page, /Plant capacity/, '1700000')
  await open(page).click()
  await expect(pair(page, /exceeded by/)).toHaveCount(4)
  await expect(pair(page, /Apply to B/)).toHaveCount(0)
  await expect(dialog(page)).not.toContainText('ΔNPV')
  await pair(page, /Year 2 · Mine capacity exceeded by 200,000 t/).click()
  await expect(textbox(page, /Waste stripped Year 2/)).toBeFocused()
  await expect(button(page, 'Scenario A')).toHaveAttribute('aria-pressed', 'true')
  await open(page).click()
  await pair(page, /Year 4 · Plant capacity exceeded by 300,000 t/).click()
  await expect(textbox(page, /Ore mined Year 4/)).toBeFocused()
})

test('full targets, fractional room, no gain, negative margins and unsafe valuation', async ({
  page,
}) => {
  const fixture = JSON.parse(raw)
  const start = async (ore: number[], grade: number, capacity: number, capital = 120) => {
    const data = {
      version: 1,
      active: 'A',
      imported: { A: true, B: false },
      assumptions: {
        ...fixture.assumptions,
        mining_capacity_t_per_year: capacity,
        plant_capacity_t_per_year: 6,
        initial_capex_usd: capital,
      },
      a: ore.map((ore_t, i) => ({ year: i + 1, ore_t, waste_t: 2, cu_grade_pct: grade })),
    }
    await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, JSON.stringify(data)])
    await page.goto('/planner?year=1')
    await open(page).click()
  }
  await page.goto('/')
  await start([6, 6, 6, 6, 6], 1, 8)
  await expect(dialog(page)).toContainText('A is the only option')
  await expect(pair(page, /Apply to B/)).toHaveCount(0)
  await expect(pair(page, /No room/)).toHaveCount(20)
  await expect(detail(page)).toContainText('Mine + Plant')
  await close(page)
  await start([4, 0, 0, 0, 0], 1, 8)
  await expect(dialog(page)).toContainText('No transfer improves on A')
  await expect(pair(page, /No gain/)).toHaveCount(4)
  await close(page)
  await start([4, 0, 0, 0, 0], 0, 8)
  await expect(detail(page)).toContainText('Y1 → Y5 · 4 t')
  await expect(detail(page)).toContainText('-15.00 USD/t')
  await expect(detail(page)).toContainText('Deferring the loss')
  await close(page)
  await start([2, 0, 0, 0, 5], 1, 7.75)
  await pair(page, /Y5 → Y1/).click()
  await expect(detail(page)).toContainText('Y5 → Y1 · 3 t')
  await expect(detail(page)).toContainText('Mine 0.75 t left (less than one tonne)')
  await expect(detail(page)).not.toContainText('at capacity')
  await close(page)
  await start([2, 0, 0, 0, 5], 1, 8, Number.MAX_SAFE_INTEGER)
  await expect(dialog(page)).toContainText('Unsafe baseline valuation')
  await expect(dialog(page)).not.toContainText('ΔNPV')
})
