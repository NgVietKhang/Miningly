import { describe, expect, it, vi } from 'vitest'
import { sampleProject } from '../data/sample'
import { bestTransfer } from './bestTransfer'
import { compareProjects } from './production'
import type { EconomicAssumptions, MineProject } from './project'
import * as transfer from './transfer'

function search(project = sampleProject) {
  const result = bestTransfer(project)
  if (!result.ok) throw new Error(JSON.stringify(result))
  return result
}

function sample(changes: Partial<EconomicAssumptions>) {
  return { ...sampleProject, assumptions: { ...sampleProject.assumptions, ...changes } }
}

function small(ore: number[], changes: Partial<EconomicAssumptions> = {}): MineProject {
  return {
    name: 'Synthetic schedule',
    assumptions: {
      ...sampleProject.assumptions,
      mining_capacity_t_per_year: 8,
      plant_capacity_t_per_year: 6,
      fixed_cost_usd_per_year: 4,
      initial_capex_usd: 120,
      closure_cost_usd: 8,
      ...changes,
    },
    schedule: ore.map((ore_t, i) => ({
      year: i + 1,
      ore_t,
      waste_t: 2,
      cu_grade_pct: sampleProject.schedule[i].cu_grade_pct,
    })),
  }
}

describe('Study 1 endpoints', () => {
  it('ranks the two Year 1 alternatives at 10% and retains losing endpoints', () => {
    const { baseline, best, ranked, blocked } = search()
    expect(baseline.npvUsd).toBeCloseTo(17_812_255.75)
    expect(baseline.margins[0]).toEqual({ year: 1, miningT: 600_000, plantT: 800_000 })
    expect(best).toMatchObject({
      kind: 'transfer',
      fromYear: 4,
      toYear: 1,
      tonnes: 600_000,
      limiting: ['mining'],
      tied: false,
    })
    expect(best.margins[0]).toEqual({ year: 1, miningT: 0, plantT: 200_000 })
    expect(best.npvUsd).toBeCloseTo(22_125_813.56)
    expect(best.deltaNpvUsd).toBeCloseTo(4_313_557.82)
    const next = ranked[1]
    expect(next).toMatchObject({ fromYear: 5, toYear: 1, tonnes: 600_000 })
    expect(next.npvUsd).toBeCloseTo(22_065_638.83)
    expect(next.deltaNpvUsd).toBeCloseTo(4_253_383.09)
    expect(best.deltaNpvUsd - next.deltaNpvUsd).toBeCloseTo(60_174.73)
    expect(ranked).toHaveLength(9)
    expect(ranked.at(-1)!.deltaNpvUsd).toBeLessThan(0)
    expect(blocked).toHaveLength(12)
    expect(blocked).toContainEqual({ fromYear: 1, toYear: 2, limiting: ['mining'] })
    expect(blocked).toContainEqual({ fromYear: 1, toYear: 3, limiting: ['plant'] })
  })

  it('uses the source margin and year-end discount factors without rounding', () => {
    for (const rate of [0, 5, 10]) {
      const { best, ranked, baseline } = search(sample({ discount_rate_pct: rate }))
      if (rate === 5) {
        expect(best).toMatchObject({ fromYear: 5, toYear: 1, tonnes: 600_000 })
        expect(best.deltaNpvUsd).toBeCloseTo(2_492_296.64)
      }
      if (rate === 0) {
        expect(best).toBe(baseline)
        expect(best.npvUsd).toBe(59_480_000)
        expect(ranked.every((c) => c.tied && c.deltaNpvUsd === 0)).toBe(true)
      }
      const q = 1 + rate / 100
      for (const c of ranked) {
        if (c.kind === 'unchanged') continue
        const margin = [31.8, 35.4, 28.2, 31.8, 24.6][c.fromYear - 1]
        const gain = c.tonnes * margin * (1 / q ** c.toYear - 1 / q ** c.fromYear)
        expect(c.marginUsdPerT).toBeCloseTo(margin, 12)
        expect(c.deltaNpvUsd).toBeCloseTo(gain, 7)
        expect(c.npvUsd).toBeCloseTo(baseline.npvUsd + gain, 7)
      }
    }
  })

  it('rebuilds each endpoint from frozen A and checks all five years against Planner', () => {
    const a = structuredClone(sampleProject)
    a.schedule.forEach(Object.freeze)
    Object.freeze(a.schedule)
    Object.freeze(a.assumptions)
    const { ranked } = search(Object.freeze(a))
    for (const c of ranked) {
      if (c.kind === 'unchanged') continue
      const move = transfer.transferOre(a.schedule, c)
      if (!move.ok) throw new Error(move.message)
      const { b, deltaNpvUsd } = compareProjects(a, move.schedule)
      expect(b.npvUsd).toBe(c.npvUsd)
      expect(deltaNpvUsd).toBeCloseTo(c.deltaNpvUsd, 7)
      expect(b.capacityViolations).toEqual([])
      expect(c.margins).toEqual(
        b.schedule.map((row) => ({
          year: row.year,
          miningT: 5_000_000 - row.movedT,
          plantT: 2_000_000 - row.ore_t,
        })),
      )
      expect(b.schedule.map((row) => row.waste_t)).toEqual(a.schedule.map((row) => row.waste_t))
      expect(transfer.oreTotals(b.schedule).oreT).toBe(8_000_000)
      expect(transfer.oreTotals(b.schedule).containedCuT).toBeCloseTo(50_900, 9)
      expect(b.schedule.reduce((sum, row) => sum + row.recoveredCuT, 0)).toBeCloseTo(45_810, 9)
      expect(b.totalCashFlowUsd).toBeCloseTo(59_480_000, 6)
    }
    expect(a).toEqual(sampleProject)
  })
})

