import { readFileSync } from 'node:fs'
import { expect, test, type Page } from '@playwright/test'
import { checkAccessibility } from './accessibility'

test.use({ locale: 'vi-VN' })
const key = 'miningly.project'
const saved = (page: Page) => page.evaluate((k) => localStorage.getItem(k), key)
const button = (page: Page, name: string | RegExp) => page.getByRole('button', { name })
const amount = (page: Page) => page.getByRole('textbox', { name: 'Tonnes to transfer' })
const warning = 'Mine capacity exceeded by 100,000 t'
const sample = (page: Page) => page.getByRole('link', { name: 'Try the sample' })
const trialUrl = (tonnes: number, year = 1) => `/planner?demo=timing&tonnes=${tonnes}&year=${year}`

test('each Home choice opens the same B, limits and delta without creating a save', async ({
  page,
  hasTouch,
}) => {
  await page.goto('/')
  const result = page.getByRole('status')
  const choice = (name: string) => page.getByRole('radio', { name: name + ' t', exact: true })
  await expect(choice('400,000')).toBeChecked()
  await expect(result).toContainText('+2,875,705.21 USD')
  await choice('400,000').press('ArrowRight')
  await expect(choice('600,000')).toBeFocused()
  await expect(result).toContainText('Mine at capacity')
  await choice('600,000').press('ArrowRight')
  await expect(choice('700,000')).toBeFocused()
  await expect(result).toContainText(warning)
  await checkAccessibility(page)
  for (const [tonnes, delta, mine, plant] of [
    [700000, '+5,032,484.12', '5,100,000', '1,900,000'],
    [0, '0.00', '4,400,000', '1,200,000'],
    [400000, '+2,875,705.21', '4,800,000', '1,600,000'],
    [600000, '+4,313,557.82', '5,000,000', '1,800,000'],
  ] as const) {
    const label = tonnes.toLocaleString('en-US')
    if (hasTouch) await choice(label).tap()
    else await choice(label).press('Space')
    await expect(choice(label)).toBeChecked()
    await expect(result.locator('strong')).toHaveText(delta + ' USD')
    await expect(result).toContainText(mine + ' / 5,000,000 t')
    await expect(result).toContainText(plant + ' / 2,000,000 t')
    if (tonnes !== 700000) await expect(result).not.toContainText(warning)
    if (hasTouch) await sample(page).tap()
    else await sample(page).press('Enter')
    await expect(page).toHaveURL(trialUrl(tonnes))
    await expect(button(page, 'Scenario B')).toHaveAttribute('aria-pressed', 'true')
    await expect(amount(page)).toHaveValue(label)
    await expect(page.locator('.scenario-values small').last()).toHaveText(delta + ' USD')
    if (tonnes === 700000) {
      const capacity = page.getByRole('group', { name: 'B capacity in Year 1' })
      await expect(capacity).toContainText(warning)
      await expect(capacity).toContainText('Plant has 100,000 t remaining')
      await checkAccessibility(page)
    }
    await amount(page).fill('12345')
    await button(page, 'Restore sample A').click()
    await button(page, /Create B from A/).click()
    expect(await saved(page)).toBeNull()
    await page.goBack()
    await expect(choice(label)).toBeChecked()
  }
})

