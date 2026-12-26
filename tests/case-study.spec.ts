import { readFileSync } from 'node:fs'
import { expect, test, type Locator } from '@playwright/test'
import { checkAccessibility } from './accessibility'

test.use({ locale: 'vi-VN' })

const question = 'Why can moving the same ore earlier change a mine’s value?'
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
    await page.keyboard.press('Tab')
    await expect(example).toBeFocused()
    await page.keyboard.press('Enter')
  }
  await expect(page).toHaveURL('/planner?demo=timing&tonnes=400000&year=1')
  await expect(page.getByRole('textbox', { name: 'Tonnes to transfer' })).toHaveValue('400,000')
  expect(await page.evaluate(() => localStorage.getItem('miningly.project'))).toBeNull()
})
