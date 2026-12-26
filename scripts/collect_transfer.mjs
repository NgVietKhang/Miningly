// Capture the actual Planner results. The request contains trial inputs only.
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { join } from 'node:path'
import { chromium } from '@playwright/test'
import { build, createServer, preview } from 'vite'

const folder = process.argv[2]
const trials = JSON.parse(readFileSync(0, 'utf8'))

async function captureDomain() {
  // Use Vite's own TypeScript and ?raw loaders for the built-in sample.
  const vite = await createServer({
    logLevel: 'error',
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  })
  try {
    const { sampleProject } = await vite.ssrLoadModule('/src/data/sample.ts')
    const { sensitivity } = await vite.ssrLoadModule('/src/data/sensitivity.ts')
    const { bestTransfer } = await vite.ssrLoadModule('/src/domain/bestTransfer.ts')
    const { transferOre } = await vite.ssrLoadModule('/src/domain/transfer.ts')
    const { calculateProject } = await vite.ssrLoadModule('/src/domain/production.ts')
    const study = sensitivity(sampleProject, false)
    if (!study.ok) throw Error(JSON.stringify(study))

    function evaluate(project, move) {
      const result = transferOre(project.schedule, move)
      if (!result.ok) throw Error(result.message)
      return calculateProject({ ...project, schedule: result.schedule })
    }

    const cases = trials.map(({ rate, price, downloads }) => {
      const project = {
        ...sampleProject,
        assumptions: {
          ...sampleProject.assumptions,
          discount_rate_pct: rate,
          cu_price_usd_per_t: price,
        },
      }
      const search = bestTransfer(project)
      if (!search.ok) throw Error(JSON.stringify(search))
      const plans = { A: calculateProject(project) }
      for (const move of search.ranked) {
        if (move.kind === 'transfer')
          plans[move.fromYear + '-' + move.toYear] = evaluate(project, move)
      }
      return { search, plans, manual: downloads.map((move) => evaluate(project, move)) }
    })
    const { tinyProject } = await vite.ssrLoadModule('/tests/fixtures/tinyProject.ts')
    const tiny = [0, 5, 10].flatMap((rate) =>
      Array.from({ length: 32 }, (_, mask) => {
        const project = tinyProject(mask, rate)
        return { project, search: bestTransfer(project) }
      }),
    )
    writeFileSync(join(folder, 'domain.json'), JSON.stringify({ study, cases, tiny }))
  } finally {
    await vite.close()
  }
}

async function download(page, url, trial, move, prefix) {
  const button = (name) => page.getByRole('button', { name, exact: true })
  await page.goto(url + 'planner?demo=timing&tonnes=0&year=1')
  await button('Assumptions').click()
  await page.getByRole('textbox', { name: /Copper price/ }).fill(String(trial.price))
  await page.getByRole('textbox', { name: /Real discount rate/ }).fill(String(trial.rate))
  await page.keyboard.press('Escape')
  // Change target first so Y1 can also be selected as a source.
  await page.getByRole('combobox', { name: 'Target year' }).selectOption(String(move.toYear))
  await page.getByRole('combobox', { name: 'Source year' }).selectOption(String(move.fromYear))
  const input = page.getByRole('textbox', { name: 'Tonnes to transfer' })
  await input.fill(String(move.tonnes))
  await input.press('Enter')
  for (const [format, decimal] of [
    ['point', '.'],
    ['comma', ','],
  ]) {
    await button('Export CSV').click()
    await page.getByRole('combobox', { name: 'Excel number format' }).selectOption(decimal)
    const file = page.waitForEvent('download')
    await button('Download CSV').click()
    await (await file).saveAs(join(folder, prefix + '-' + format + '.csv'))
  }
}

const config = { logLevel: 'error', build: { outDir: join(folder, 'dist') } }
// Build first. Starting Vite in middleware mode first sets NODE_ENV to development.
await build(config)
await captureDomain()
const server = await preview({ ...config, preview: { host: '127.0.0.1', port: 0, open: false } })
try {
  const executablePath =
    process.env.CHROMIUM_PATH ?? (existsSync('/usr/bin/chromium') ? '/usr/bin/chromium' : undefined)
  const browser = await chromium.launch({ executablePath })
  try {
    const url = server.resolvedUrls.local[0]
    const jobs = trials.flatMap((trial, i) =>
      trial.downloads.map((move, j) => ({ trial, move, prefix: i + '-' + j })),
    )
    // Bound concurrency and start each trial from a fresh demo navigation.
    async function worker() {
      const page = await browser.newPage({ reducedMotion: 'reduce' })
      while (jobs.length) {
        const { trial, move, prefix } = jobs.shift()
        await download(page, url, trial, move, prefix)
      }
    }
    await Promise.all([worker(), worker(), worker()])
  } finally {
    await browser.close()
  }
} finally {
  await server.close()
}
