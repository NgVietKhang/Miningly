import { describe, expect, it } from 'vitest'
import csv from '../../examples/miningly-cu-5y.csv?raw'
import { calculateProject } from '../domain/production'
import { parseAssumptions, parseSchedule } from './parse'
import { sampleProject } from './sample'

const { schedule, assumptions } = sampleProject
const results = calculateProject(sampleProject).schedule

describe('An Sơn · phương án A', () => {
  it('đủ 5 năm, đúng tổng khối lượng và đơn vị', () => {
    expect(schedule.map((p) => p.year)).toEqual([1, 2, 3, 4, 5])
    expect(schedule.reduce((sum, p) => sum + p.ore_t, 0)).toBe(8_000_000)
    expect(schedule.reduce((sum, p) => sum + p.waste_t, 0)).toBe(13_000_000)
    expect(results.reduce((sum, p) => sum + p.containedCuT, 0)).toBeCloseTo(50_900)
    expect(results.reduce((sum, p) => sum + p.recoveredCuT, 0)).toBeCloseTo(45_810)
    expect(results.reduce((sum, p) => sum + p.revenueUsd, 0)).toBeCloseTo(366_480_000)
    expect(results.reduce((sum, p) => sum + p.operatingCostUsd, 0)).toBeCloseTo(179_000_000)
    expect(assumptions.mining_capacity_t_per_year).toBe(5_000_000)
    expect(assumptions.plant_capacity_t_per_year).toBe(2_000_000)
  })

  // Independent reference values in tonnes and USD. Year 5 excludes closure costs.
  it.each([
    // year, moved, ratio, contained, recovered, revenue, mining, processing, operating
    [1, 4_400_000, 3.2 / 1.2, 7_800, 7_020, 56_160_000, 13_200_000, 14_400_000, 31_600_000],
    [2, 5_000_000, 3.2 / 1.8, 12_600, 11_340, 90_720_000, 15_000_000, 21_600_000, 40_600_000],
    [3, 4_800_000, 1.4, 12_000, 10_800, 86_400_000, 14_400_000, 24_000_000, 42_400_000],
    [4, 4_400_000, 1.2, 13_000, 11_700, 93_600_000, 13_200_000, 24_000_000, 41_200_000],
    [5, 2_400_000, 1.4, 5_500, 4_950, 39_600_000, 7_200_000, 12_000_000, 23_200_000],
  ])(
    'đối chiếu năm %i',
    (year, moved, ratio, contained, recovered, revenue, mining, processing, operating) => {
      const result = results[year - 1]
      expect(result.year).toBe(year)
      expect(result.movedT).toBe(moved)
      expect(result.strippingRatio).toBeCloseTo(ratio, 12)
      expect(result.containedCuT).toBeCloseTo(contained, 8)
      expect(result.recoveredCuT).toBeCloseTo(recovered, 8)
      expect(result.revenueUsd).toBeCloseTo(revenue, 6)
      expect(result.miningCostUsd).toBe(mining)
      expect(result.processingCostUsd).toBe(processing)
      expect(result.fixedCostUsd).toBe(4_000_000)
      expect(result.operatingCostUsd).toBe(operating)
    },
  )

  it('đối chiếu phép tính tay năm 1 trong docs/mo-hinh.md', () => {
    expect(schedule[0]).toEqual({
      year: 1,
      ore_t: 1_200_000,
      waste_t: 3_200_000,
      cu_grade_pct: 0.65,
    })
    const cf = results[0].revenueUsd - results[0].operatingCostUsd
    expect(cf).toBeCloseTo(24_560_000)
    expect(cf / (1 + assumptions.discount_rate_pct / 100) / 1e6).toBeCloseTo(22.33)
  })
})

describe('kiểm tra dữ liệu đầu vào', () => {
  it('nhận BOM, CRLF và sắp xếp năm', () => {
    const [header, ...rows] = csv.trim().split(/\r?\n/)
    expect(parseSchedule('\uFEFF' + [header, ...rows.reverse()].join('\r\n'))).toEqual(schedule)
  })

  it.each([
    ['ore_t', 'ore_kg'],
    ['1,1200000', '2,1200000'],
    ['5,1000000', '6,1000000'],
    ['1200000', ''],
    ['1200000', '-1'],
    ['1200000', '0.2'],
    ['1200000', '1.200.000'],
    ['3200000', 'Infinity'],
    ['3200000', 'NaN'],
    ['0.65', '0,65'],
    ['0.65', '100.01'],
    ['0.65', '-0.65'],
    ['0.65', '0x10'],
    ['0.65', ' '],
  ])('từ chối %s đổi thành "%s"', (from, to) => {
    expect(() => parseSchedule(csv.replace(from, to))).toThrow()
  })

  it('từ chối thiếu năm', () => {
    expect(() => parseSchedule(csv.split('\n').slice(0, 5).join('\n'))).toThrow()
  })

  it.each([
    { mining_capacity_t_per_year: 0 },
    { plant_capacity_t_per_year: -1 },
    { cu_recovery_pct: 101 },
    { cu_price_usd_per_t: '8000' },
    { initial_capex_usd: undefined },
    { fixed_cost_usd_per_year: NaN },
    { closure_cost_usd: Infinity },
    { discount_rate_pct: -1 },
  ])('từ chối giả định sai %j', (overrides) => {
    expect(() => parseAssumptions({ ...assumptions, ...overrides })).toThrow()
  })
})
