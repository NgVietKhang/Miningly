import { checkAccessibility } from './accessibility'
import { expect, test } from '@playwright/test'

test('bản demo mở trực tiếp Planner, tải lại và giữ năm qua hai trang', async ({
  page,
  request,
  baseURL,
  hasTouch,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('requestfailed', (req) => errors.push(req.url()))
  page.on('response', (res) => {
    if (res.status() >= 400 || new URL(res.url()).origin !== baseURL) errors.push(res.url())
  })

  const index = await request.get('/index.html')
  expect(index.status()).toBe(200)
  const direct = await page.goto('/planner?year=3')
  expect(direct?.status()).toBe(200)
  expect(await direct?.text()).toBe(await index.text())
  await expect(page.locator('html')).toHaveAttribute('lang', 'en')
  await expect(page.locator('meta[name="description"]')).toHaveAttribute(
    'content',
    /five-year open-pit mine plan with synthetic data/,
  )
  await expect(page).toHaveTitle('Planner · An Son Copper Mine · Synthetic data | Miningly')
  const year = page.getByRole('heading', { name: 'Year 3', exact: true })
  await expect(year).toBeVisible()
  await page.reload()
  await expect(year).toBeVisible()
  await expect(page.locator('.cash-flow strong')).toHaveText('44.00 million USD')

  async function follow(name: string) {
    const link = page.getByRole('link', { name })
    if (hasTouch) await link.tap()
    else await link.press('Enter')
  }

  await follow('Miningly · Home')
  await expect(page).toHaveURL('/?year=3')
  await expect(page).toHaveTitle('Miningly · Mine planning')
  await expect(page.getByRole('button', { pressed: true })).toHaveText('Year 3')
  await expect
    .poll(() => page.locator('.pit-map img').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await follow('Try the sample')
  await expect(page).toHaveURL('/planner?demo=timing&tonnes=400000&year=3')
  await expect(year).toBeVisible()
  await page.goto('/sai/duong-dan')
  await expect(page).toHaveTitle('Page not found | Miningly')
  await expect(page.getByRole('heading', { name: 'Page not found' })).toBeVisible()
  await page.getByRole('link', { name: 'Back to home' }).press('Enter')
  await expect(page).toHaveURL('/')
  await expect(page.getByRole('link', { name: 'Try the sample' })).toBeVisible()
  await page.evaluate(() => document.fonts.ready)
  expect(errors).toEqual([])
})

test('tài nguyên thiếu trả 404, không trả HTML hay mã nguồn', async ({ request }) => {
  for (const path of ['/assets/missing.js?v=1', '/missing.css', '/demo.mjs', '/.env']) {
    expect((await request.get(path)).status()).toBe(404)
  }
  const licenses = await request.get('/licenses.txt')
  expect(await licenses.text()).toContain('SIL OPEN FONT LICENSE')
})

test('reload the same trial after the application script fails', async ({ page }) => {
  await page.route('**/assets/*.js', (route) => route.abort(), { times: 1 })
  const path = '/planner?demo=timing&tonnes=600000&year=3'
  await page.goto(path)
  await expect(page.getByRole('heading', { name: 'Miningly could not load' })).toBeVisible()
  await checkAccessibility(page)
  await page.getByRole('button', { name: 'Reload page' }).press('Enter')
  await expect(page.getByRole('heading', { name: 'Year 3', exact: true })).toBeVisible()
  await expect(page.getByRole('textbox', { name: 'Tonnes to transfer' })).toHaveValue('600,000')
  await expect(page).toHaveURL(path)
})

test('mine terms and sample remain usable without images or fonts', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' })
  await page.route(/\.(webp|svg|woff2?)$/, (route) => route.abort())
  await page.goto('/')
  const terms = page.getByRole('region', { name: 'Open-pit mine terms' })
  await expect(terms).toContainText('Mine illustration unavailable')
  await checkAccessibility(page)
  expect(await page.evaluate(() => document.getAnimations().length)).toBe(0)
  for (const name of ['Bench', 'Haul road', 'Pit floor']) {
    const trigger = terms.getByRole('button', { name })
    await trigger.press('Enter')
    await expect(page.getByRole('dialog', { name })).toBeVisible()
    await page.keyboard.press('Escape')
    await expect(trigger).toBeFocused()
  }
  await page.getByRole('link', { name: 'Try the sample' }).press('Enter')
  await expect(page.locator('.scenario-values')).toContainText('+2,875,705.21 USD')
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true)
})

test('Home defers Study 2 and a failed lab download can retry the same selection', async ({
  page,
}) => {
  const scripts: string[] = []
  page.on('request', (request) => {
    if (request.resourceType() === 'script') scripts.push(request.url())
  })
  await page.goto('/')
  const menu = page.getByRole('button', { name: 'Open menu' })
  if (await menu.isVisible()) await menu.press('Enter')
  const lab = page.getByRole('link', { name: 'Sequencing lab', exact: true })
  await expect(lab).toBeVisible()
  expect(scripts).toHaveLength(1)
  await page.route('**/assets/*.js', (route) => route.abort())
  await lab.press('Enter')
  await expect(page.getByRole('heading', { name: 'Study 2 could not load' })).toBeVisible()
  await expect(page).toHaveURL('/sequencing-lab/')
  await page.unroute('**/assets/*.js')
  await page.getByRole('button', { name: 'Reload page' }).press('Enter')
  await expect(page.getByRole('table', { name: /Package access/ })).toBeVisible()
  await expect(page).toHaveURL('/sequencing-lab/')
})

test('Home keeps the sample section in view on direct visits and reload', async ({ page }) => {
  await page.goto('/?year=3#mo-mau')
  for (const reload of [false, true]) {
    if (reload) await page.reload()
    await expect(page.locator('#sample-name')).toBeInViewport()
    await expect(page.getByRole('button', { name: 'Year 3', exact: true })).toHaveAttribute(
      'aria-pressed',
      'true',
    )
  }
})
