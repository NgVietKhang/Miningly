import { readFileSync } from 'node:fs'
import { expect, test, type Locator } from '@playwright/test'
import { checkAccessibility } from './accessibility'

test.use({ locale: 'vi-VN' })

const question = 'Should we mine higher-grade ore first?'
const transfer = (amount: number) => '/planner?demo=timing&tonnes=' + amount + '&year=3'

test('Home → case study → sample keeps the selected trial, year and personal save', async ({
  page,
  hasTouch,
}) => {
  const activate = (link: Locator) => (hasTouch ? link.tap() : link.press('Enter'))
  const raw = readFileSync('tests/fixtures/day15-v1.json', 'utf8')
  await page.goto('/')
  await page.evaluate((value) => localStorage.setItem('miningly.project', value), raw)
  // React Router commits the controlled radio and the query together after the click.
  const choice = page.getByRole('radio', { name: '700,000 t' })
  if (hasTouch) await choice.tap()
  else await choice.click()
  await expect(choice).toBeChecked()
  await expect(page.getByRole('status')).toContainText('Mine capacity exceeded by 100,000 t')
  await page.getByRole('button', { name: 'Year 3' }).click()
  await expect(page).toHaveURL('/?demo=timing&tonnes=700000&year=3')
  await activate(page.getByRole('link', { name: 'Read the case study' }))
  await expect(page).toHaveURL('/case-study/?demo=timing&tonnes=700000&year=3')
  await expect(page.getByRole('heading', { name: question })).toBeFocused()
  const link = (name: string) => page.getByRole('link', { name, exact: true })
  await expect(link('Scenario B')).toHaveAttribute('href', transfer(400000))
  await expect(link('600,000 t')).toHaveAttribute('href', transfer(600000))
  await expect(link('700,000 t')).toHaveAttribute('href', transfer(700000))
  await expect(link('Miningly · Home')).toHaveAttribute(
    'href',
    '/?demo=timing&tonnes=700000&year=3',
  )
  if (!hasTouch) {
    await page.keyboard.press('Shift+Tab')
    await expect(link('Try 700,000 t')).toBeFocused()
  }
  await activate(link('Try 700,000 t'))
  await expect(page).toHaveURL(transfer(700000))
  await expect(page.getByRole('heading', { name: 'Year 3', exact: true })).toBeVisible()
  await expect(page.getByRole('group', { name: 'B capacity in Year 1' })).toContainText(
    'Mine capacity exceeded by 100,000 t',
  )
  await page.getByRole('textbox', { name: 'Tonnes to transfer' }).fill('123')
  await page.goBack()
  await page.reload()
  await activate(link('Scenario B'))
  await expect(page).toHaveURL(transfer(400000))
  await expect(page.locator('.scenario-values')).toContainText('+2,875,705.21 USD')
  expect(await page.evaluate(() => localStorage.getItem('miningly.project'))).toBe(raw)
})

