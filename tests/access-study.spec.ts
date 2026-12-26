import { readFileSync } from 'node:fs'
import { expect, test, type Locator } from '@playwright/test'
import { study2 } from '../src/data/study2'
import { checkAccessibility } from './accessibility'

test.use({ locale: 'vi-VN' })

const title = 'Why strip more waste in Year 1?'

test('choose access from Home, inspect both contacts and return to timing with the v1 save intact', async ({
  page,
  hasTouch,
}) => {
  const raw = readFileSync('tests/fixtures/day15-v1.json', 'utf8')
  const activate = (link: Locator) => (hasTouch ? link.tap() : link.press('Enter'))
  const link = (name: string) => page.getByRole('link', { name, exact: true })
  await page.goto('/?demo=timing&tonnes=600000&year=3')
  await page.evaluate((value) => localStorage.setItem('miningly.project', value), raw)
  const index = page.getByRole('navigation', { name: 'Case studies' })
  await expect(index.getByRole('link')).toHaveCount(2)
  await expect(index.getByRole('link').first()).toHaveAttribute(
    'href',
    '/case-study/?demo=timing&tonnes=600000&year=3',
  )
  await activate(index.getByRole('link', { name: /Study 2 · Access/ }))
  await expect(page).toHaveURL('/access-study/')
  const heading = page.getByRole('heading', { name: title })
  await expect(heading).toBeFocused()
  const section = page.getByRole('figure', { name: /reach H in Year 2/ })
  await expect(section.getByRole('img').first()).toHaveAccessibleName(/H Covered, M Available/)
  await expect(section.getByRole('img').last()).toHaveAccessibleName(/H Available, M Covered/)
  for (const [first, state] of [
    ['WM', 'Covered'],
    ['WH', 'Available'],
  ]) {
    await activate(link('Lab · H ' + state.toLowerCase()))
    await expect(page).toHaveURL('/sequencing-lab/?year=2&first=' + first + '&package=H')
    await expect(page.getByRole('status')).toContainText(state + ' at the start of Year 2')
    await activate(link('Read Study 2 · ' + title))
    await expect(heading).toBeFocused()
  }
  await activate(link('Sequencing lab in Year 1'))
  await expect(page).toHaveURL('/sequencing-lab/?year=1&first=WM&package=H')
  await expect(page.getByRole('status')).toContainText('Covered at the start of Year 1')
  await page.goBack()
  await activate(link('Study 1 · Timing'))
  await expect(page).toHaveURL('/case-study/')
  await expect(page.getByRole('article')).toContainText('1,755,371.90 USD')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /five-year/)
  expect(await page.evaluate(() => localStorage.getItem('miningly.project'))).toBe(raw)
})

test('read and print both schedules, check the two gaps and download the lab inputs offline', async ({
  page,
  isMobile,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  if (isMobile) await page.setViewportSize({ width: 320, height: 700 })
  expect((await page.goto('/access-study'))?.status()).toBe(200)
  expect((await page.reload())?.status()).toBe(200)
  await expect(page).toHaveTitle(title + ' | Miningly')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute('content', /three-year/)
  const article = page.getByRole('article')
  for (const text of [
    '2 of 243',
    '36 of 243',
    '462,058.60 USD',
    'H / M + WM / L + WH',
    '23,323,365.89 USD',
    '1,188,730.28 USD',
    'Reject this schedule.',
    'At 0%, all 36 tie at USD 27,120,000',
    'pre-tax project net present value',
    'excludes capital, fixed costs and closure',
    'slope stability',
    'OpenAI Codex',
    'npm test -- study2 sequencing',
  ])
    await expect(article).toContainText(text)
  await checkAccessibility(page)
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
  const inputs = page.getByRole('table', { name: /Synthetic data/ })
  const schedules = page.getByRole('table', { name: /Feasible schedules/ })
  for (const media of ['screen', 'print'] as const) {
    await page.emulateMedia({ media })
    await expect(page.getByRole('figure')).toBeVisible()
    await expect(inputs).toBeVisible()
    await expect(inputs.getByRole('rowheader')).toHaveText(['L', 'WH', 'WM', 'H', 'M'])
    await expect(schedules).toBeVisible()
    await expect(schedules.locator('tbody b')).toHaveText([
      'L + WM',
      'L + WH',
      'M + WH',
      'H + WM',
      'H',
      'M',
    ])
    await expect(schedules.locator('tfoot td')).toHaveText(['21,672,577.01', '22,134,635.61'])
  }
  await page.emulateMedia({ media: 'screen' })
  await page.context().setOffline(true)
  const event = page.waitForEvent('download')
  await page.getByRole('link', { name: /Download Study 2 inputs/ }).click()
  const file = await event
  expect(file.suggestedFilename()).toBe('miningly-study-2.json')
  expect(JSON.parse(readFileSync(await file.path(), 'utf8'))).toEqual(study2)
  expect(await page.evaluate(() => localStorage.getItem('miningly.project'))).toBeNull()
  expect(errors).toEqual([])
})
