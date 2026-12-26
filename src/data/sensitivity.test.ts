import { expect, it } from 'vitest'
import { bestTransfer, tieUsd } from '../domain/bestTransfer'
import { calculateProject } from '../domain/production'
import { sampleProject } from './sample'
import { sensitivity } from './sensitivity'

function study(project = sampleProject, imported = false) {
  const result = sensitivity(project, imported)
  if (!result.ok) throw new Error(JSON.stringify(result))
  return result
}

it('values the same two moves against a new A and searches again at every Study 1 setting', () => {
  const { rates, prices } = study()
  const rows = [...rates, ...prices]
  // Rate, price, A, Y4 gain, Y5 gain, selected source (0 = A), selected NPV.
  const expected = [
    [0, 8000, 59480000, 0, 0, 0, 59480000],
    [5, 8000, 36550877.46, 2474265.35, 2492296.64, 5, 39043174.1],
    [10, 8000, 17812255.75, 4313557.82, 4253383.09, 4, 22125813.56],
    [15, 8000, 2321311.22, 5682252.42, 5496454.0, 4, 8003563.64],
    [10, 7200, -10133933.72, 3678732.33, 3568692.15, 4, -6455201.4],
    [10, 8000, 17812255.75, 4313557.82, 4253383.09, 4, 22125813.56],
    [10, 9500, 70211361.0, 5503855.61, 5537178.6, 5, 75748539.59],
  ]
  expect(rows).toHaveLength(expected.length)
  rows.forEach(({ rate, price, baseline, fixed, best }, i) => {
    const [r, p, a, y4, y5, winner, npv] = expected[i]
    expect([rate, price]).toEqual([r, p])
    expect(baseline.npvUsd).toBeCloseTo(a)
    expect(fixed.map((m) => [m.fromYear, m.toYear, m.tonnes])).toEqual([
      [4, 1, 600000],
      [5, 1, 600000],
    ])
    expect(fixed[0].deltaNpvUsd).toBeCloseTo(y4)
    expect(fixed[1].deltaNpvUsd).toBeCloseTo(y5)
    expect(best).toBe(winner ? fixed[winner - 4] : baseline)
    expect(best.tied).toBe(r === 0)
    expect(best.npvUsd).toBeCloseTo(npv)
    expect(best.deltaNpvUsd).toBeCloseTo(best.npvUsd - baseline.npvUsd, 7)
  })
})

it('distinguishes the zero tie, positive root and four-decimal approximation', () => {
  const { crossing, rates } = study()
  const [below, root, above, rounded] = crossing!
  const gap = ({ fixed }: typeof root) => fixed[0].deltaNpvUsd - fixed[1].deltaNpvUsd
  expect(gap(rates[0])).toBe(0)
  expect(rates[0].best.kind).toBe('unchanged')
  expect(below.rate).toBe(6.64)
  expect(above.rate).toBe(6.65)
  expect(gap(below)).toBeCloseTo(-70.31694446, 7)
  expect(gap(above)).toBeCloseTo(65.88026758, 7)
  expect(below.best).toBe(below.fixed[1])
  expect(above.best).toBe(above.fixed[0])
  expect(root.rate).toBeCloseTo(6.645165624488, 10)
  const q = 1 + root.rate / 100
  expect(q ** 3 + q ** 2 + q).toBeCloseTo(24.6 / 7.2, 12)
  expect(Math.abs(gap(root))).toBeLessThan(tieUsd)
  expect(root.fixed.every((move) => move.tied)).toBe(true)
  expect(root.best).toBe(root.fixed[0])
  expect(root.baseline.tied).toBe(false)
  expect(rounded.rate).toBe(6.6452)
  expect(rounded.best.tied).toBe(false)
  expect(gap(rounded)).toBeCloseTo(0.46820378, 7)
})

it('can select a third pair when the fixed moves are losses, without editing Planner', () => {
  const a = structuredClone(sampleProject)
  a.assumptions.cu_price_usd_per_t = 0
  a.assumptions.discount_rate_pct = 7
  const before = structuredClone(a)
  const { rates, prices, crossing } = study(a)
  expect(crossing).toBeUndefined()
  expect(rates.every((row) => row.price === 0)).toBe(true)
  expect(rates[2].best).toMatchObject({ fromYear: 1, toYear: 5 })
  for (const row of prices) {
    expect(row.fixed.every((c) => c.deltaNpvUsd < 0)).toBe(true)
    expect(row.fixed).not.toContain(row.best)
    expect(row.best.deltaNpvUsd).toBeGreaterThan(0)
  }
  expect(a).toEqual(before)
  expect(study(sampleProject, true).crossing).toBeUndefined()
})

it('sweeps edited schedules without assuming two feasible transfers or a sample threshold', () => {
  const a = structuredClone(sampleProject)
  a.schedule[0].waste_t = 3499999
  const changed = study(a)
  expect(changed.crossing).toBeUndefined()
  expect(changed.rates[1].fixed[0].tonnes).toBe(300001)
  a.schedule = a.schedule.map((row) => ({ ...row, ore_t: 0, waste_t: 5000000 }))
  a.schedule[0].waste_t = 4999999
  a.schedule[3].ore_t = 1
  a.schedule[3].waste_t = 4999999
  const single = study(a)
  expect(single.prices[0].fixed).toHaveLength(1)
  a.schedule[0].waste_t = 5000000
  const full = study(a)
  expect(full.rates.every((row) => row.fixed.length === 0 && row.best === row.baseline)).toBe(true)
})

it('rejects invalid A, overloads and an unsafe price trial without partial results', () => {
  const a = structuredClone(sampleProject)
  a.assumptions.discount_rate_pct = NaN
  expect(sensitivity(a, false)).toMatchObject({ ok: false, reason: 'invalid-input' })
  a.assumptions.discount_rate_pct = 10
  a.schedule[0].waste_t = 3900000
  expect(sensitivity(a, false)).toMatchObject({ ok: false, reason: 'over-capacity' })
  const large = structuredClone(sampleProject)
  large.assumptions.mining_capacity_t_per_year = large.assumptions.plant_capacity_t_per_year = 3e9
  large.schedule = large.schedule.map((row) => ({
    ...row,
    ore_t: 3e9,
    waste_t: 0,
    cu_grade_pct: 100,
  }))
  large.assumptions.cu_price_usd_per_t = 100
  expect(bestTransfer(large).ok).toBe(true)
  expect(sensitivity(large, false)).toMatchObject({ ok: false, reason: 'unsafe-number' })
})

it('keeps curve points on the same basis as the table', () => {
  const { curve, rates } = study()
  expect(curve.filter((row) => row.rate % 5 === 0)).toEqual(rates)
  for (const row of curve) {
    const assumptions = { ...sampleProject.assumptions, discount_rate_pct: row.rate }
    expect(row.baseline.npvUsd).toBe(calculateProject({ ...sampleProject, assumptions }).npvUsd)
    for (const move of row.fixed) {
      const q = 1 + row.rate / 100
      expect(move.deltaNpvUsd).toBeCloseTo(
        600000 * move.marginUsdPerT * (1 / q - 1 / q ** move.fromYear),
        7,
      )
    }
  }
})
