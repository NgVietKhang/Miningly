import { expect, test, type Page } from '@playwright/test'
import { checkAccessibility } from './accessibility'

test.use({ locale: 'vi-VN', reducedMotion: 'reduce' })

// Only inspect rendered UI in these controlled sample cases. Never collect form values.
async function checkCopy(page: Page) {
  const { copy, overflow } = await page.evaluate(async () => {
    await document.fonts.ready
    const copy = [document.title, document.body.innerText]
    const overflow: string[] = []
    const attributes = [
      'aria-label',
      'aria-description',
      'aria-valuetext',
      'alt',
      'title',
      'placeholder',
    ]
    for (const el of document.querySelectorAll<HTMLElement>('body *')) {
      if (!el.getClientRects().length) continue
      for (const name of attributes) {
        const value = el.getAttribute(name)
        if (value) copy.push(value)
      }
      // The map labels sit at the ends of leader lines outside the 44 px pins.
      // Check the actual text box, including its position within the viewport.
      if (
        el.matches(
          'dialog, button, [role="alert"], [role="status"], [aria-live], h1, h2, p, th, td',
        )
      ) {
        const box = el.querySelector<HTMLElement>('.map-label') ?? el
        const { left, right } = box.getBoundingClientRect()
        if (left < -1 || right > innerWidth + 1 || box.scrollWidth > box.clientWidth + 1) {
          overflow.push(box.tagName + ' ' + box.innerText.slice(0, 60))
        }
      }
    }
    if (document.documentElement.scrollWidth > innerWidth) overflow.push('page')
    return { copy: copy.join('\n').normalize('NFC'), overflow }
  })
  // Flag likely DAY 15 leftovers and assert the English names in each workflow below.
  const vietnamese = /[ăđơưạ-ỹ]|\b(?:không|chi phí|dán|chọn|xem|tính|lỗi|quá)\b/iu
  expect(copy.split('\n').filter((line) => vietnamese.test(line))).toEqual([])
  expect(overflow).toEqual([])
}

test('English validation, accessible hints and blocked export on the sample', async ({
  page,
}, info) => {
  if (info.project.name === 'mobile') await page.setViewportSize({ width: 360, height: 740 })
  await page.goto('/')
  const open = page.getByRole('link', { name: 'Open sample mine' })
  await expect(open).toBeVisible()
  await expect(page.locator('.map-label')).toHaveText(['Bench', 'Haul road', 'Pit floor'])
  await checkCopy(page)
  await open.click()
  const button = (name: string | RegExp) => page.getByRole('button', { name })
  const dialog = page.getByRole('dialog')
  await button('Paste from Excel').click()
  await expect(dialog).toHaveAccessibleName('Paste from Excel · A')
  await button('Try the An Son sample').click()
  const entry = page.getByRole('textbox', { name: 'Five-year schedule' })
  await entry.fill(
    (await entry.inputValue()).replace('0.65', '101').replace('2\t1800000', '1\t1800000'),
  )
  await expect(entry).toHaveAccessibleDescription(/Row 2, column 4 .*Enter a value from 0 to 100%/)
  await expect(dialog).toContainText('Duplicate year 1. Replace it with the missing year.')
  await expect(dialog).toContainText('Add the missing year (2)')
  await expect(button('Apply to A')).toBeDisabled()
  await checkCopy(page)
  await page.keyboard.press('Escape')

  await button(/Create B from A/).click()
  const transfer = page.getByRole('textbox', { name: 'Tonnes to transfer' })
  await transfer.fill('2000001')
  await expect(transfer).toHaveAccessibleDescription(
    /exceeds the ore available in the source year.*Still transferring 0 t/,
  )
  await checkCopy(page)
  await button('Assumptions').click()
  await expect(dialog).toHaveAccessibleName('Economic assumptions')
  const capacity = dialog.getByRole('textbox', { name: /Plant capacity/ })
  await capacity.fill('0')
  await expect(capacity).toHaveAccessibleDescription(/Capacity must be greater than 0/)
  await checkCopy(page)
  await page.keyboard.press('Escape')
  await button('Export CSV').click()
  await expect(dialog).toHaveAccessibleName('Export CSV · A and B')
  await expect(dialog.getByRole('listitem')).toHaveText([
    'Shared assumptions',
    'B · Tonnes to transfer',
  ])
  await expect(button('Download CSV')).toHaveCount(0)
  await checkCopy(page)
  await checkAccessibility(page)
  await page.keyboard.press('Escape')
  await expect(button('Export CSV')).toBeFocused()
})

test('English save failure, capacity warning and live comparison', async ({ page }) => {
  await page.goto('/planner?year=1')
  await page.evaluate(() => {
    Storage.prototype.setItem = () => {
      throw new DOMException('blocked', 'SecurityError')
    }
  })
  await page.getByRole('button', { name: /Create B from A/ }).click()
  const transfer = page.getByRole('textbox', { name: 'Tonnes to transfer' })
  await transfer.fill('700000')
  await transfer.press('Enter')
  await expect(page.getByRole('status').filter({ hasText: 'Not saved.' })).toHaveText(
    'Not saved. The browser blocked saving.',
  )
  await expect(page.getByRole('slider', { name: 'Try an ore transfer (t)' })).toHaveAttribute(
    'aria-valuetext',
    '700,000 tonnes',
  )
  const group = page.getByRole('group', { name: 'B capacity in Year 1' })
  await expect(group).toBeFocused()
  await expect(
    group.getByRole('button', { name: 'Mine capacity exceeded by 100,000 t' }),
  ).toHaveAccessibleDescription('Edit waste stripped in Year 1')
  await expect(page.getByRole('button', { name: 'Undo' })).toHaveAccessibleDescription(
    'Ore transfer',
  )
  await checkCopy(page)
  await page.getByRole('button', { name: 'Compare by year' }).click()
  await expect(page.getByRole('dialog')).toHaveAccessibleName('Compare A and B by year')
  await page.getByRole('button', { name: /Exercise/ }).click()
  await page.getByRole('radio', { name: 'B is higher' }).check()
  await page.getByRole('button', { name: 'Try a 0% discount rate' }).click()
  await expect(page.getByRole('dialog').getByRole('status')).toContainText(
    'The result differs from your prediction',
  )
  await checkCopy(page)
  await checkAccessibility(page)
})
