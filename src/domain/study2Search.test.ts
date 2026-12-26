import { describe, expect, it } from 'vitest'
import { study2 } from '../data/study2'
import { checkSchedule, type Assignment, type Study2 } from './study2'
import { compareStudy2 } from './study2Search'

function search(input: Study2 = study2) {
  const result = compareStudy2(input)
  if (result.status === 'invalid-input') throw new Error(JSON.stringify(result.issues))
  return result
}

// Describe each assignment independently of the solver's package order.
function years({ schedule }: { schedule: Assignment[] }) {
  return Object.fromEntries(schedule.map(({ id, year }) => [id, year]))
}

const whFirst = { L: 1, WH: 1, H: 2, WM: 2, M: 3 }
const wmFirst = { L: 1, WM: 1, M: 2, WH: 2, H: 3 }

describe('Study 2 · least waste first versus all assignments', () => {
  it('finds both schedules, ranks unrounded PV and measures the operating contribution gap', () => {
    const { status, policy, feasible, best, gapUsd } = search()
    expect(status).toBe('solved')
    expect(feasible.map(years)).toEqual([whFirst, wmFirst])
    expect(best.map(years)).toEqual([whFirst])
    expect(feasible.map((row) => row.annual.map((y) => y.contributionUsd))).toEqual([
      [4_320_000, 14_340_000, 8_460_000],
      [4_620_000, 7_560_000, 14_940_000],
    ])
    expect(feasible.map((row) => row.pvOperatingContributionUsd.toFixed(2))).toEqual([
      '22134635.61',
      '21672577.01',
    ])
    if (policy.status !== 'accepted') throw new Error(policy.status)
    expect(years(policy)).toEqual(wmFirst)
    expect(policy.annual).toEqual(feasible[1].annual)
    expect(policy.pvOperatingContributionUsd).toBe(feasible[1].pvOperatingContributionUsd)
    expect(gapUsd).toBeCloseTo(-300_000 / 1.1 + 6_780_000 / 1.1 ** 2 - 6_480_000 / 1.1 ** 3, 6)
    expect(gapUsd?.toFixed(2)).toBe('462058.60')
  })

  it('explains the choice each year and never mines ore exposed in the same year', () => {
    const { policy } = search()
    expect(policy.decisions).toEqual([
      {
        year: 1,
        reasons: [expect.stringMatching(/^L .*0\.45%/), expect.stringMatching(/^WM .*200,000 t/)],
      },
      {
        year: 2,
        reasons: [
          expect.stringMatching(/^M .*WM .*0\.6%/),
          expect.stringMatching(/^WH .*300,000 t/),
        ],
      },
      {
        year: 3,
        reasons: [
          expect.stringMatching(/^H .*WH .*0\.9%/),
          expect.stringMatching(/^No remaining waste/),
        ],
      },
    ])
  })

  it('checks every distinct assignment once and preserves all reasons on one rejected row', () => {
    const { checked, feasible, rejected } = search()
    expect(checked).toBe(243)
    expect(rejected).toHaveLength(241)
    const all = [...feasible, ...rejected]
    const keys = all.map((row) => {
      const { L, WH, WM, H, M } = years(row)
      return [L, WH, WM, H, M].join(',')
    })
    expect(new Set(keys).size).toBe(243)
    // The checker reports affected IDs in input order. Replay in the search's ID order.
    const packages = [...study2.packages].sort((a, b) => a.id.localeCompare(b.id))
    for (const { schedule, ...check } of all) {
      expect(schedule).toHaveLength(5)
      expect(schedule.every(({ year }) => [1, 2, 3].includes(year))).toBe(true)
      expect(check).toEqual(checkSchedule({ ...study2, packages }, schedule))
    }

    const overload = rejected.filter((row) => {
      const { L, WH, WM, H, M } = years(row)
      return L === 2 && WH === 1 && WM === 2 && H === 2 && M === 3
    })
    expect(overload).toHaveLength(1)
    expect(overload[0].issues.map((issue) => issue.code)).toEqual([
      'mine-capacity',
      'plant-capacity',
    ])

    // Mutually exclusive combinations, counted by schedule even if both arcs fail.
    const groups = new Map<string, number>()
    for (const { issues } of rejected) {
      const key = [...new Set(issues.map((issue) => issue.code))].sort().join(' + ')
      groups.set(key, (groups.get(key) ?? 0) + 1)
    }
    expect(Object.fromEntries(groups)).toEqual({
      'mine-capacity': 2,
      'plant-capacity': 13,
      precedence: 34,
      'mine-capacity + plant-capacity': 10,
      'mine-capacity + precedence': 16,
      'plant-capacity + precedence': 41,
      'mine-capacity + plant-capacity + precedence': 125,
    })
  })

  it('retains both leaders at 0% without changing the reference policy', () => {
    const { best, policy, gapUsd, checked, rejected } = search({ ...study2, discount_rate_pct: 0 })
    expect(checked).toBe(243)
    expect(rejected).toHaveLength(241)
    expect(best.map(years)).toEqual(expect.arrayContaining([wmFirst, whFirst]))
    expect(best.map((row) => row.pvOperatingContributionUsd)).toEqual([27_120_000, 27_120_000])
    expect(years(policy)).toEqual(wmFirst)
    expect(gapUsd).toBe(0)
  })

  it('leaves input intact and produces the same decisions, ranks and errors in reverse order', () => {
    const input = structuredClone(study2)
    const original = search(input)
    expect(input).toEqual(study2)
    expect(search({ ...input, packages: [...input.packages].reverse() })).toEqual(original)
  })

  it('breaks a waste tonnage tie by ID, even with WM listed first', () => {
    const packages = [...study2.packages].reverse().map((item) => ({ ...item, tonnes: 300_000 }))
    const { policy, gapUsd } = search({ ...study2, packages })
    expect(years(policy)).toEqual(whFirst)
    expect(gapUsd).toBe(0)
  })

  it('proves infeasibility before search when no intact ore package fits the plant', () => {
    const result = search({ ...study2, plant_capacity_t_per_year: 250_000 })
    expect(result).toMatchObject({
      status: 'infeasible',
      checked: 0,
      feasible: [],
      best: [],
      gapUsd: null,
      issues: ['H', 'L', 'M'].map((id) => ({ id, limit: 'plant', excessT: 50_000 })),
      policy: { status: 'incomplete', missing: ['H', 'L', 'M'] },
    })
    expect(result.policy).not.toHaveProperty('pvOperatingContributionUsd')
  })

  it('can exhaust all assignments without finding a solution even when each package fits alone', () => {
    const result = search({ ...study2, mining_capacity_t_per_year: 500_000 })
    expect(result).toMatchObject({
      status: 'infeasible',
      checked: 243,
      feasible: [],
      best: [],
      gapUsd: null,
      policy: { status: 'incomplete' },
    })
    expect(result.rejected).toHaveLength(243)
  })

  it('does not infer infeasibility or a PV from an incomplete policy', () => {
    // Only the smaller L can share a year with WH. Taking WM first misses that opportunity.
    const packages = study2.packages.map((item) =>
      item.id === 'L' ? { ...item, tonnes: 200_000 } : item,
    )
    const result = search({ ...study2, packages, mining_capacity_t_per_year: 500_000 })
    expect(result.status).toBe('solved')
    expect(result.best.map(years)).toEqual([whFirst])
    expect(result.policy).toMatchObject({ status: 'incomplete', missing: ['H'] })
    expect(result.policy).not.toHaveProperty('pvOperatingContributionUsd')
    expect(result.gapUsd).toBeNull()
  })

  it('keeps invalid inputs outside the fixed search space', () => {
    const packages = study2.packages
    const cycle = packages.map((item) =>
      item.id === 'WH' ? { ...item, predecessor: 'H' as const } : item,
    )
    for (const [items, code] of [
      [cycle, 'cycle'],
      [packages.filter((item) => item.id !== 'WH'), 'missing-predecessor'],
      [[...packages, packages[0]], 'duplicate-id'],
    ] as const) {
      expect(compareStudy2({ ...study2, packages: items })).toEqual({
        status: 'invalid-input',
        issues: expect.arrayContaining([expect.objectContaining({ code })]),
      })
    }
  })
})
