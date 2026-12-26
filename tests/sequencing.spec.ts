import { readFileSync } from 'node:fs'
import { expect, test, type Locator } from '@playwright/test'
import { checkAccessibility } from './accessibility'

test.use({ locale: 'vi-VN' })

test('Home → lab keeps focus, access at the start of Year 2 and the original DAY 15 save', async ({
  page,
  hasTouch,
}) => {
  const raw = readFileSync('tests/fixtures/day15-v1.json', 'utf8')
  const activate = (button: Locator) => (hasTouch ? button.tap() : button.press('Enter'))
  await page.goto('/')
  await page.evaluate((value) => localStorage.setItem('miningly.project', value), raw)
  const menu = page.getByRole('button', { name: 'Open menu' })
  if (await menu.isVisible()) await activate(menu)
  await activate(page.getByRole('link', { name: 'Sequencing lab' }))
  await expect(page.getByRole('heading', { name: 'Sequencing lab' })).toBeFocused()
  await expect(page).toHaveTitle('Sequencing lab | Miningly')
  await expect(page.getByText('Schematic · Not to scale')).toBeVisible()
  const figure = page.getByRole('figure')
  const h = figure.getByRole('button', { name: /^H / })
  const packages = page.getByRole('table', { name: /Package access/ })
  const tableH = packages.getByRole('button', { name: 'H', exact: true })
  await activate(packages.getByRole('button', { name: 'M', exact: true }))
  await expect(figure.getByRole('button', { name: /^M / })).toHaveAttribute('aria-pressed', 'true')
  await activate(h)
  await expect(tableH).toHaveAttribute('aria-pressed', 'true')
  await expect(h).toBeFocused()
  const detail = page.getByRole('status')
  await expect(detail).toContainText('Covered at the start of Year 1. Strip WH first.')
  await checkAccessibility(page)
  const button = (name: string) => page.getByRole('button', { name, exact: true })
  if (hasTouch) await button('Year 2').tap()
  else await button('Year 1').press('ArrowRight')
  await expect(button('Year 2')).toHaveAttribute('aria-pressed', 'true')
  await expect(button('Year 2')).toBeFocused()
  await expect(detail).toContainText('Covered at the start of Year 2. Strip WH first.')
  await expect(h).toContainText('Covered')
  const comparison = page.getByRole('table', { name: 'Year 2 comparison' })
  const cells = (label: string) =>
    comparison
      .getByRole('row')
      .filter({ has: page.getByRole('rowheader', { name: label, exact: true }) })
      .getByRole('cell')
  await expect(cells('H at start')).toHaveText(['Covered', 'Available'])
  await expect(cells('Mined this year')).toHaveText(['M + WH', 'H + WM'])
  await expect(cells('Total moved')).toHaveText(['600,000 t', '500,000 t'])
  await expect(cells('Mine left')).toHaveText(['0 t', '100,000 t'])
  await expect(cells('Plant left')).toHaveText(['0 t', '0 t'])
  await expect(cells('Year PV (USD)')).toHaveText(['6,247,933.88', '11,851,239.67'])
  await expect(cells('H mined')).toHaveText(['Year 3', 'Year 2'])
  await expect(cells('3-year PV (USD)')).toHaveText(['21,672,577.01', '22,134,635.61'])
  if (hasTouch) await button('WH first').tap()
  else await button('WM first').press('ArrowRight')
  await expect(button('WH first')).toHaveAttribute('aria-pressed', 'true')
  await expect(button('WH first')).toBeFocused()
  await expect(button('Year 2')).toHaveAttribute('aria-pressed', 'true')
  await expect(h).toHaveAccessibleName(/Mined this year · Available at start/)
  await expect(detail).toContainText('Available at the start of Year 2. Mined this year.')
  await expect(packages.getByRole('row').filter({ has: button('H') })).toContainText('Available')
  await expect(page).toHaveURL('/sequencing-lab/?year=2&first=WH&package=H')
  await page.reload()
  await expect(detail).toContainText('WH was stripped in Year 1')
  await checkAccessibility(page)
  expect(await page.evaluate(() => localStorage.getItem('miningly.project'))).toBe(raw)
  await page.goBack()
  await expect(page.getByRole('link', { name: 'Resume my plan' })).toBeVisible()
})