describe('Whole-tonne constraints and signs', () => {
  it('defers zero-grade ore when bringing the expense forward would hurt NPV', () => {
    const a = small([4, 0, 0, 0, 0])
    a.schedule[0].cu_grade_pct = 0
    const { best, blocked } = search(a)
    expect(best).toMatchObject({
      fromYear: 1,
      toYear: 5,
      tonnes: 4,
      marginUsdPerT: -15,
      limiting: ['source'],
    })
    expect(best.deltaNpvUsd).toBeCloseTo(60 * (1 / 1.1 - 1 / 1.1 ** 5), 10)
    expect(blocked).toContainEqual({ fromYear: 5, toYear: 1, limiting: ['source'] })
  })

  it('retains A when every move loses money or all targets are full', () => {
    const losses = search(small([4, 0, 0, 0, 0]))
    expect(losses.best).toBe(losses.baseline)
    expect(losses.ranked.slice(1).every((c) => c.deltaNpvUsd < 0)).toBe(true)
    const full = search(small([6, 6, 6, 6, 6]))
    expect(full.ranked).toEqual([full.baseline])
    expect(full.best.tied).toBe(false)
    expect(full.blocked).toHaveLength(20)
    expect(full.blocked[0].limiting).toEqual(['mining', 'plant'])
  })

  it.each([
    [8, 6, 4, 0, 0, ['mining', 'plant']],
    [9, 6, 4, 1, 0, ['plant']],
    [7.75, 6, 3, 0.75, 1, ['mining']],
    [9, 5.25, 3, 2, 0.25, ['plant']],
  ] as const)(
    'uses mine %s and plant %s without a slider step',
    (mine, plant, tonnes, miningT, plantT, limiting) => {
      const a = small([2, 0, 0, 0, 5], {
        mining_capacity_t_per_year: mine,
        plant_capacity_t_per_year: plant,
      })
      for (const row of a.schedule.slice(1, 4)) row.waste_t = Math.floor(mine)
      const { best } = search(a)
      expect(best).toMatchObject({ fromYear: 5, toYear: 1, tonnes, limiting })
      expect(best.margins[0]).toEqual({ year: 1, miningT, plantT })
    },
  )
})

