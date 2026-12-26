import {
  calculateProject,
  capacityUsage,
  type CalculatedProject,
  type CapacityViolation,
} from './production'
import { OPERATING_YEARS, type EconomicAssumptions, type MineProject } from './project'
import { oreTotals, transferOre } from './transfer'

export const tieUsd = 0.005
type Limit = 'source' | CapacityViolation['type']

interface Route {
  fromYear: number
  toYear: number
  // Each listed constraint prevents one more whole tonne. A fractional margin may remain.
  limiting: Limit[]
}

function annualMargins(project: CalculatedProject) {
  return project.schedule.map((row) => {
    const [mine, plant] = capacityUsage(row, project.assumptions)
    return { year: row.year, miningT: mine.marginT, plantT: plant.marginT }
  })
}

interface Valuation {
  tonnes: number
  npvUsd: number
  deltaNpvUsd: number
  margins: ReturnType<typeof annualMargins>
  tied: boolean
}

type Baseline = Valuation & { kind: 'unchanged' }
export type TransferCandidate =
  Baseline | (Valuation & Route & { kind: 'transfer'; marginUsdPerT: number })

export type TransferSearch =
  | {
      ok: true
      baseline: Baseline
      best: TransferCandidate
      ranked: TransferCandidate[]
      blocked: Route[]
    }
  | { ok: false; reason: 'invalid-input'; field: string; year?: number }
  | { ok: false; reason: 'over-capacity'; violations: readonly CapacityViolation[] }
  | { ok: false; reason: 'unsafe-number' | 'invariant'; message: string; route?: Route }

type Failure = Extract<TransferSearch, { ok: false }>

const ranges: Record<keyof EconomicAssumptions, 'capacity' | 'percent' | 'nonnegative'> = {
  mining_capacity_t_per_year: 'capacity',
  plant_capacity_t_per_year: 'capacity',
  cu_recovery_pct: 'percent',
  cu_price_usd_per_t: 'nonnegative',
  mining_cost_usd_per_t_moved: 'nonnegative',
  processing_cost_usd_per_t_ore: 'nonnegative',
  fixed_cost_usd_per_year: 'nonnegative',
  initial_capex_usd: 'nonnegative',
  closure_cost_usd: 'nonnegative',
  discount_rate_pct: 'nonnegative',
}

function validate(project: MineProject): Failure | undefined {
  if (!Array.isArray(project?.schedule) || project.schedule.length !== OPERATING_YEARS)
    return { ok: false, reason: 'invalid-input', field: 'schedule' }

  const years = new Set<number>()
  for (const row of project.schedule) {
    const year = row?.year
    if (!Number.isInteger(year) || year < 1 || year > OPERATING_YEARS || years.has(year))
      return { ok: false, reason: 'invalid-input', field: 'year' }
    years.add(year)
    for (const field of ['ore_t', 'waste_t'] as const) {
      if (!Number.isSafeInteger(row[field]) || row[field] < 0)
        return { ok: false, reason: 'invalid-input', field, year }
    }
    if (!Number.isFinite(row.cu_grade_pct) || row.cu_grade_pct < 0 || row.cu_grade_pct > 100)
      return { ok: false, reason: 'invalid-input', field: 'cu_grade_pct', year }
    if (!Number.isSafeInteger(row.ore_t + row.waste_t))
      return {
        ok: false,
        reason: 'unsafe-number',
        message: `Unsafe material total in Year ${year}.`,
      }
  }
  if (!Number.isSafeInteger(oreTotals(project.schedule).oreT))
    return { ok: false, reason: 'unsafe-number', message: 'Unsafe five-year ore total.' }

  for (const field of Object.keys(ranges) as (keyof EconomicAssumptions)[]) {
    const value = project.assumptions?.[field]
    if (
      !Number.isFinite(value) ||
      value < 0 ||
      value > Number.MAX_SAFE_INTEGER ||
      (ranges[field] === 'capacity' && value === 0) ||
      (ranges[field] === 'percent' && value > 100)
    )
      return { ok: false, reason: 'invalid-input', field }
  }
}

// Reject scales at which double precision cannot reliably resolve half a cent.
function safeMoney(value: number) {
  return Number.isFinite(value) && Math.abs(value) * Number.EPSILON <= tieUsd
}

function safeValuation(project: CalculatedProject) {
  return (
    safeMoney(project.npvUsd) &&
    safeMoney(project.yearZero.cashFlowUsd) &&
    project.schedule.every((row) =>
      [row.revenueUsd, row.operatingCostUsd, row.cashFlowUsd].every(safeMoney),
    )
  )
}

