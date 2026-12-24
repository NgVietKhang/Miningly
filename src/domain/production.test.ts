import { describe, expect, it } from 'vitest'
import { sampleProject } from '../data/sample'
import { production } from './production'

const { schedule, assumptions } = sampleProject
const first = schedule[0]

describe('Sản lượng và chi phí trong một năm vận hành', () => {
  it('chỉ bóc đất đá thì hệ số bóc không xác định và không tốn chi phí tuyển', () => {
    expect(production({ ...first, ore_t: 0, waste_t: 1_000_000 }, assumptions)).toEqual({
      movedT: 1_000_000,
      strippingRatio: null,
      containedCuT: 0,
      recoveredCuT: 0,
      revenueUsd: 0,
      miningCostUsd: 3_000_000,
      processingCostUsd: 0,
      fixedCostUsd: 4_000_000,
      operatingCostUsd: 7_000_000,
    })
  })

  it('vẫn phát sinh chi phí cố định khi không khai thác', () => {
    const result = production({ ...first, ore_t: 0, waste_t: 0 }, assumptions)
    expect(result.strippingRatio).toBeNull()
    expect(result.operatingCostUsd).toBe(4_000_000)
  })

  it('hàm lượng 0% vẫn phải khai thác và tuyển toàn bộ quặng', () => {
    const result = production({ ...first, cu_grade_pct: 0 }, assumptions)
    expect(result.containedCuT).toBe(0)
    expect(result.recoveredCuT).toBe(0)
    expect(result.revenueUsd).toBe(0)
    expect(result.processingCostUsd).toBe(14_400_000)
    expect(result.operatingCostUsd).toBe(31_600_000)
  })

  it.each([
    [0, 0, 0],
    [100, 7_800, 62_400_000],
  ])('thực thu %i%% chỉ ảnh hưởng đồng thu hồi và doanh thu', (recovery, recovered, revenue) => {
    const result = production(first, { ...assumptions, cu_recovery_pct: recovery })
    expect(result.containedCuT).toBeCloseTo(7_800)
    expect(result.recoveredCuT).toBeCloseTo(recovered)
    expect(result.revenueUsd).toBeCloseTo(revenue)
    expect(result.operatingCostUsd).toBe(31_600_000)
  })

  it('không làm tròn kết quả trung gian hoặc sửa dữ liệu đầu vào', () => {
    const plan = Object.freeze({ ...first, ore_t: 13, waste_t: 0, cu_grade_pct: 0.63 })
    const prices = Object.freeze({
      ...assumptions,
      cu_recovery_pct: 87.5,
      cu_price_usd_per_t: 7_923.45,
      mining_cost_usd_per_t_moved: 3.15,
      processing_cost_usd_per_t_ore: 12.47,
      fixed_cost_usd_per_year: 4.005,
    })
    const result = production(plan, prices)
    expect(result.strippingRatio).toBe(0)
    expect(result.containedCuT).toBeCloseTo(0.0819, 12)
    expect(result.recoveredCuT).toBeCloseTo(0.0716625, 12)
    expect(result.revenueUsd).toBeCloseTo(567.814235625, 10)
    expect(result.operatingCostUsd).toBeCloseTo(207.065, 10)
  })
})
