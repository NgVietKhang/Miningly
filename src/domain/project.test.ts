import { describe, expect, it } from 'vitest'
import { sampleProject } from '../data/sample'
import { calculateProject, compareProjects } from './production'
import { transferOre } from './transfer'

const { assumptions, schedule } = sampleProject

function compareTransfer(tonnes: number, discountRate = assumptions.discount_rate_pct) {
  const result = transferOre(schedule, { fromYear: 4, toYear: 1, tonnes })
  if (!result.ok) throw new Error(result.message)
  return compareProjects(
    { ...sampleProject, assumptions: { ...assumptions, discount_rate_pct: discountRate } },
    result.schedule,
  )
}

describe('Dòng tiền trước thuế và NPV của An Sơn', () => {
  it('chuyển 0 tấn giữ nguyên mọi kết quả của A', () => {
    const { a, b, deltaNpvUsd } = compareTransfer(0)
    expect(b).toEqual(a)
    expect(deltaNpvUsd).toBe(0)
  })

  it('chuyển 400.000 tấn từ năm 4 lên năm 1, chiết khấu 10%', () => {
    const { a, b, deltaNpvUsd } = compareTransfer(400_000)
    // Independent reference cash flows and present values in USD, including year 0.
    const reference = [
      // year, CF A, CF B, PV A, PV B
      [0, -120_000_000, -120_000_000, -120_000_000, -120_000_000],
      [1, 24_560_000, 37_280_000, 22_327_272.727273, 33_890_909.090909],
      [2, 50_120_000, 50_120_000, 41_421_487.603306, 41_421_487.603306],
      [3, 44_000_000, 44_000_000, 33_057_851.239669, 33_057_851.239669],
      [4, 52_400_000, 39_680_000, 35_789_905.06113, 27_101_973.908886],
      [5, 8_400_000, 8_400_000, 5_215_739.113697, 5_215_739.113697],
    ]
    const flowsA = [a.yearZero, ...a.schedule]
    const flowsB = [b.yearZero, ...b.schedule]
    for (const [year, cfA, cfB, pvA, pvB] of reference) {
      expect(flowsA[year].year).toBe(year)
      expect(flowsB[year].year).toBe(year)
      expect(flowsA[year].cashFlowUsd).toBeCloseTo(cfA, 6)
      expect(flowsB[year].cashFlowUsd).toBeCloseTo(cfB, 6)
      expect(flowsA[year].presentValueUsd).toBeCloseTo(pvA, 5)
      expect(flowsB[year].presentValueUsd).toBeCloseTo(pvB, 5)
    }
    for (const project of [a, b]) {
      expect(project.schedule.map((row) => row.closureCostUsd)).toEqual([0, 0, 0, 0, 8_000_000])
      expect(project.schedule.reduce((sum, row) => sum + row.recoveredCuT, 0)).toBeCloseTo(45_810)
      expect(project.capacityViolations).toEqual([])
      expect(project.totalCashFlowUsd).toBeCloseTo(59_480_000)
    }
    expect(a.npvUsd).toBeCloseTo(17_812_255.75)
    expect(b.npvUsd).toBeCloseTo(20_687_960.96)
    expect(deltaNpvUsd).toBeCloseTo(2_875_705.21)
    expect(deltaNpvUsd).toBeCloseTo(12_720_000 * (1 / 1.1 - 1 / 1.1 ** 4), 6)
  })

  it('chiết khấu 0% thì nhận tiền sớm hơn không làm tăng NPV', () => {
    const { a, b, deltaNpvUsd } = compareTransfer(400_000, 0)
    expect(a.npvUsd).toBe(59_480_000)
    expect(b.npvUsd).toBe(59_480_000)
    expect(deltaNpvUsd).toBe(0)
  })

  it('dùng cùng giả định đã chỉnh và trừ chi phí đóng mỏ cả khi năm 5 không khai thác', () => {
    const alternative = schedule.map((plan) =>
      plan.year === 5 ? { ...plan, ore_t: 0, waste_t: 0 } : plan,
    )
    const { a, b, deltaNpvUsd } = compareProjects(
      {
        ...sampleProject,
        assumptions: { ...assumptions, initial_capex_usd: 100, closure_cost_usd: 50 },
      },
      alternative,
    )
    expect(a.yearZero.cashFlowUsd).toBe(-100)
    expect(b.yearZero.cashFlowUsd).toBe(-100)
    expect(a.schedule[4].cashFlowUsd).toBe(16_399_950)
    expect(b.schedule[4].cashFlowUsd).toBe(-4_000_050)
    expect(deltaNpvUsd).toBeCloseTo(-20_400_000 / 1.1 ** 5, 6)
  })

  it.each([
    [{ ore_t: 0, waste_t: 1_000_000 }, -7_000_000],
    [{ cu_grade_pct: 0 }, -31_600_000],
  ])('năm 1 có doanh thu bằng 0 với %j', (changes, expected) => {
    const first = { ...schedule[0], ...changes }
    const result = calculateProject({ ...sampleProject, schedule: [first, ...schedule.slice(1)] })
    expect(result.schedule[0]).toMatchObject({
      recoveredCuT: 0,
      revenueUsd: 0,
      cashFlowUsd: expected,
    })
    expect(result.schedule[0].presentValueUsd).toBeCloseTo(expected / 1.1, 6)
  })
})

