import { readFileSync } from 'node:fs'
import { test, expect, type Page } from '@playwright/test'
import { checkAccessibility } from './accessibility'

const raw = readFileSync('tests/fixtures/day15-v1.json', 'utf8')
const saved = (page: Page) => page.evaluate(() => localStorage.getItem('miningly.project'))
const button = (page: Page, name: string) => page.getByRole('button', { name, exact: true })
const amount = (page: Page) => page.getByRole('textbox', { name: 'Tonnes to transfer' })
const search = (page: Page) => button(page, 'Find best transfer')
const apply = (page: Page) => button(page, 'Apply to B')
const confirmation = (page: Page) => page.getByRole('dialog', { name: 'Replace scenario B?' })
const delta = (page: Page) => page.locator('.scenario-values small').last()
const source = (page: Page) => page.getByRole('combobox', { name: 'Source year' })

async function seed(page: Page) {
  await page.goto('/')
  await page.evaluate((text) => localStorage.setItem('miningly.project', text), raw)
  await page.goto('/planner?year=1')
}

async function replace(page: Page) {
  await search(page).click()
  await apply(page).click()
  await button(page, 'Replace B').click()
  await expect(delta(page)).toHaveText('+4,313,557.82 USD')
}

test('one edit from A alone, including keyboard Undo and an imported baseline', async ({
  page,
}) => {
  await page.goto('/planner?year=3')
  await search(page).press('Enter')
  await apply(page).press('Enter')
  await expect(button(page, 'Scenario B')).toBeFocused()
  await expect(delta(page)).toHaveText('+4,313,557.82 USD')
  const { a, b, imported } = JSON.parse((await saved(page))!)
  expect(a).toEqual(JSON.parse(raw).a)
  expect(b).toEqual({ before: a, fromYear: 4, toYear: 1, tonnes: 600000 })
  expect(imported).toEqual({ A: false, B: false })
  await search(page).click()
  await expect(page.getByRole('dialog')).toContainText('B already uses this transfer')
  await expect(apply(page)).toHaveCount(0)
  await page.keyboard.press('Escape')
  await page.keyboard.press('Control+z')
  await expect(search(page)).toBeFocused()
  await expect(button(page, 'Scenario B')).toHaveCount(0)
  expect(await saved(page)).toBeNull()
  await button(page, 'Paste from Excel').click()
  await button(page, 'Try the An Son sample').click()
  await button(page, 'Apply to A').click()
  const before = await saved(page)
  await search(page).click()
  await apply(page).click()
  expect(JSON.parse((await saved(page))!).imported).toEqual({ A: true, B: true })
  await button(page, 'Undo').click()
  await expect(search(page)).toBeFocused()
  expect(await saved(page)).toBe(before)
  await expect(button(page, 'Undo')).toBeDisabled()
  await expect(page).toHaveURL('/planner?year=3')
})

test('review and cancel a different pair, then replace imported B and restore its blend', async ({
  page,
  isMobile,
  hasTouch,
}) => {
  if (isMobile) await page.setViewportSize({ width: 360, height: 740 })
  await seed(page)
  await search(page).click()
  const second = page.getByRole('button', { name: /Y5 → Y1/ })
  if (hasTouch) await second.tap()
  else await second.press('Enter')
  if (hasTouch) await apply(page).tap()
  else await apply(page).press('Enter')
  const dialog = confirmation(page)
  for (const text of [
    'Current B · Imported schedule',
    '20,687,960.96 USD',
    'New B · An Son',
    'Y5 → Y1',
    '22,065,638.83 USD',
    '+1,377,677.88 USD',
  ])
    await expect(dialog).toContainText(text)
  // Touch hover can end while the confirmation opens. Let both dialogs settle before axe.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          document
            .getAnimations()
            .filter(
              (a) => a.playState === 'running' && a.effect?.getTiming().iterations !== Infinity,
            ).length,
      ),
    )
    .toBe(0)
  await checkAccessibility(page)
  expect(await dialog.evaluate((d) => d.scrollWidth <= d.clientWidth)).toBe(true)
  await page.keyboard.press('Escape')
  await expect(apply(page)).toBeFocused()
  await expect(second).toHaveAttribute('aria-pressed', 'true')
  await apply(page).click()
  if (isMobile) await page.setViewportSize({ width: 844, height: 390 })
  await button(page, 'Cancel').click()
  await expect(apply(page)).toBeFocused()
  await expect(second).toHaveAttribute('aria-pressed', 'true')
  expect(await saved(page)).toBe(raw)
  await apply(page).click()
  if (isMobile) await page.setViewportSize({ width: 360, height: 740 })
  if (hasTouch) await button(page, 'Replace B').tap()
  else await button(page, 'Replace B').press('Enter')
  await expect(search(page)).toBeFocused()
  await expect(source(page)).toHaveValue('5')
  await expect(delta(page)).toHaveText('+4,253,383.09 USD')
  expect(JSON.parse((await saved(page))!).imported.B).toBe(false)
  await button(page, 'Undo').click()
  expect(JSON.parse((await saved(page))!)).toEqual(JSON.parse(raw))
  await source(page).selectOption('2')
  await amount(page).fill('300001')
  await button(page, 'Scenario A').click()
  const before = await saved(page)
  await replace(page)
  await button(page, 'Undo').click()
  await expect(button(page, 'Scenario A')).toHaveAttribute('aria-pressed', 'true')
  expect(await saved(page)).toBe(before)
  await button(page, 'Scenario B').click()
  await expect(amount(page)).toHaveValue('300,001')
  await expect(page.getByRole('textbox', { name: /Copper grade Year 1/ })).toHaveValue(
    '0.6600000266666488',
  )
})

