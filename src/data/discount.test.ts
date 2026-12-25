import { describe, expect, it } from 'vitest'
import { calculateProject } from '../domain/production'
import { sampleProject } from './sample'
import { compareSchedules, copyA, editScenario, moveOre, startPlanning } from './scenarios'
import { discountTrial } from './discount'

function transfer(tonnes = '400000') {
  const state = copyA(startPlanning(sampleProject))
  return { ...state, b: moveOre(state.b!, tonnes) }
}

describe('Thử chiết khấu 0% trên lịch đang mở', () => {
  it.each([10, 0])('so với mốc 10%% khi dự án ở %i%%, giữ nguyên đầu vào và kết quả', (rate) => {
    const state = editScenario(transfer(), { field: 'discount_rate_pct' }, String(rate))
    const comparison = compareSchedules(state.a.inputs, state.b!)
    const original = structuredClone({ state, comparison })
    const trial = discountTrial(comparison.a, comparison)
    expect(trial.referenceRate).toBe(10)
    expect(trial.base.npvUsd).toBeCloseTo(17812255.75)
    expect(trial.alternative!.npvUsd).toBeCloseTo(20687960.96)
    expect(trial.before).toBeCloseTo(2875705.21)
    expect(trial.answer).toBe(0)
    expect(trial.zero).toBe(0)
    expect(trial.base.totalCashFlowUsd).toBe(59480000)
    expect(trial.alternative!.totalCashFlowUsd).toBe(59480000)
    expect({ state, comparison }).toEqual(original)
  })

  it.each([
    ['3000000', 600000, 1],
    ['3400000', -600000, -1],
  ])('đất đá năm 2 của B là %s t', (waste, delta, answer) => {
    const { a, b } = editScenario(transfer(), { year: 2, field: 'waste_t' }, waste)
    const comparison = compareSchedules(a.inputs, b!)
    const trial = discountTrial(comparison.a, comparison)
    expect(trial.zero).toBe(delta)
    expect(trial.answer).toBe(answer)
    expect(trial.before).toBeCloseTo(2875705.21 + delta / 1.1 ** 2)
  })

  it('chỉ A, không có quặng, toàn bộ dòng tiền âm và chiết khấu lẻ', () => {
    const a = calculateProject({
      ...sampleProject,
      schedule: sampleProject.schedule.map((row) => ({ ...row, ore_t: 0 })),
      assumptions: { ...sampleProject.assumptions, discount_rate_pct: 7.25 },
    })
    const trial = discountTrial(a)
    expect(trial.referenceRate).toBe(7.25)
    expect(trial.zero).toBe(-187000000)
    expect(trial.answer).toBe(-1)
    expect(trial.alternative).toBeUndefined()
  })

  it.each(['600000', '700000'])('giữ nguyên sản lượng và cảnh báo khi chuyển %s t', (tonnes) => {
    const { a, b } = transfer(tonnes)
    const comparison = compareSchedules(a.inputs, b)
    const { alternative, zero } = discountTrial(comparison.a, comparison)
    expect(alternative!.schedule[0].ore_t).toBe(1200000 + Number(tonnes))
    expect(alternative!.capacityViolations).toEqual(
      tonnes === '600000' ? [] : [{ year: 1, type: 'mining', excessT: 100000 }],
    )
    expect(zero).toBe(0)
  })

  it('đánh giá theo chênh lệch đến cent, bỏ qua phần lẻ do phối trộn', () => {
    const { a, b } = transfer()
    const comparison = compareSchedules(a.inputs, moveOre({ ...b, fromYear: 2 }, '317263'))
    expect(discountTrial(comparison.a, comparison).answer).toBe(0)
  })
})
