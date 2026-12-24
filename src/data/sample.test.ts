import { describe, expect, it } from 'vitest'
import csv from '../../examples/miningly-cu-5y.csv?raw'
import { production } from '../domain/production'
import { parseAssumptions, parseSchedule } from './parse'
import { sampleProject } from './sample'

const { schedule, assumptions } = sampleProject
describe('An Sơn · phương án A', () => {
  it('đủ 5 năm, đúng tổng khối lượng và đơn vị', () => {
    expect(schedule.map((p) => p.year)).toEqual([1, 2, 3, 4, 5])
    expect(schedule.reduce((sum, p) => sum + p.ore_t, 0)).toBe(8_000_000)
    expect(schedule.reduce((sum, p) => sum + p.waste_t, 0)).toBe(13_000_000)
    expect(
      schedule.reduce((sum, p) => sum + production(p, assumptions).recoveredCuT, 0),
    ).toBeCloseTo(45_810)
    expect(assumptions.mining_capacity_t_per_year).toBe(5_000_000)
    expect(assumptions.plant_capacity_t_per_year).toBe(2_000_000)
  })

  it('đối chiếu phép tính tay năm 1 trong docs/mo-hinh.md, đơn vị t và USD', () => {
    const plan = schedule[0]
    expect(plan).toEqual({ year: 1, ore_t: 1_200_000, waste_t: 3_200_000, cu_grade_pct: 0.65 })
    const { movedT, recoveredCuT } = production(plan, assumptions)
    expect(movedT).toBe(4_400_000)
    expect(recoveredCuT).toBeCloseTo(7_020)

    // Independent cross-check of the example, before the financial engine lands.
    const revenue = recoveredCuT * assumptions.cu_price_usd_per_t
    const mining = movedT * assumptions.mining_cost_usd_per_t_moved
    const processing = plan.ore_t * assumptions.processing_cost_usd_per_t_ore
    const cf = revenue - mining - processing - assumptions.fixed_cost_usd_per_year
    expect(revenue).toBeCloseTo(56_160_000)
    expect(mining).toBe(13_200_000)
    expect(processing).toBe(14_400_000)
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