test('cancel preserves prior Undo, one Undo after applying restores manual B', async ({ page }) => {
  await seed(page)
  const ore = page.getByRole('textbox', { name: /Ore mined Year 1/ })
  await ore.fill('1543210')
  await search(page).click()
  await apply(page).click()
  await button(page, 'Cancel').click()
  await page.keyboard.press('Escape')
  await button(page, 'Undo').click()
  await expect(amount(page)).toHaveValue('400,000')
  await ore.fill('1512345')
  const before = await saved(page)
  await replace(page)
  await expect(ore).toHaveValue('1,800,000')
  await button(page, 'Scenario A').click()
  await page.keyboard.press('Control+z')
  await expect(ore).toHaveValue('1,512,345')
  await expect(amount(page)).toHaveValue('0')
  expect(await saved(page)).toBe(before)
})

test('overloaded demo B can be replaced and undone without accessing storage', async ({
  page,
  isMobile,
}) => {
  if (isMobile) await page.setViewportSize({ width: 844, height: 390 })
  await page.addInitScript(() => {
    Object.defineProperty(window, 'localStorage', {
      get() {
        document.documentElement.dataset.access = 'yes'
        throw new Error('No storage in demo')
      },
    })
  })
  const url = '/planner?demo=timing&tonnes=700000&year=3'
  await page.goto(url)
  await search(page).click()
  await apply(page).click()
  await expect(confirmation(page)).toContainText('Mine capacity exceeded by 100,000 t')
  await expect(confirmation(page)).toContainText('-718,926.30 USD')
  await button(page, 'Replace B').click()
  await expect(amount(page)).toHaveValue('600,000')
  await button(page, 'Undo').click()
  await expect(amount(page)).toHaveValue('700,000')
  await replace(page)
  await expect(page).toHaveURL(url)
  await expect(page.locator('html')).not.toHaveAttribute('data-access', 'yes')
  await page.reload()
  await expect(amount(page)).toHaveValue('700,000')
  await expect(button(page, 'Undo')).toBeDisabled()
  await expect(page.locator('html')).not.toHaveAttribute('data-access', 'yes')
})

test('storage failures keep the last saved project and allow in-memory apply and Undo', async ({
  page,
}) => {
  await seed(page)
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('full', 'QuotaExceededError')
    }
  })
  await replace(page)
  await expect(page.locator('.save-state')).toContainText('Not saved. Browser storage is full.')
  expect(await saved(page)).toBe(raw)
  await page.reload()
  await expect(amount(page)).toHaveValue('400,000')
  await page.addInitScript(() => {
    Storage.prototype.getItem = () => {
      throw new Error('No read')
    }
  })
  await page.reload()
  await search(page).click()
  await apply(page).click()
  await expect(delta(page)).toHaveText('+4,313,557.82 USD')
  await expect(page.locator('.save-state')).toContainText('Saving paused')
  await button(page, 'Undo').click()
  expect(await page.evaluate(() => localStorage['miningly.project'])).toBe(raw)
})