test('read the case directly with slow assets, print it and open the default sample', async ({
  page,
  hasTouch,
}) => {
  let resolve!: () => void
  const promise = new Promise<void>((done) => {
    resolve = done
  })
  await page.route(/\.(woff2?|webp)$/, async (route) => {
    await promise
    await route.continue()
  })
  const article = page.getByRole('article')
  try {
    expect((await page.goto('/case-study', { waitUntil: 'domcontentloaded' }))?.status()).toBe(200)
    await expect(article).toContainText('Reject this trial.')
    await expect(article).toContainText('The model keeps the waste stripping schedule fixed.')
  } finally {
    resolve()
  }
  await page.waitForLoadState()
  expect((await page.reload())?.status()).toBe(200)
  await expect(page).toHaveTitle('Ore timing case study | Miningly')
  await expect(page.getByRole('heading', { name: question })).toBeVisible()
  await expect(article).toContainText('8,000,000 t of ore containing 50,900 t of copper')
  await expect(article).toContainText('45,810 t')
  await expect(article).toContainText('+2,875,705.21 USD')
  await expect(article).toContainText('USD 59,480,000')
  await expect(article).toContainText(
    'Moving 600,000 t one year earlier adds only 1,755,371.90 USD at 10%.',
  )
  await expect(article).toContainText('+5,032,484.12 USD')
  await expect(article).toContainText('exceeds mine capacity by 100,000 t')
  const figure = page.getByRole('figure', { name: 'Pre-tax cash flow' })
  await expect(figure.locator('b')).toHaveText(['24.56', '37.28', '52.40', '39.68'])
  await expect(figure.locator('figcaption')).toContainText('USD 12.72 million')
  await checkAccessibility(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await page.emulateMedia({ media: 'print' })
  await expect(figure).toBeVisible()
  await expect(page.getByRole('heading', { name: 'What I would test next' })).toBeVisible()
  await page.emulateMedia({ media: 'screen' })
  const example = page.getByRole('link', { name: 'Scenario B' })
  if (hasTouch) await example.tap()
  else {
    await example.focus()
    await expect(example).toBeFocused()
    await page.keyboard.press('Enter')
  }
  await expect(page).toHaveURL('/planner?demo=timing&tonnes=400000&year=1')
  await expect(page.getByRole('textbox', { name: 'Tonnes to transfer' })).toHaveValue('400,000')
  expect(await page.evaluate(() => localStorage.getItem('miningly.project'))).toBeNull()
})

test('compare both sources at four rates, print every result and open the 10% case', async ({
  page,
  hasTouch,
  isMobile,
}) => {
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        document.documentElement.dataset.access = 'yes'
        throw new Error('No sample storage')
      },
    })
  })
  if (isMobile) await page.setViewportSize({ width: 360, height: 740 })
  const url = '/case-study/?demo=timing&tonnes=0&year=3'
  await page.goto(url)
  const lead = page.locator('.study-lead p')
  const words = (await lead.allTextContents()).join(' ').trim().split(/\s+/)
  expect(words.length).toBeGreaterThanOrEqual(80)
  expect(words.length).toBeLessThanOrEqual(120)
  const rate = (name: string) => page.getByRole('button', { name, exact: true })
  const results = page.getByRole('status')
  await expect(rate('10%')).toHaveAttribute('aria-pressed', 'true')
  await expect(results.locator('strong')).toHaveText([
    '+4,313,557.82 USD',
    '+4,253,383.09 USD',
    '60,174.73 USD',
    '22,125,813.56 USD',
  ])
  const marker = page.locator('.selected-rate circle').first()
  const start = await marker.getAttribute('cx')
  if (hasTouch) await rate('5%').tap()
  else await rate('10%').press('ArrowLeft')
  await expect(rate('5%')).toHaveAttribute('aria-pressed', 'true')
  await expect(marker).not.toHaveAttribute('cx', start!)
  await expect(results).toContainText('Y5 leads by')
  await expect(results.locator('strong')).toHaveText([
    '+2,474,265.35 USD',
    '+2,492,296.64 USD',
    '18,031.29 USD',
    '39,043,174.10 USD',
  ])
  await checkAccessibility(page)
  await rate('5%').press('Home')
  await expect(rate('0%')).toBeFocused()
  await expect(results).toContainText('Keep A')
  await expect(results).toContainText('59,480,000.00 USD')
  await page.keyboard.press('End')
  await expect(rate('15%')).toBeFocused()
  await expect(results).toContainText('8,003,563.64 USD')
  if (isMobile) await page.setViewportSize({ width: 844, height: 390 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  await expect(page).toHaveURL(url)
  await page.emulateMedia({ media: 'print' })
  await expect(page.locator('.sensitivity-chart svg')).toBeVisible()
  await expect(marker).toBeHidden()
  await expect(rate('15%')).toBeHidden()
  const table = page.getByRole('table')
  await expect(table.locator('tbody tr')).toHaveCount(4)
  await expect(table).toContainText('-18,031.29')
  await expect(table).toContainText('+60,174.73')
  await page.emulateMedia({ media: 'screen' })
  const demo = page.getByRole('link', { name: 'Try this case' })
  if (hasTouch) await demo.tap()
  else await demo.press('Enter')
  await expect(page).toHaveURL(transfer(600000))
  await expect(page.locator('.scenario-values')).toContainText('+4,313,557.82 USD')
  await expect(page.locator('html')).not.toHaveAttribute('data-access', 'yes')
})

test('reach the method, check pinned sources and download the original inputs offline', async ({
  page,
}) => {
  await page.goto('/case-study/')
  await expect(page.getByRole('heading', { name: question })).toBeFocused()
  const link = (name: string) => page.getByRole('link', { name, exact: true })
  await page.keyboard.press('Tab')
  await expect(link('Try this case')).toBeFocused()
  await page.keyboard.press('Tab')
  await expect(link('Read the method')).toBeFocused()
  await page.keyboard.press('Enter')
  await expect(page.locator('#method')).toBeFocused()
  await expect(page.getByRole('article')).toContainText('python3 scripts/verify_transfer.py')
  await expect(page.getByRole('article')).toContainText('6.645165624488%')
  await expect(page.getByRole('article')).toContainText('USD 0.47')
  await expect(page.getByRole('article')).toContainText('−USD 6,455,201.40')
  await expect(link('View source')).toHaveAttribute(
    'href',
    /^https:\/\/github\.com\/NgVietKhang\/Miningly\/blob\/[a-f0-9]{40}\/src\/domain\/bestTransfer\.ts$/,
  )
  await link('Download the inputs').click()
  await expect(page.locator('#inputs')).toBeFocused()
  await page.reload()
  await expect(page.locator('#inputs')).toBeInViewport()
  await page.context().setOffline(true)
  for (const [label, file] of [
    ['Schedule CSV', 'miningly-cu-5y.csv'],
    ['Assumptions JSON', 'miningly-cu-assumptions.json'],
  ]) {
    const event = page.waitForEvent('download')
    await link(label).click()
    const download = await event
    expect(download.suggestedFilename()).toBe(file)
    expect(readFileSync(await download.path())).toEqual(readFileSync('examples/' + file))
  }
})
