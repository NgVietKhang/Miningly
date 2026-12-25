import { readFile } from 'node:fs/promises'
import { expect, test, type Locator } from '@playwright/test'

test('Pages · tải lại năm 3, chuyển quặng, lưu B và tải báo cáo', async ({
  page,
  baseURL,
  hasTouch,
}) => {
  const errors: string[] = []
  page.on('pageerror', (error) => errors.push(error.message))
  page.on('console', (message) => {
    if (message.type() === 'error') errors.push(message.text())
  })
  page.on('requestfailed', (request) => errors.push(request.url()))
  page.on('response', (response) => {
    if (response.status() >= 400 || !response.url().startsWith(baseURL!))
      errors.push(response.url())
  })
  const activate = (el: Locator) => (hasTouch ? el.tap() : el.press('Enter'))
  const button = (name: string | RegExp) => page.getByRole('button', { name })
  const year3 = page.getByRole('heading', { name: 'Năm 3', exact: true })
  const tonnes = page.getByRole('textbox', { name: 'Số tấn chuyển' })
  const transfer = async (amount: string) => {
    await tonnes.fill(amount)
    await tonnes.press('Enter')
  }
  const download = async (decimal: string) => {
    await activate(button('Xuất CSV'))
    await page.getByRole('dialog').getByRole('combobox').selectOption(decimal)
    const event = page.waitForEvent('download')
    await activate(button('Tải CSV'))
    const file = await event
    expect(file.suggestedFilename()).toBe(
      'miningly-ab-5y-' + (decimal === ',' ? 'vi' : 'en') + '.csv',
    )
    return readFile(await file.path(), 'utf8')
  }

  const logo = page.locator('header .brand img')
  expect((await page.goto('./'))?.status()).toBe(200)
  await expect(page.getByRole('link', { name: 'Mở mỏ mẫu' })).toBeVisible()
  await page.locator('.pit-map img').evaluate((img: HTMLImageElement) => img.decode())
  await logo.evaluate((img: HTMLImageElement) => img.decode())
  expect((await page.goto('planner?year=3'))?.status()).toBe(200)
  await expect(year3).toBeVisible()
  await logo.evaluate((img: HTMLImageElement) => img.decode())
  expect((await page.reload())?.status()).toBe(200)
  await expect(year3).toBeVisible()
  await logo.evaluate((img: HTMLImageElement) => img.decode())
  await expect(page.locator('.cash-flow strong')).toHaveText('44,00 triệu USD')
  await activate(page.getByRole('link', { name: 'Miningly · Trang chủ' }))
  await expect(page).toHaveURL('./?year=3')
  await expect(button('Năm 3')).toHaveAttribute('aria-pressed', 'true')
  await expect
    .poll(() => page.locator('.pit-map img').evaluate((img: HTMLImageElement) => img.naturalWidth))
    .toBeGreaterThan(0)
  await activate(page.getByRole('link', { name: 'Mở mỏ mẫu' }))
  await expect(page).toHaveURL('planner?year=3')
  await activate(button(/Tạo B từ A/))
  await transfer('400000')
  await expect(page.locator('.scenario-values')).toContainText('+2.875.705,21 USD')
  await activate(button('So sánh theo năm'))
  await expect(page.locator('.compare-summary')).toContainText('12,72 triệu USD sớm hơn 3 năm')
  await page.keyboard.press('Escape')
  expect(await download(',')).toBe(await readFile('examples/miningly-ab-5y-vi.csv', 'utf8'))
  await transfer('600000')
  const capacity = page.getByRole('group', { name: 'Công suất B năm 1' })
  await expect(capacity).toContainText('Mỏ chạm ngưỡng')
  await transfer('700000')
  await page.reload()
  await expect(year3).toBeVisible()
  await expect(tonnes).toHaveValue('700.000')
  await expect(capacity).toContainText('Mỏ vượt 100.000 t')
  await expect(capacity).toContainText('Tuyển còn 100.000 t')
  const csv = await download('.')
  expect(csv).toContain('B,Vượt công suất mỏ,t,,100000,0,0,0,0,100000,')
  expect(csv).toContain('B,Vượt công suất tuyển,t,,0,0,0,0,0,0,')
  expect(errors).toEqual([])
})
