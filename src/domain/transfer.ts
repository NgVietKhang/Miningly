import { containedCopper } from './production'
import { OPERATING_YEARS, type AnnualPlan } from './project'

interface OreTransfer {
  fromYear: number
  toYear: number
  tonnes: unknown
}

type TransferResult =
  { ok: true; schedule: AnnualPlan[] } | { ok: false; field: keyof OreTransfer; message: string }

export function oreTotals(schedule: readonly AnnualPlan[]) {
  return {
    oreT: schedule.reduce((total, plan) => total + plan.ore_t, 0),
    containedCuT: schedule.reduce((total, plan) => total + containedCopper(plan), 0),
  }
}

// Always start from the schedule at the beginning of the gesture. Only commit a valid result.
export function transferOre(
  schedule: readonly AnnualPlan[],
  { fromYear, toYear, tonnes }: OreTransfer,
): TransferResult {
  // Copy only inputs, even if the caller passed a calculated schedule.
  const copy = schedule.map(({ year, ore_t, waste_t, cu_grade_pct }) => ({
    year,
    ore_t,
    waste_t,
    cu_grade_pct,
  }))
  function findYear(year: number) {
    if (Number.isInteger(year) && year >= 1 && year <= OPERATING_YEARS) {
      return copy.find((plan) => plan.year === year)
    }
  }

  const source = findYear(fromYear)
  const target = findYear(toYear)
  if (!source) return { ok: false, field: 'fromYear', message: 'Choose a source year from 1 to 5.' }
  if (!target) return { ok: false, field: 'toYear', message: 'Choose a target year from 1 to 5.' }
  if (fromYear === toYear) {
    return {
      ok: false,
      field: 'toYear',
      message: 'Choose a target year different from the source year.',
    }
  }
  if (typeof tonnes !== 'number' || !Number.isSafeInteger(tonnes) || tonnes < 0) {
    return { ok: false, field: 'tonnes', message: 'Transfer a nonnegative whole number of tonnes.' }
  }
  if (tonnes > source.ore_t) {
    return {
      ok: false,
      field: 'tonnes',
      message: 'The transfer exceeds the ore available in the source year.',
    }
  }
  if (tonnes === 0) return { ok: true, schedule: copy }

  const combined = target.ore_t + tonnes
  if (!Number.isSafeInteger(combined)) {
    return {
      ok: false,
      field: 'tonnes',
      message: 'The target year has too much ore for an accurate calculation.',
    }
  }
  if (target.ore_t === 0) {
    target.cu_grade_pct = source.cu_grade_pct
  } else if (target.cu_grade_pct !== source.cu_grade_pct) {
    target.cu_grade_pct =
      (target.ore_t * target.cu_grade_pct + tonnes * source.cu_grade_pct) / combined
  }
  target.ore_t = combined
  source.ore_t -= tonnes

  const before = oreTotals(schedule)
  const after = oreTotals(copy)
  // Allow only floating-point noise in the weighted grade and the five-year sum.
  const tolerance = 10 * Number.EPSILON * before.containedCuT
  if (
    after.oreT !== before.oreT ||
    Math.abs(after.containedCuT - before.containedCuT) > tolerance
  ) {
    return {
      ok: false,
      field: 'tonnes',
      message: 'The transfer failed to conserve total ore and contained copper.',
    }
  }
  return { ok: true, schedule: copy }
}