test('v1 stays byte-identical through sample edits, undo, CSV, reload, back and resume', async ({
  page,
}) => {
  const raw = readFileSync('tests/fixtures/day15-v1.json', 'utf8')
  await page.goto('/')
  await page.evaluate(([k, v]) => localStorage.setItem(k, v), [key, raw])
  await page.goto('/?demo=timing&tonnes=700000&year=3')
  const resume = page.getByRole('link', { name: 'Resume my plan' })
  await expect(resume).toHaveAttribute('href', '/planner?year=3')
  await sample(page).click()
  await expect(page.locator('.sample-label')).toHaveText('Synthetic data')
  await expect(amount(page)).toHaveValue('700,000')
  await button(page, 'Assumptions').click()
  await page.getByRole('textbox', { name: /Real discount rate/ }).fill('0')
  await page.keyboard.press('Escape')
  await expect(page.locator('.scenario-values b')).toHaveText(['59.48', '59.48', '0.00'])
  await button(page, 'Undo').click()
  await button(page, 'Export CSV').click()
  const download = page.waitForEvent('download')
  await button(page, 'Download CSV').click()
  const csv = readFileSync(await (await download).path(), 'utf8')
  expect(csv).toContain('B,Mine capacity excess,t,,100000,0,0,0,0,100000,')
  expect(Number(csv.trim().split('\r\n').at(-1)!.split(',')[9])).toBeCloseTo(5032484.12)
  await button(page, 'Paste from Excel').click()
  await button(page, 'Try the An Son sample').click()
  await button(page, 'Apply to B').click()
  await expect(page.locator('.sample-label')).toHaveText('Imported schedule')
  await button(page, 'Undo').click()
  await expect(amount(page)).toHaveValue('700,000')
  await page.getByRole('textbox', { name: /Ore mined Year 3/ }).fill('1456789')
  await button(page, 'Next year').click()
  await expect(page).toHaveURL(trialUrl(700000, 4))
  await expect(amount(page)).toHaveValue('0')
  await button(page, 'Undo').click()
  await expect(amount(page)).toHaveValue('700,000')
  await button(page, 'Reset B to A').click()
  await expect(amount(page)).toHaveValue('0')
  await button(page, 'Restore sample A').click()
  expect(await saved(page)).toBe(raw)
  await button(page, /Create B from A/).click()
  await amount(page).fill('456789')
  await page.reload()
  await expect(amount(page)).toHaveValue('700,000')
  await expect(page.locator('.save-state')).toContainText('Reload to restart at 700,000 t')
  await page.getByRole('link', { name: 'Miningly · Home' }).click()
  await expect(page).toHaveURL('/?demo=timing&tonnes=700000&year=4')
  // Planner can still show its chart and table while the router switches to Home.
  const years = page.getByRole('group', { name: 'Choose operating year' })
  await expect(years.getByRole('button', { name: 'Year 4', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await years.getByRole('button', { name: 'Year 3', exact: true }).click()
  await expect(sample(page)).toHaveAttribute('href', trialUrl(700000, 3))
  await page.goBack()
  await expect(amount(page)).toHaveValue('700,000')
  await page.goForward()
  await resume.click()
  await expect(page).toHaveURL('/planner?year=3')
  await expect(page.locator('.sample-label')).toHaveText('Imported schedule')
  await expect(amount(page)).toHaveValue('400,000')
  expect(await saved(page)).toBe(raw)
})

test('invalid links never open personal data and direct sample links never access storage', async ({
  page,
}) => {
  await page.goto('/')
  await page.evaluate((k) => localStorage.setItem(k, '{'), key)
  await page.reload()
  await expect(sample(page)).toBeVisible()
  await expect(page.getByRole('link', { name: 'Resume my plan' })).toHaveCount(0)
  await sample(page).click()
  await button(page, 'Restore sample A').click()
  expect(await saved(page)).toBe('{')
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        document.documentElement.dataset.accessed = 'true'
        throw new DOMException('Blocked', 'SecurityError')
      },
    })
  })
  for (const search of ['demo=unknown', 'demo=timing&tonnes=1', 'tonnes=700000']) {
    await page.goto('/planner?' + search)
    await expect(page.getByRole('heading', { name: 'Invalid sample link' })).toBeVisible()
    await expect(page.locator('html')).not.toHaveAttribute('data-accessed', 'true')
  }
  await page.goto('/planner?demo=timing&year=9&other=ignored')
  await expect(amount(page)).toHaveValue('400,000')
  await expect(page.getByRole('heading', { name: 'Year 1', exact: true })).toBeVisible()
  await amount(page).fill('700000')
  await button(page, 'Next year').click()
  await expect(page).toHaveURL(trialUrl(400000, 2))
  await expect(amount(page)).toHaveValue('700,000')
  await button(page, 'Restore sample A').click()
  await button(page, /Create B from A/).click()
  await expect(page.locator('html')).not.toHaveAttribute('data-accessed', 'true')
  await page.goto('/planner')
  await expect(page.locator('.save-state')).toContainText('Cannot read browser storage.')
  await expect(page.locator('html')).toHaveAttribute('data-accessed', 'true')
})