test('section and alternative table agree for every package in both schedules without storage', async ({
  page,
  isMobile,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        throw Error('Lab accessed storage')
      },
    })
  })
  const errors: string[] = []
  page.on('pageerror', (err) => errors.push(err.message))
  if (isMobile) await page.setViewportSize({ width: 320, height: 700 })
  await page.goto('/sequencing-lab/')
  const figure = page.getByRole('figure')
  const packages = page.getByRole('table', { name: /Package access/ })
  for (const [first, years] of [
    ['WM', ['L + WM', 'M + WH', 'H']],
    ['WH', ['L + WH', 'H + WM', 'M']],
  ] as const) {
    const strategy = page.getByRole('button', { name: first + ' first' })
    await strategy.click()
    await expect(strategy).toHaveAttribute('aria-pressed', 'true')
    for (const [index, mined] of years.entries()) {
      const year = page.getByRole('button', { name: 'Year ' + (index + 1), exact: true })
      await year.click()
      await expect(year).toHaveAttribute('aria-pressed', 'true')
      const schedule = page.getByRole('table', { name: first + ' first schedule' })
      await expect(schedule.locator('tr:has([aria-current=true])')).toContainText(mined)
      for (const id of ['L', 'WH', 'WM', 'H', 'M']) {
        const part = figure.getByRole('button', { name: new RegExp('^' + id + ' ') })
        const tableButton = page.getByRole('button', { name: id, exact: true })
        const row = packages.getByRole('row').filter({ has: tableButton })
        const [material, tonnes] = (await row.getByRole('cell').first().innerText()).split('\n')
        const [access, activity] = (await row.getByRole('cell').nth(1).innerText()).split('\n')
        const active = mined.split(' + ').includes(id)
        expect(activity).toBe(active ? 'Mined this year' : '—')
        await expect(part).toHaveAccessibleName(
          [
            id + ' ' + (active ? activity : access),
            ...(active ? ['Available at start'] : []),
            material,
            tonnes,
          ].join(' · '),
        )
        await expect(part).toContainText(active ? activity : access)
      }
      expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(
        true,
      )
    }
  }
  const parts = figure.getByRole('button')
  await parts.first().press('End')
  await expect(parts.last()).toBeFocused()
  await expect(packages.getByRole('button', { name: 'M', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await checkAccessibility(page)
  expect(errors).toEqual([])
})

test('inspect both blocked ore packages without applying the upper bound or changing the lab', async ({
  page,
  hasTouch,
}) => {
  const url = '/sequencing-lab/?year=2&first=WH&package=H'
  const raw = readFileSync('tests/fixtures/day15-v1.json', 'utf8')
  await page.goto(url)
  await page.evaluate((value) => localStorage.setItem('miningly.project', value), raw)
  const comparison = page.getByRole('region', { name: 'What if we ignore ore access?' })
  await expect(comparison.getByRole('term')).toHaveText([
    'Least waste first',
    'Best with access constraints',
    'Upper bound without access constraints',
  ])
  for (const text of [
    '21,672,577.01 USD',
    '22,134,635.61 USD',
    '23,323,365.89 USD',
    '462,058.60 USD',
    '1,188,730.28 USD',
    'H / M + WM / L + WH',
    'Infeasible',
    'At 0%, all three tie at 27,120,000.00 USD',
    '36 meet both capacity limits',
  ]) {
    await expect(comparison).toContainText(text)
  }
  await expect(comparison.getByRole('button')).toHaveCount(2)
  await expect(
    page.getByRole('group', { name: 'Choose stripping strategy' }).getByRole('button'),
  ).toHaveCount(2)
  for (const [year, ore, cover, mass, explanation] of [
    [1, 'H', 'WH', '300,000', 'Year 4, beyond this three-year study'],
    [2, 'M', 'WM', '200,000', 'Stripping in the same year is too late.'],
  ] as const) {
    const trigger = comparison.getByRole('button', {
      name: new RegExp(`Inspect Year ${year} · ${ore} under ${cover}`),
    })
    if (hasTouch) await trigger.tap()
    else await trigger.press('Enter')
    const dialog = page.getByRole('dialog', { name: `Year ${year} · ${ore} is blocked` })
    await expect(
      dialog.getByRole('img', {
        name: `Waste ${cover} still covers ore ${ore} at the start of Year ${year}`,
      }),
    ).toBeVisible()
    await expect(dialog).toContainText(`${mass} t of waste ${cover}`)
    await expect(dialog).toContainText(explanation)
    await expect(dialog.getByRole('button')).toHaveCount(1)
    await checkAccessibility(page)
    if (hasTouch) await dialog.getByRole('button', { name: 'Close' }).tap()
    else await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
    await expect(page).toHaveURL(url)
    await expect(page.getByRole('status')).toContainText('WH was stripped in Year 1')
  }
  expect(await page.evaluate(() => localStorage.getItem('miningly.project'))).toBe(raw)
})