describe('Giới hạn công suất mỏ và nhà máy tuyển', () => {
  it('chuyển 600.000 tấn vừa chạm ngưỡng mỏ, năm 3 chạm ngưỡng tuyển', () => {
    const { b, deltaNpvUsd } = compareTransfer(600_000)
    expect(b.npvUsd).toBeCloseTo(22_125_813.56)
    expect(deltaNpvUsd).toBeCloseTo(4_313_557.82)
    expect(b.schedule[0].movedT).toBe(5_000_000)
    expect(b.schedule[2].ore_t).toBe(2_000_000)
    expect(b.capacityViolations).toEqual([])
  })

  it('chuyển 700.000 tấn chỉ vượt công suất mỏ, vẫn tính đủ sản lượng và dòng tiền', () => {
    const { b, deltaNpvUsd } = compareTransfer(700_000)
    expect(deltaNpvUsd).toBeCloseTo(5_032_484.12)
    expect(b.capacityViolations).toEqual([{ year: 1, type: 'mining', excessT: 100_000 }])
    expect(b.schedule[0]).toMatchObject({
      movedT: 5_100_000,
      ore_t: 1_900_000,
      cashFlowUsd: 46_820_000,
    })
    expect(b.npvUsd).toBeCloseTo(22_844_739.87)
  })

  it('2,1 triệu tấn quặng và 2,4 triệu tấn đất đá chỉ vượt công suất tuyển', () => {
    const first = { ...schedule[0], ore_t: 2_100_000, waste_t: 2_400_000 }
    const result = calculateProject({ ...sampleProject, schedule: [first, ...schedule.slice(1)] })
    expect(result.capacityViolations).toEqual([{ year: 1, type: 'plant', excessT: 100_000 }])
    expect(result.schedule[0].processingCostUsd).toBe(25_200_000)
  })

  it('ghi nhận cả hai vi phạm trong một năm và các năm tiếp theo khi hạ công suất', () => {
    const limits = Object.freeze({
      ...assumptions,
      mining_capacity_t_per_year: 4_800_000,
      plant_capacity_t_per_year: 1_700_000,
    })
    const result = calculateProject({ ...sampleProject, assumptions: limits })
    expect(result.capacityViolations).toEqual([
      { year: 2, type: 'mining', excessT: 200_000 },
      { year: 2, type: 'plant', excessT: 100_000 },
      { year: 3, type: 'plant', excessT: 300_000 },
      { year: 4, type: 'plant', excessT: 300_000 },
    ])
    expect(result.npvUsd).toBeCloseTo(17_812_255.75)
  })
})
