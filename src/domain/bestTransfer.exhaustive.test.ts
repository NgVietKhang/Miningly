import { expect, it } from 'vitest'
import { bestTransfer } from './bestTransfer'
import type { MineProject } from './project'

// Independent oracle. Move metal and ore directly, then price the entire schedule.
// No endpoint bound, weighted grade, discount spread or Planner valuation helpers.
function value(a: MineProject, fromYear: number, toYear: number, tonnes: number) {
  const p = a.assumptions
  const source = a.schedule[fromYear - 1]
  let npv = -p.initial_capex_usd
  for (const row of a.schedule) {
    const change = row.year === fromYear ? -tonnes : row.year === toYear ? tonnes : 0
    const ore = row.ore_t + change
    const material = ore + row.waste_t
    if (ore < 0 || ore > p.plant_capacity_t_per_year || material > p.mining_capacity_t_per_year)
      return null
    const metal = (row.ore_t * row.cu_grade_pct + change * source.cu_grade_pct) / 100
    const revenue = ((metal * p.cu_recovery_pct) / 100) * p.cu_price_usd_per_t
    const cash =
      revenue -
      material * p.mining_cost_usd_per_t_moved -
      ore * p.processing_cost_usd_per_t_ore -
      p.fixed_cost_usd_per_year -
      (row.year === 5 ? p.closure_cost_usd : 0)
    npv += cash / (1 + p.discount_rate_pct / 100) ** row.year
  }
  return npv
}

function tinyProject(mask: number, rate: number): MineProject {
  // Independently toggle the ore amount in each of five years (32 schedules).
  return {
    name: 'Synthetic five-year schedule',
    schedule: [0, 0.713456789, 0.09, 0.8, 0.55].map((cu_grade_pct, i) => ({
      year: i + 1,
      ore_t: mask & (1 << i) ? [5, 4, 3, 5, 4][i] : [1, 0, 2, 1, 0][i],
      waste_t: [1, 3, 2, 0, 2][i],
      cu_grade_pct,
    })),
    assumptions: {
      mining_capacity_t_per_year: 7.75,
      plant_capacity_t_per_year: 5.25,
      cu_recovery_pct: 87,
      cu_price_usd_per_t: 7500,
      mining_cost_usd_per_t_moved: 3,
      processing_cost_usd_per_t_ore: 12,
      fixed_cost_usd_per_year: 7,
      initial_capex_usd: 173,
      closure_cost_usd: 9,
      discount_rate_pct: rate,
    },
  }
}

it.each([0, 5, 10])('matches every whole-tonne search on 32 schedules at %s%%', (rate) => {
  for (let mask = 0; mask < 32; mask++) {
    const a = tinyProject(mask, rate)
    const result = bestTransfer(a)
    if (!result.ok) throw new Error(JSON.stringify(result))
    const { ranked, blocked, best } = result
    expect(ranked.length + blocked.length).toBe(21)
    const baseline = value(a, 1, 2, 0)!
    expect(result.baseline.npvUsd).toBeCloseTo(baseline, 10)
    let maximum = baseline

    for (const source of a.schedule) {
      for (const target of a.schedule) {
        const from = source.year
        const to = target.year
        if (from === to) continue
        let last = 0
        let endpoint = baseline
        let pairMaximum = baseline
        for (let x = 1; x <= source.ore_t; x++) {
          const npv = value(a, from, to, x)
          if (npv === null) continue
          last = x
          endpoint = npv
          pairMaximum = Math.max(pairMaximum, npv)
        }
        maximum = Math.max(maximum, pairMaximum)
        if (last === 0) {
          expect(blocked.some((c) => c.fromYear === from && c.toYear === to)).toBe(true)
          continue
        }
        const candidate = ranked.find(
          (c) => c.kind === 'transfer' && c.fromYear === from && c.toYear === to,
        )!
        expect(candidate.tonnes).toBe(last)
        expect(candidate.npvUsd).toBeCloseTo(endpoint, 10)
        expect(candidate.deltaNpvUsd).toBeCloseTo(endpoint - baseline, 10)
        expect(Math.max(baseline, candidate.npvUsd)).toBeCloseTo(pairMaximum, 10)
      }
    }
    expect(best.npvUsd).toBeCloseTo(maximum, 10)
    if (rate === 0) expect(best).toBe(result.baseline)
  }
})