describe('Tie policy', () => {
  // Only Year 1 has space. At 100% discount the Y2 → Y1 discount spread is 0.25.
  function closeRace(ore: number[], grades: number[]) {
    const a = small(ore, {
      discount_rate_pct: 100,
      cu_price_usd_per_t: 100,
      cu_recovery_pct: 100,
      mining_cost_usd_per_t_moved: 0,
      processing_cost_usd_per_t_ore: 0,
    })
    for (const row of a.schedule.slice(1)) {
      row.waste_t = 8 - row.ore_t
      row.cu_grade_pct = grades[row.year - 2]
    }
    return search(a)
  }

  it('includes half a cent and compares directly to the maximum, never to a neighbor', () => {
    const tie = closeRace([0, 1, 0, 0, 0], [0.02, 0, 0, 0])
    expect(tie.ranked[1].deltaNpvUsd).toBe(0.005)
    expect(tie.best).toBe(tie.baseline)
    expect(tie.best.tied).toBe(true)
    const { best, ranked, baseline } = closeRace([0, 1, 2, 0, 0], [0.016, 0.011, 0, 0])
    // Gains of 0, 0.004, 0.00825. Only the two transfers tie for first.
    expect(best).toMatchObject({ fromYear: 2, tonnes: 1, tied: true })
    expect(ranked[1]).toMatchObject({ fromYear: 3, tonnes: 2, tied: true })
    expect(baseline.tied).toBe(false)
  })

  it('orders equal tonnes by source, then target even for reversed input', () => {
    const a = small([1, 1, 1, 1, 1], { discount_rate_pct: 0 })
    const { ranked } = search({ ...a, schedule: [...a.schedule].reverse() })
    expect(ranked).toHaveLength(21)
    expect(ranked.slice(1, 6).map((c) => c.kind === 'transfer' && [c.fromYear, c.toYear])).toEqual([
      [1, 2],
      [1, 3],
      [1, 4],
      [1, 5],
      [2, 1],
    ])
  })
})

describe('Failed searches never return partial rankings', () => {
  it('identifies all baseline violations without attempting repairs', () => {
    const a = sample({
      mining_capacity_t_per_year: 4_800_000,
      plant_capacity_t_per_year: 1_700_000,
    })
    const before = structuredClone(a)
    expect(bestTransfer(a)).toEqual({
      ok: false,
      reason: 'over-capacity',
      violations: [
        { year: 2, type: 'mining', excessT: 200_000 },
        { year: 2, type: 'plant', excessT: 100_000 },
        { year: 3, type: 'plant', excessT: 300_000 },
        { year: 4, type: 'plant', excessT: 300_000 },
      ],
    })
    expect(a).toEqual(before)
  })

  it.each([
    ['year', 2],
    ['year', 0],
    ['ore_t', 1.5],
    ['ore_t', Number.MAX_SAFE_INTEGER + 1],
    ['waste_t', -1],
    ['cu_grade_pct', NaN],
    ['cu_grade_pct', 100.1],
  ])('rejects invalid %s (%s)', (field, value) => {
    const [first, ...rest] = sampleProject.schedule
    expect(
      bestTransfer({ ...sampleProject, schedule: [{ ...first, [field]: value }, ...rest] }),
    ).toMatchObject({ ok: false, reason: 'invalid-input', field })
  })

  it.each([
    ['discount_rate_pct', -1],
    ['cu_price_usd_per_t', Infinity],
    ['cu_recovery_pct', 101],
    ['processing_cost_usd_per_t_ore', undefined],
    ['mining_capacity_t_per_year', 0],
    ['plant_capacity_t_per_year', Number.MAX_SAFE_INTEGER + 1],
  ])('rejects invalid %s', (field, value) => {
    expect(bestTransfer(sample({ [field]: value }))).toEqual({
      ok: false,
      reason: 'invalid-input',
      field,
    })
  })

  it('rejects missing years, unsafe sums and money too large for the tie tolerance', () => {
    expect(bestTransfer(small([1, 2, 3, 4]))).toEqual({
      ok: false,
      reason: 'invalid-input',
      field: 'schedule',
    })
    for (const a of [
      small([Number.MAX_SAFE_INTEGER, 0, 0, 0, 0]),
      small([Number.MAX_SAFE_INTEGER - 2, 3, 0, 0, 0]),
      sample({ initial_capex_usd: Number.MAX_SAFE_INTEGER }),
    ])
      expect(bestTransfer(a)).toMatchObject({ ok: false, reason: 'unsafe-number' })
  })

  it('propagates a failed conservation check with its route', () => {
    const check = vi.spyOn(transfer, 'transferOre').mockReturnValueOnce({
      ok: false,
      field: 'tonnes',
      message: 'Conservation failed.',
    })
    try {
      expect(bestTransfer(sampleProject)).toMatchObject({
        ok: false,
        reason: 'invariant',
        route: { fromYear: 1, toYear: 5 },
        message: 'Conservation failed.',
      })
    } finally {
      check.mockRestore()
    }
  })
})
