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
