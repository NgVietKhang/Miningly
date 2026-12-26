import { describe, expect, it } from 'vitest'
import { study2 } from '../data/study2'
import {
  checkSchedule,
  checkStudy2,
  type Assignment,
  type MaterialPackage,
  type PackageId,
  type Study2,
} from './study2'

// Hand-entered schedules from EXPERIMENT.md, independent of any scheduling policy.
const wmFirst: Assignment[] = [
  { id: 'L', year: 1 },
  { id: 'WM', year: 1 },
  { id: 'M', year: 2 },
  { id: 'WH', year: 2 },
  { id: 'H', year: 3 },
]
const whFirst: Assignment[] = [
  { id: 'L', year: 1 },
  { id: 'WH', year: 1 },
  { id: 'H', year: 2 },
  { id: 'WM', year: 2 },
  { id: 'M', year: 3 },
]

function changePackage(id: PackageId, patch: Partial<MaterialPackage>): Study2 {
  const packages = structuredClone(study2.packages)
  Object.assign(
    packages.find((item) => item.id === id)!,
    patch,
  )
  return { ...study2, packages }
}

describe('Study 2 · PV of operating contribution', () => {
  it.each([
    {
      first: 'WM',
      schedule: wmFirst,
      moved: [500_000, 600_000, 300_000],
      cash: [4_620_000, 7_560_000, 14_940_000],
      pv: '21672577.01',
    },
    {
      first: 'WH',
      schedule: whFirst,
      moved: [600_000, 500_000, 300_000],
      cash: [4_320_000, 14_340_000, 8_460_000],
      pv: '22134635.61',
    },
  ])('checks $first first at 10% and 0%', ({ schedule, moved, cash, pv }) => {
    const result = checkSchedule(study2, schedule)
    if (result.status !== 'accepted') throw new Error(result.status)
    expect(result.annual.map((row) => row.year)).toEqual([1, 2, 3])
    expect(result.annual.map((row) => row.movedT)).toEqual(moved)
    expect(result.annual.map((row) => row.processedT)).toEqual([300_000, 300_000, 300_000])
    expect(result.annual.map((row) => row.contributionUsd)).toEqual(cash)
    result.annual.forEach((row, i) => expect(row.pvUsd).toBeCloseTo(cash[i] / 1.1 ** (i + 1), 6))
    expect(result.pvOperatingContributionUsd.toFixed(2)).toBe(pv)
    expect(checkSchedule({ ...study2, discount_rate_pct: 0 }, schedule)).toMatchObject({
      status: 'accepted',
      pvOperatingContributionUsd: 27_120_000,
    })
  })

  it('charges waste only for mining and recovers half of contained Cu at 50%', () => {
    const input = { ...study2, cu_recovery_pct: 50, plant_capacity_t_per_year: 600_000 }
    // Strip both waste packages in Year 1, then mine H + L together.
    const schedule: Assignment[] = [
      { id: 'WH', year: 1 },
      { id: 'WM', year: 1 },
      { id: 'H', year: 2 },
      { id: 'L', year: 2 },
      { id: 'M', year: 3 },
    ]
    expect(checkSchedule(input, schedule)).toMatchObject({
      status: 'accepted',
      annual: [
        { processedT: 0, contributionUsd: -1_500_000 },
        { processedT: 600_000, contributionUsd: (2_700 + 1_350) * 0.5 * 8_000 - 600_000 * 15 },
        { processedT: 300_000, contributionUsd: 1_800 * 0.5 * 8_000 - 300_000 * 15 },
      ],
    })
  })
})

