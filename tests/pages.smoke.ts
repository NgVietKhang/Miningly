import { readFile } from 'node:fs/promises'
import { expect, test, type Locator, type Request } from '@playwright/test'

test('Pages · tải lại năm 3, chuyển quặng, lưu B và tải báo cáo', async ({
  page,
  baseURL,
  hasTouch,
}) => {
  const errors: string[] = []
  // Chromium can still be fetching the favicon after the same SVG has decoded as a logo.
  const icon = new URL('miningly.svg', baseURL).href
  const pendingIcons = new Set<Request>()
  page.on('request', (request) => {
    if (request.url() === icon) pendingIcons.add(request)
  })
  page.on('requestfinished', (request) => pendingIcons.delete(request))
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('requestfailed', (request) => {
    pendingIcons.delete(request)
    errors.push(
      `${request.resourceType()} ${request.url()} on ${page.url()} (${request.failure()?.errorText})`,
    )
  })
  page.on('response', (response) => {
    if (response.status() >= 400 || !response.url().startsWith(baseURL!))
      errors.push(`HTTP ${response.status()} ${response.url()} on ${page.url()}`)
  })
  const activate = (el: Locator) => (hasTouch ? el.tap() : el.press('Enter'))
  const button = (name: string | RegExp) => page.getByRole('button', { name })
  const year3 = page.getByRole('heading', { name: 'Year 3', exact: true })
  const tonnes = page.getByRole('textbox', { name: 'Tonnes to transfer' })
  const transfer = async (amount: string) => {
    await tonnes.fill(amount)
    await tonnes.press('Enter')
  }
  const download = async (decimal: string) => {
    await activate(button('Export CSV'))
    const format = page.getByRole('combobox', { name: 'Excel number format' })
    await expect(format).toHaveValue('.')
    if (decimal === ',') await format.selectOption(',')
    const event = page.waitForEvent('download')
    await activate(button('Download CSV'))
    const file = await event
    expect(file.suggestedFilename()).toBe(
      'miningly-ab-5y-decimal-' + (decimal === ',' ? 'comma' : 'point') + '.csv',
    )
    return readFile(await file.path(), 'utf8')
  }

  async function checkLogo() {
    const logo = page.locator('header .brand img')
    await expect(logo).toHaveJSProperty('src', icon)
    await logo.evaluate((img: HTMLImageElement) => img.decode())
    await expect.poll(() => pendingIcons.size, { message: 'Pending SVG requests' }).toBe(0)
  }
  expect((await page.goto('./'))?.status()).toBe(200)
  await expect(page.locator('link[rel="icon"]')).toHaveJSProperty('href', icon)
  await expect(page.getByRole('link', { name: 'Open Planner' })).toBeVisible()
  await page.locator('.pit-map img').evaluate((img: HTMLImageElement) => img.decode())
  await checkLogo()
  expect((await page.goto('planner?year=3'))?.status()).toBe(200)
  await expect(year3).toBeVisible()
  await checkLogo()
  expect((await page.reload())?.status()).toBe(200)
  await expect(year3).toBeVisible()
  await checkLogo()
  await expect(page.locator('.cash-flow strong')).toHaveText('44.00 million USD')
  await activate(page.getByRole('link', { name: 'Miningly · Home' }))
  await expect(page).toHaveURL('./?year=3')
  // The URL can change while Planner still shows Year 3 in its chart and schedule.
  const homeYears = page.getByRole('group', { name: 'Choose operating year' })
  await expect(homeYears.getByRole('button', { name: 'Year 3', exact: true })).toHaveAttribute(
    'aria-pressed',
    'true',
  )
  await expect
    .poll(() => page.locator('.pit-map img').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await checkLogo()
  await activate(page.getByRole('link', { name: 'Open Planner' }))
  await expect(page).toHaveURL('planner?year=3')
  await activate(button(/Create B from A/))
  await transfer('400000')
  await expect(page.locator('.scenario-values')).toContainText('+2,875,705.21 USD')
  await activate(button('Compare by year'))
  await expect(page.locator('.compare-summary')).toContainText('12.72 million USD 3 years earlier')
  await page.keyboard.press('Escape')
  expect(await download('.')).toBe(
    await readFile('examples/miningly-ab-5y-decimal-point.csv', 'utf8'),
  )
  expect(await download(',')).toBe(
    await readFile('examples/miningly-ab-5y-decimal-comma.csv', 'utf8'),
  )
  await transfer('600000')
  const capacity = page.getByRole('group', { name: 'B capacity in Year 1' })
  await expect(capacity).toContainText('Mine at capacity')
  await transfer('700000')
  await checkLogo()
  await page.reload()
  await expect(year3).toBeVisible()
  await checkLogo()
  await expect(tonnes).toHaveValue('700,000')
  await expect(capacity).toContainText('Mine capacity exceeded by 100,000 t')
  await expect(capacity).toContainText('Plant has 100,000 t')
  const csv = await download('.')
  expect(csv).toContain('B,Mine capacity excess,t,,100000,0,0,0,0,100000,')
  expect(csv).toContain('B,Plant capacity excess,t,,0,0,0,0,0,0,')
  const saved = () => page.evaluate(() => localStorage.getItem('miningly.project'))
  const before = await saved()
  expect(before).toBeTruthy()
  await activate(page.getByRole('link', { name: 'Miningly · Home' }))
  await expect(page.getByRole('link', { name: 'Resume my plan' })).toBeVisible()
  await activate(page.getByRole('link', { name: 'Try the sample' }))
  await expect(page).toHaveURL('planner?demo=timing&tonnes=400000&year=3')
  await expect(tonnes).toHaveValue('400,000')
  await transfer('600000')
  await checkLogo()
  expect((await page.reload())?.status()).toBe(200)
  await expect(year3).toBeVisible()
  await expect(tonnes).toHaveValue('400,000')
  await checkLogo()
  expect(await saved()).toBe(before)
  await activate(page.getByRole('link', { name: 'Miningly · Home' }))
  await activate(page.getByRole('link', { name: 'Read the case study' }))
  await expect(page).toHaveURL('case-study/?demo=timing&tonnes=400000&year=3')
  await expect(page.getByRole('article')).toContainText('+2,875,705.21 USD')
  await checkLogo()
  expect((await page.reload())?.status()).toBe(200)
  await expect(page.getByRole('heading', { name: 'About this project' })).toBeVisible()
  await expect(page.getByRole('article')).toContainText('1,755,371.90 USD')
  await activate(button(/^5%$/))
  await expect(page.getByRole('status')).toContainText('18,031.29 USD')
  await expect(page.getByRole('link', { name: 'Try this case' })).toHaveJSProperty(
    'href',
    new URL('planner?demo=timing&tonnes=600000&year=3', baseURL).href,
  )
  await checkLogo()
  await activate(page.getByRole('link', { name: 'Scenario B' }))
  await expect(page).toHaveURL('planner?demo=timing&tonnes=400000&year=3')
  await expect(year3).toBeVisible()
  await expect(tonnes).toHaveValue('400,000')
  await activate(button('Compare by year'))
  await activate(button(/Exercise/))
  const equal = page.getByRole('radio', { name: 'Equal' })
  if (hasTouch) await equal.tap()
  else await equal.press('Space')
  await activate(button(/Try a 0% discount rate/))
  await expect(page.locator('.discount-trial tbody td')).toHaveText([
    '17,812,255.75',
    '59,480,000.00',
    '20,687,960.96',
    '59,480,000.00',
  ])
  await page.keyboard.press('Escape')
  // The 0% exercise is a preview. The sample report must still use 10%.
  expect(await download('.')).toBe(
    await readFile('examples/miningly-ab-5y-decimal-point.csv', 'utf8'),
  )
  await activate(button('Find best transfer'))
  const search = page.getByRole('dialog', { name: 'Find best transfer' })
  await expect(search).toContainText('+4,313,557.82 USD')
  await expect(search).toContainText('60,174.73 USD')
  await activate(button('Test sensitivity'))
  const sensitivity = page.getByRole('dialog', { name: /When does the preferred/ })
  await expect(sensitivity).toContainText('6.6452%')
  await activate(button('Copper price'))
  await expect(sensitivity).toContainText('-6,455,201.40')
  await page.keyboard.press('Escape')
  await expect(button('Test sensitivity')).toBeFocused()
  await activate(search.getByRole('button', { name: /Y5 → Y1/ }))
  await expect(search.getByRole('region', { name: 'Pair details' })).toContainText('24.60 USD/t')
  await page.keyboard.press('Escape')
  await expect(button('Find best transfer')).toBeFocused()
  await expect(page).toHaveURL('planner?demo=timing&tonnes=400000&year=3')
  await expect(tonnes).toHaveValue('400,000')
  expect(await saved()).toBe(before)
  await checkLogo()
  await activate(button('Find best transfer'))
  await activate(button('Apply to B'))
  await activate(button('Replace B'))
  await expect(tonnes).toHaveValue('600,000')
  await expect(page.locator('.scenario-values')).toContainText('+4,313,557.82 USD')
  await activate(button('Undo'))
  await expect(tonnes).toHaveValue('400,000')
  expect(await saved()).toBe(before)
  expect(errors).toEqual([])
})

test('Pages · direct sequencing link and reload retain the strategy, year and selected ore', async ({
  page,
  hasTouch,
}) => {
  const link = 'sequencing-lab/?year=2&first=WH&package=H'
  expect((await page.goto(link))?.status()).toBe(200)
  const detail = page.getByRole('status')
  await expect(detail).toContainText('Available at the start of Year 2. Mined this year.')
  const wm = page.getByRole('button', { name: 'WM first' })
  if (hasTouch) await wm.tap()
  else await wm.press('Enter')
  await expect(detail).toContainText('Covered at the start of Year 2. Strip WH first.')
  await expect(page).toHaveURL('sequencing-lab/?year=2&first=WM&package=H')
  expect((await page.reload())?.status()).toBe(200)
  await expect(detail).toContainText('Covered at the start of Year 2. Strip WH first.')
  const inspect = page.getByRole('button', { name: /Inspect Year 2 · M under WM/ })
  if (hasTouch) await inspect.tap()
  else await inspect.press('Enter')
  const dialog = page.getByRole('dialog', { name: 'Year 2 · M is blocked' })
  await expect(dialog).toContainText('Stripping in the same year is too late.')
  await dialog.getByRole('button', { name: 'Close' }).click()
  await expect(inspect).toBeFocused()
  await expect(page).toHaveURL('sequencing-lab/?year=2&first=WM&package=H')
  expect(await page.evaluate(() => localStorage.getItem('miningly.project'))).toBeNull()
})

test('Pages · reload the access article and follow its Year 2 section', async ({ page }) => {
  expect((await page.goto('access-study/'))?.status()).toBe(200)
  await expect(page.getByRole('heading', { name: 'Why strip more waste in Year 1?' })).toBeVisible()
  expect((await page.reload())?.status()).toBe(200)
  await expect(page.getByRole('article')).toContainText('1,188,730.28 USD')
  await expect(page.getByRole('link', { name: 'Study 1 · Timing' })).toHaveAttribute(
    'href',
    '/Miningly/case-study/',
  )
  await page.getByRole('link', { name: 'Lab · H available' }).click()
  await expect(page).toHaveURL('sequencing-lab/?year=2&first=WH&package=H')
  await expect(page.getByRole('status')).toContainText('WH was stripped in Year 1')
})

test('Pages · old deep links and Study 2 survive directory redirects and reload with v1 intact', async ({
  page,
}) => {
  const raw = await readFile('tests/fixtures/day15-v1.json', 'utf8')
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  await page.goto('./')
  await page.evaluate((save) => localStorage.setItem('miningly.project', save), raw)
  const keep = async () => {
    expect(await page.evaluate(() => localStorage.getItem('miningly.project'))).toBe(raw)
  }
  for (const [path, query, target, text] of [
    ['case-study', '#method', '#method', ''],
    ['case-study', '#inputs', '#inputs', ''],
    ['planner', '?demo=timing&tonnes=600000&year=1', '.scenario-values', '+4,313,557.82 USD'],
    ['access-study', '', 'article', '462,058.60 USD'],
    ['sequencing-lab', '?year=2&first=WH&package=H', '[role=status]', 'WH was stripped in Year 1'],
  ]) {
    const canonical = path + '/' + query
    expect((await page.goto(path + query))?.status()).toBe(200)
    for (const reload of [false, true]) {
      if (reload) expect((await page.reload())?.status()).toBe(200)
      await expect(page).toHaveURL(canonical)
      const content = page.locator(target)
      if (text) await expect(content).toContainText(text)
      else {
        await expect(content).toBeFocused()
        await expect(content).toBeInViewport()
      }
      await keep()
    }
  }
  expect((await page.goto('planner/?year=3'))?.status()).toBe(200)
  await expect(page.getByRole('heading', { name: 'Year 3', exact: true })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Tonnes to transfer' })).toHaveValue('400,000')
  await keep()
  expect(errors).toEqual([])
})