function rank(candidates: TransferCandidate[]) {
  // A is common to all alternatives. Compare raw gains to avoid subtracting large NPVs.
  const maximum = Math.max(...candidates.map((c) => c.deltaNpvUsd))
  const leaders = candidates.filter((c) => maximum - c.deltaNpvUsd <= tieUsd)
  if (leaders.length > 1) {
    for (const candidate of leaders) candidate.tied = true
  }

  return candidates.sort((a, b) => {
    if (a.tied !== b.tied) return a.tied ? -1 : 1
    if (!a.tied) return b.deltaNpvUsd - a.deltaNpvUsd
    if (a.kind === 'unchanged' || b.kind === 'unchanged') return a.tonnes - b.tonnes
    return a.tonnes - b.tonnes || a.fromYear - b.fromYear || a.toYear - b.toYear
  })
}

export function sourceMargin(gradePct: number, assumptions: EconomicAssumptions) {
  return (
    (gradePct / 100) * (assumptions.cu_recovery_pct / 100) * assumptions.cu_price_usd_per_t -
    assumptions.mining_cost_usd_per_t_moved -
    assumptions.processing_cost_usd_per_t_ore
  )
}

/**
 * Best single transfer under annual capacity limits.
 * Pass a validated numeric snapshot of A. Callers must block unresolved draft edits.
 * With fixed waste, immediate processing and constant recovery and unit costs, moving
 * x tonnes shifts x times the source margin between two years. Fixed costs, capital
 * and closure cancel. The gain is linear, so zero (A) or the largest feasible whole
 * tonnage wins each pair. Grade-dependent recovery or tiered costs could introduce
 * an interior optimum. Capacity alone cannot establish access to the ore.
 */
export function bestTransfer(project: MineProject): TransferSearch {
  const error = validate(project)
  if (error) return error
  const a = calculateProject(project)
  if (a.capacityViolations.length)
    return { ok: false, reason: 'over-capacity', violations: a.capacityViolations }
  if (!safeValuation(a))
    return { ok: false, reason: 'unsafe-number', message: 'Unsafe baseline valuation.' }

  const baseline: Baseline = {
    kind: 'unchanged',
    tonnes: 0,
    npvUsd: a.npvUsd,
    deltaNpvUsd: 0,
    margins: annualMargins(a),
    tied: false,
  }
  const candidates: TransferCandidate[] = [baseline]
  const blocked: Route[] = []
  const assumptions = a.assumptions
  const discount = (year: number) => (1 + assumptions.discount_rate_pct / 100) ** -year

  for (const source of a.schedule) {
    const fromYear = source.year
    const marginUsdPerT = sourceMargin(source.cu_grade_pct, assumptions)

    for (const { year: toYear, miningT, plantT } of baseline.margins) {
      if (fromYear === toYear) continue
      const tonnes = Math.floor(Math.min(source.ore_t, miningT, plantT))
      const limiting: Limit[] = []
      if (source.ore_t === tonnes) limiting.push('source')
      if (miningT - tonnes < 1) limiting.push('mining')
      if (plantT - tonnes < 1) limiting.push('plant')
      const route = { fromYear, toYear, limiting }
      if (tonnes === 0) {
        blocked.push(route)
        continue
      }

      // transferOre checks total ore and contained Cu after blending at source grade.
      const move = transferOre(project.schedule, { fromYear, toYear, tonnes })
      if (!move.ok) return { ok: false, reason: 'invariant', route, message: move.message }
      const b = calculateProject({ ...project, schedule: move.schedule })
      if (
        b.capacityViolations.length ||
        b.schedule.some((row, i) => row.waste_t !== a.schedule[i].waste_t)
      )
        return { ok: false, reason: 'invariant', route, message: 'Capacity or waste check failed.' }

      const deltaNpvUsd = tonnes * marginUsdPerT * (discount(toYear) - discount(fromYear))
      if (!safeValuation(b) || !safeMoney(deltaNpvUsd))
        return { ok: false, reason: 'unsafe-number', route, message: 'Unsafe transfer valuation.' }
      if (Math.abs(b.npvUsd - a.npvUsd - deltaNpvUsd) > tieUsd)
        return {
          ok: false,
          reason: 'invariant',
          route,
          message: 'The NPV change does not reconcile.',
        }
      candidates.push({
        kind: 'transfer',
        ...route,
        tonnes,
        marginUsdPerT,
        npvUsd: b.npvUsd,
        deltaNpvUsd,
        margins: annualMargins(b),
        tied: false,
      })
    }
  }

  const ranked = rank(candidates)
  return { ok: true, baseline, best: ranked[0], ranked, blocked }
}
