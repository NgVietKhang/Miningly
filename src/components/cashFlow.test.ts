import { describe, expect, it } from 'vitest'
import { createDraft, editDraft } from '../data/draft'
import { sampleProject } from '../data/sample'
import { calculateProject } from '../domain/production'
import { cashAxis, cashLabel } from './cashFlow'

describe('Dòng tiền và giá trị hiện tại trên bản nháp từ A', () => {
  it('tách năm 0, dùng chung tỷ lệ cho tiền vào và tiền ra, tính NPV trước khi làm tròn', () => {
    const project = calculateProject(createDraft(sampleProject).inputs)
    const flows = [project.yearZero, ...project.schedule]
    expect(flows.map((row) => row.year)).toEqual([0, 1, 2, 3, 4, 5])
    const values = flows.map((row) => row.cashFlowUsd)
    expect(values.map((usd) => cashLabel(usd))).toEqual([
      '−120.00',
      '+24.56',
      '+50.12',
      '+44.00',
      '+52.40',
      '+8.40',
    ])
    const axis = cashAxis(values)
    expect(axis.ticks).toContain(0)
    expect(axis.height(values[0]) + axis.zero).toBeCloseTo(100)
    expect(axis.height(values[1]) / axis.height(values[0])).toBeCloseTo(24.56 / 120, 10)
    expect(flows[1].presentValueUsd).toBeCloseTo(22_327_272.727273, 5)
    expect(project.totalCashFlowUsd).toBe(59_480_000)
    expect(project.npvUsd).toBeCloseTo(17_812_255.75)
  })

  it('chiết khấu 0% giữ lịch và dòng tiền, PV từng năm bằng CF', () => {
    const draft = createDraft(sampleProject)
    const zero = editDraft(draft, { field: 'discount_rate_pct' }, '0')
    expect(zero.inputs.schedule).toEqual(sampleProject.schedule)
    const project = calculateProject(zero.inputs)
    const flows = [project.yearZero, ...project.schedule]
    expect(flows.map((row) => row.cashFlowUsd)).toEqual([
      -120_000_000, 24_560_000, 50_120_000, 44_000_000, 52_400_000, 8_400_000,
    ])
    for (const row of flows) expect(row.presentValueUsd).toBe(row.cashFlowUsd)
    expect(project.npvUsd).toBe(59_480_000)
  })

  it('hàm lượng bằng 0 rồi nhập dở vẫn giữ dòng tiền âm đến khi sửa', () => {
    const grade = { year: 1, field: 'cu_grade_pct' } as const
    const draft = editDraft(createDraft(sampleProject), grade, '0')
    const invalid = editDraft(draft, grade, '0,')
    const first = calculateProject(invalid.inputs).schedule[0]
    expect(cashLabel(first.cashFlowUsd)).toBe('−31.60')
    expect(first.presentValueUsd).toBeCloseTo(-28_727_272.73)
    const fixed = editDraft(invalid, grade, '0,65')
    expect(calculateProject(fixed.inputs).npvUsd).toBeCloseTo(17_812_255.75)
  })

  it('không hiện âm 0 khi bỏ vốn đầu tư và trừ đúng chi phí đóng mỏ một lần', () => {
    const draft = editDraft(createDraft(sampleProject), { field: 'initial_capex_usd' }, '0')
    const edited = editDraft(draft, { field: 'closure_cost_usd' }, '16400000')
    const project = calculateProject(edited.inputs)
    expect(cashLabel(project.yearZero.cashFlowUsd)).toBe('0.00')
    expect(project.schedule.map((row) => row.closureCostUsd)).toEqual([0, 0, 0, 0, 16_400_000])
    expect(project.schedule[4]).toMatchObject({ cashFlowUsd: 0, presentValueUsd: 0 })
    expect(project.totalCashFlowUsd).toBe(171_080_000)
  })
})

describe('Trục dòng tiền', () => {
  it.each([
    [0, 0],
    [0, -10_000],
    [50_000, 100],
    [-1, 1],
    [-120_000_000, 9e28],
  ])('giữ đường 0 và các cột trong biểu đồ với %i và %i USD', (a, b) => {
    const axis = cashAxis([a, b])
    expect(axis.ticks).toContain(0)
    expect(axis.height(0)).toBe(0)
    for (const usd of [a, b]) {
      const end = axis.zero - Math.sign(usd) * axis.height(usd)
      expect(end).toBeGreaterThanOrEqual(-1e-10)
      expect(end).toBeLessThanOrEqual(100 + 1e-10)
    }
  })

  it('giữ dấu cho số khác 0 dù làm tròn đến hai chữ số sẽ thành 0,00', () => {
    expect(cashLabel(-1)).toBe('−1e-6')
    expect(cashLabel(1)).toBe('+1e-6')
    expect(cashLabel(1e12)).toBe('+1e6')
  })
})
