import { describe, expect, it } from 'vitest'
import { oreTotals } from '../domain/transfer'
import { sampleProject } from './sample'
import {
  changeRoute,
  compareSchedules,
  copyA,
  currentDraft,
  editScenario,
  moveOre,
  startPlanning,
} from './scenarios'

const fresh = () => copyA(startPlanning(sampleProject))
const ore = { year: 1, field: 'ore_t' } as const
const discount = { field: 'discount_rate_pct' } as const

describe('Thử phương án B', () => {
  it('tính lại từ mốc ban đầu, giữ nguyên A và các tổng trong mọi lần kéo', () => {
    const { a, b } = fresh()
    const original = structuredClone(a)
    let plan = b!
    for (const tonnes of [0, 400000, 700000, 600000, 0, 400000]) {
      plan = moveOre(plan, String(tonnes))
      expect(plan.error).toBeUndefined()
      const result = compareSchedules(a.inputs, plan)
      expect(result.b.schedule[0].ore_t).toBe(1200000 + tonnes)
      expect(result.b.schedule[3].ore_t).toBe(2000000 - tonnes)
      for (const project of [result.a, result.b]) {
        expect(oreTotals(project.schedule)).toEqual({ oreT: 8000000, containedCuT: 50900 })
        expect(project.totalCashFlowUsd).toBe(59480000)
      }
      expect(result.b.capacityViolations).toEqual(
        tonnes > 600000 ? [{ year: 1, type: 'mining', excessT: 100000 }] : [],
      )
      if (tonnes === 600000) expect(result.b.schedule[0].movedT).toBe(5000000)
      if (tonnes === 0) expect(result.deltaNpvUsd).toBe(0)
    }
    const result = compareSchedules(a.inputs, plan)
    expect(result.b.schedule[0].cashFlowUsd).toBe(37280000)
    expect(result.b.schedule[3].cashFlowUsd).toBe(39680000)
    expect(result.a.npvUsd).toBeCloseTo(17812255.75)
    expect(result.b.npvUsd).toBeCloseTo(20687960.96)
    expect(result.deltaNpvUsd).toBeCloseTo(2875705.21)
    expect(a).toEqual(original)
  })

  it('giữ số tấn hợp lệ khi nhập sai, cho chuyển hết nguồn ngoài khoảng trượt', () => {
    const plan = moveOre(fresh().b!, '412345')
    for (const text of ['', '-1', '1.2', '1,5', '4e5', '2000001', '9007199254740992']) {
      const invalid = moveOre(plan, text)
      expect(invalid.error).toBeTruthy()
      expect(invalid.text).toBe(text)
      expect(invalid.tonnes).toBe(412345)
      expect(invalid.schedule).toBe(plan.schedule)
      const fixed = moveOre(invalid, '2000000')
      expect(fixed.error).toBeUndefined()
      expect(fixed.schedule[3].ore_t).toBe(0)
      expect(fixed.schedule[0].ore_t).toBe(3200000)
    }
  })

  it('chỉ có một bộ giả định, lỗi chung không ghi đè lần chuyển', () => {
    const state = fresh()
    const plan = moveOre(state.b!, '400000')
    const zero = editScenario({ ...state, b: plan }, discount, '0')
    const invalid = editScenario({ ...zero, active: 'A' }, discount, '-1')
    const result = compareSchedules(invalid.a.inputs, invalid.b!)
    expect(result.a.npvUsd).toBe(59480000)
    expect(result.b.npvUsd).toBe(59480000)
    expect(result.deltaNpvUsd).toBe(0)
    expect(currentDraft({ ...invalid, active: 'B' }).edits.discount_rate_pct.error).toBeTruthy()
    expect(invalid.b).toBe(plan)
  })

  it('lấy lịch đã sửa làm mốc, giữ hàm lượng phối trộn chưa làm tròn', () => {
    const state = fresh()
    const route = changeRoute(moveOre(state.b!, '400000'), { fromYear: 2, toYear: 1 })
    expect(route.tonnes).toBe(0)
    const trial = moveOre(route, '300001')
    expect(trial.schedule[0].cu_grade_pct).toBe((1200000 * 0.65 + 300001 * 0.7) / 1500001)
    const invalid = editScenario({ ...state, b: trial }, ore, '')
    expect(invalid.b!.tonnes).toBe(300001)
    const edited = editScenario(invalid, ore, '1600001')
    expect(edited.b!.tonnes).toBe(0)
    const next = moveOre(edited.b!, '12345')
    const result = compareSchedules(state.a.inputs, next)
    expect(result.b.schedule[0].ore_t).toBe(1612346)
    expect(result.deltaOreT).toBe(100000)
    expect(result.deltaCuT).toBeCloseTo((100000 * trial.schedule[0].cu_grade_pct) / 100, 8)
    expect(result.a.schedule[0].ore_t).toBe(1200000)
  })

  it('sao chép A đã sửa, trả B về A khác với khôi phục mẫu', () => {
    const edited = editScenario(startPlanning(sampleProject), ore, '1100000')
    const copy = copyA(edited)
    const price = { field: 'cu_price_usd_per_t' } as const
    const next = editScenario(editScenario(copy, ore, '0'), price, '8500')
    expect(next.a.inputs.schedule[0].ore_t).toBe(1100000)
    expect(next.b!.schedule[0].ore_t).toBe(0)
    const restored = copyA(next)
    expect(restored.b!.schedule).toEqual(edited.a.inputs.schedule)
    expect(currentDraft(restored).inputs.assumptions.cu_price_usd_per_t).toBe(8500)
    const initial = startPlanning(sampleProject)
    expect(initial.a.inputs.schedule[0].ore_t).toBe(1200000)
    expect(initial.a.inputs.assumptions.cu_price_usd_per_t).toBe(8000)
    expect(initial.b).toBeUndefined()
  })
})