describe('Study 2 · data and feasibility', () => {
  it('identifies duplicate and missing package IDs', () => {
    expect(checkSchedule(changePackage('WM', { id: 'WH' }), wmFirst)).toMatchObject({
      status: 'invalid-input',
      issues: [
        { code: 'duplicate-id', id: 'WH' },
        { code: 'missing-id', id: 'WM' },
        { code: 'missing-predecessor', id: 'M', predecessor: 'WM' },
      ],
    })
  })

  it('distinguishes a cycle from a missing or incorrect access requirement', () => {
    expect(checkSchedule(changePackage('WH', { predecessor: 'H' }), whFirst)).toEqual({
      status: 'invalid-input',
      issues: [{ code: 'cycle', ids: ['WH', 'H'] }],
    })
    expect(checkSchedule(changePackage('M', { predecessor: 'M' }), whFirst)).toEqual({
      status: 'invalid-input',
      issues: [{ code: 'cycle', ids: ['M'] }],
    })
    for (const predecessor of [null, 'WM'] as const)
      expect(checkSchedule(changePackage('H', { predecessor }), whFirst)).toEqual({
        status: 'invalid-input',
        issues: [{ code: 'invalid-field', field: 'predecessor', id: 'H' }],
      })
  })

  it.each([
    ['tonnes', 0],
    ['tonnes', 0.5],
    ['tonnes', Number.MAX_SAFE_INTEGER + 1],
    ['cu_grade_pct', -1],
    ['cu_grade_pct', 101],
    ['cu_grade_pct', NaN],
    ['cu_grade_pct', null],
    ['material', 'waste'],
  ] as const)('rejects L with %s = %s', (field, value) => {
    expect(checkSchedule(changePackage('L', { [field]: value }), whFirst)).toMatchObject({
      status: 'invalid-input',
      issues: [{ code: 'invalid-field', field, id: 'L' }],
    })
  })

  it('rejects a copper grade on waste', () => {
    expect(checkSchedule(changePackage('WM', { cu_grade_pct: 0 }), whFirst)).toMatchObject({
      status: 'invalid-input',
      issues: [{ field: 'cu_grade_pct', id: 'WM' }],
    })
  })

  it.each([
    ['cu_recovery_pct', 101],
    ['cu_price_usd_per_t', Infinity],
    ['mining_cost_usd_per_t_moved', -1],
    ['processing_cost_usd_per_t_ore', '12'],
    ['mining_capacity_t_per_year', 0],
    ['plant_capacity_t_per_year', -1],
    ['discount_rate_pct', NaN],
  ])('rejects invalid %s', (field, value) => {
    expect(checkSchedule({ ...study2, [field]: value }, whFirst)).toEqual({
      status: 'invalid-input',
      issues: [{ code: 'invalid-field', field }],
    })
  })

  it('rejects mixed units instead of silently ignoring them', () => {
    const input = { ...study2, cu_price_usd_per_kg: 8 }
    const ore = { ...study2.packages[0], cu_grade_ppm: 4500 }
    expect(checkStudy2({ ...input, packages: [ore, ...study2.packages.slice(1)] })).toEqual({
      status: 'invalid-input',
      issues: [
        { code: 'invalid-field', field: 'cu_price_usd_per_kg' },
        { code: 'invalid-field', field: 'cu_grade_ppm', id: 'L' },
      ],
    })
  })

  it('distinguishes an oversized waste package from a bad mine limit', () => {
    expect(checkStudy2(changePackage('WM', { tonnes: 600_001 }))).toEqual({
      status: 'infeasible',
      issues: [{ id: 'WM', limit: 'mine', excessT: 1 }],
    })
  })

  it('accepts the data but proves no whole ore package fits a 250,000 t/year plant', () => {
    expect(checkSchedule({ ...study2, plant_capacity_t_per_year: 250_000 }, whFirst)).toEqual({
      status: 'infeasible',
      issues: ['L', 'H', 'M'].map((id) => ({ id, limit: 'plant', excessT: 50_000 })),
    })
  })
})

function reschedule(schedule: Assignment[], years: Partial<Record<PackageId, number>>) {
  return schedule.map(({ id, year }) => ({ id, year: years[id] ?? year }))
}

describe('Study 2 · schedule errors', () => {
  it('rejects H and WH in Year 2 with both limits met', () => {
    // L + WM / H + WH / M
    const schedule = reschedule(wmFirst, { M: 3, H: 2 })
    expect(checkSchedule(study2, schedule)).toEqual({
      status: 'rejected',
      issues: [{ code: 'precedence', id: 'H', year: 2, predecessor: 'WH', predecessorYear: 2 }],
    })
  })

  it('rejects M before WM even when all years fit', () => {
    const schedule = reschedule(whFirst, { M: 1, L: 3 })
    expect(checkSchedule(study2, schedule)).toEqual({
      status: 'rejected',
      issues: [{ code: 'precedence', id: 'M', year: 1, predecessor: 'WM', predecessorYear: 2 }],
    })
  })

  it('reports both overloads with the responsible packages and year', () => {
    const schedule = reschedule(whFirst, { L: 2 })
    expect(checkSchedule(study2, schedule)).toEqual({
      status: 'rejected',
      issues: [
        { code: 'mine-capacity', ids: ['L', 'WM', 'H'], year: 2, excessT: 200_000 },
        { code: 'plant-capacity', ids: ['L', 'H'], year: 2, excessT: 300_000 },
      ],
    })
  })

  it('reports missing and repeated assignments together', () => {
    expect(checkSchedule(study2, [...whFirst.slice(1), { id: 'H', year: 3 }])).toEqual({
      status: 'rejected',
      issues: [
        { code: 'missing-package', id: 'L' },
        { code: 'repeated-package', id: 'H', years: [2, 3] },
      ],
    })
  })

  it.each([0, 1.5, 4, NaN])('rejects Year %s', (year) => {
    expect(checkSchedule(study2, [{ id: 'L', year }, ...whFirst.slice(1)])).toEqual({
      status: 'rejected',
      issues: [{ code: 'invalid-year', id: 'L', year }],
    })
  })

  it('does not accept a partial quantity or an extra unknown package', () => {
    const partial = { ...whFirst[0], tonnes: 150_000 }
    const schedule = [partial, ...whFirst.slice(1), { id: 'X', year: 2 }] as Assignment[]
    expect(checkSchedule(study2, schedule)).toEqual({
      status: 'rejected',
      issues: [
        { code: 'partial-package', id: 'L', year: 1 },
        { code: 'unknown-id', id: 'X', year: 2 },
      ],
    })
  })
})
