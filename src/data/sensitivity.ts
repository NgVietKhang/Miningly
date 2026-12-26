import { bestTransfer, type TransferCandidate, type TransferSearch } from '../domain/bestTransfer'
import type { EconomicAssumptions, MineProject } from '../domain/project'
import type { Move } from './applyTransfer'
import { sampleProject } from './sample'

export function hasSampleSchedule({ schedule }: MineProject) {
  return (
    schedule.length === sampleProject.schedule.length &&
    schedule.every((row, i) => {
      const reference = sampleProject.schedule[i]
      return (
        row.year === reference.year &&
        row.ore_t === reference.ore_t &&
        row.waste_t === reference.waste_t &&
        row.cu_grade_pct === reference.cu_grade_pct
      )
    })
  )
}

function matchesStudy(project: MineProject) {
  const keys = Object.keys(sampleProject.assumptions) as (keyof EconomicAssumptions)[]
  return (
    hasSampleSchedule(project) &&
    keys.every(
      (key) =>
        key === 'discount_rate_pct' || project.assumptions[key] === sampleProject.assumptions[key],
    )
  )
}

// After removing the root at zero, q³ + q² + q increases strictly for q > 1.
function positiveCrossoverPct() {
  let low = 1
  let high = 1.15
  for (let i = 0; i < 50; i++) {
    const q = (low + high) / 2
    if (q ** 3 + q ** 2 + q < 24.6 / 7.2) low = q
    else high = q
  }
  return ((low + high) / 2 - 1) * 100
}

export interface TrialRow {
  rate: number
  price: number
  baseline: TransferCandidate
  fixed: Move[]
  best: TransferCandidate
}

type Study = {
  ok: true
  rates: TrialRow[]
  prices: TrialRow[]
  curve: TrialRow[]
  crossing?: TrialRow[]
}

type Failure = Extract<TransferSearch, { ok: false }>

// Only price and discounting vary. Each pair's whole-tonne bound is therefore
// constant. Look up that exact endpoint in each search, regardless of its rank.
export function sensitivity(project: MineProject, imported: boolean): Study | Failure {
  const price = project.assumptions.cu_price_usd_per_t
  function search(discount_rate_pct: number, cu_price_usd_per_t: number) {
    return bestTransfer({
      ...project,
      assumptions: { ...project.assumptions, discount_rate_pct, cu_price_usd_per_t },
    })
  }
  if (project.assumptions.discount_rate_pct !== 10) {
    const current = bestTransfer(project)
    if (!current.ok) return current
  }
  const reference = search(10, price)
  if (!reference.ok) return reference
  const routes = reference.ranked.filter((c): c is Move => c.kind === 'transfer').slice(0, 2)
  const sample =
    !imported &&
    matchesStudy(project) &&
    routes.length === 2 &&
    routes.every(
      (move, i) => move.fromYear === i + 4 && move.toYear === 1 && move.tonnes === 600000,
    )
  const curve: TrialRow[] = []
  const prices: TrialRow[] = []
  const crossing: TrialRow[] = []
  // Sample at half-point intervals so a straight chord from 5% to 10%
  // cannot suggest a spurious crossover. The table keeps the four study rates.
  const rates = Array.from({ length: 31 }, (_, i) => i / 2)
  const trials = [
    ...rates.map((rate) => ({ rate, price, rows: curve })),
    ...[7200, 8000, 9500].map((price) => ({ rate: 10, price, rows: prices })),
    ...(sample
      ? [6.64, positiveCrossoverPct(), 6.65, 6.6452].map((rate) => ({
          rate,
          price,
          rows: crossing,
        }))
      : []),
  ]
  for (const trial of trials) {
    const result =
      trial.rate === 10 && trial.price === price ? reference : search(trial.rate, trial.price)
    if (!result.ok) return result
    const fixed: Move[] = []
    for (const route of routes) {
      const match = result.ranked.find(
        (c) =>
          c.kind === 'transfer' &&
          c.fromYear === route.fromYear &&
          c.toYear === route.toYear &&
          c.tonnes === route.tonnes,
      )
      if (match?.kind !== 'transfer')
        return {
          ok: false,
          reason: 'invariant',
          message: 'A fixed transfer is no longer feasible.',
        }
      fixed.push(match)
    }
    trial.rows.push({
      rate: trial.rate,
      price: trial.price,
      baseline: result.baseline,
      fixed,
      best: result.best,
    })
  }
  return {
    ok: true,
    curve,
    rates: curve.filter((row) => row.rate % 5 === 0),
    prices,
    crossing: sample ? crossing : undefined,
  }
}
