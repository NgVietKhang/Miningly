import { describe, expect, it } from 'vitest'
import { calculateProject } from '../domain/production'
import { createDraft, editDraft, fieldId, fieldValue, type Target } from './draft'
import { sampleProject } from './sample'

const ore = { year: 3, field: 'ore_t' } as const
const grade = { year: 3, field: 'cu_grade_pct' } as const
const price = { field: 'cu_price_usd_per_t' } as const
const discount = { field: 'discount_rate_pct' } as const

describe('Bản nháp từ phương án A', () => {
  it.each<[Target, string, number, number, number]>([
    [price, '8500', 10_800, 49_400_000, 35_278_624.16],
    [ore, '1900000', 10_260, 41_180_000, 15_693_548.01],
    [{ field: 'processing_cost_usd_per_t_ore' }, '13', 10_800, 42_000_000, 11_744_165.51],
    [discount, '0', 10_800, 44_000_000, 59_480_000],
  ])('đổi riêng %j thành %s', (target, text, copper, cash, npv) => {
    const original = structuredClone(sampleProject)
    const initial = createDraft(sampleProject)
    expect(initial.inputs.assumptions).not.toBe(sampleProject.assumptions)
    expect(initial.inputs.schedule[2]).not.toBe(sampleProject.schedule[2])
    const edited = editDraft(initial, target, text)
    const project = calculateProject(edited.inputs)
    expect(project.schedule[2].recoveredCuT).toBeCloseTo(copper)
    expect(project.schedule[2].cashFlowUsd).toBeCloseTo(cash)
    expect(project.npvUsd).toBeCloseTo(npv)
    if (target.field === 'discount_rate_pct') {
      expect(project.schedule.map((row) => row.cashFlowUsd)).toEqual([
        24_560_000, 50_120_000, 44_000_000, 52_400_000, 8_400_000,
      ])
    }
    expect(edited.edits[fieldId(target)].changed).toBe(true)
    expect(sampleProject).toEqual(original)
    expect(initial.inputs).toEqual(original)
    const restored = createDraft(sampleProject)
    expect(restored.edits).toEqual({})
    expect(restored.inputs.assumptions.discount_rate_pct).toBe(10)
    expect(calculateProject(restored.inputs).npvUsd).toBeCloseTo(17_812_255.75)
  })

  it.each<[Target, string, number]>([
    [grade, '0,62503', 0.62503],
    [grade, '100', 100],
    [grade, '0', 0],
    [ore, '0', 0],
    [price, '0', 0],
    [discount, '105,25', 105.25],
    [{ field: 'cu_recovery_pct' }, '100', 100],
    [{ field: 'cu_recovery_pct' }, '0', 0],
    [{ field: 'mining_cost_usd_per_t_moved' }, '3.1523', 3.1523],
    [{ field: 'plant_capacity_t_per_year' }, '2000000,5', 2000000.5],
  ])('nhận %j = %s, giữ đủ độ chính xác', (target, text, expected) => {
    const draft = editDraft(createDraft(sampleProject), target, text)
    expect(draft.edits[fieldId(target)].error).toBeUndefined()
    expect(fieldValue(draft.inputs, target)).toBe(expected)
  })

  it.each<[Target, string]>([
    [ore, ''],
    [ore, '-1'],
    [ore, '1.2'],
    [ore, '1,2'],
    [ore, '1.900.000'],
    [ore, '9007199254740992'],
    [{ year: 1, field: 'waste_t' }, '1e6'],
    [grade, '100,001'],
    [grade, '0.'],
    [price, '  '],
    [price, 'NaN'],
    [price, '0x10'],
    [price, 'Infinity'],
    [price, '1,23.4'],
    [price, '9'.repeat(310)],
    [discount, '-0.1'],
    [{ field: 'cu_recovery_pct' }, '101'],
    [{ field: 'mining_capacity_t_per_year' }, '0'],
    [{ field: 'plant_capacity_t_per_year' }, '0,0'],
    [{ field: 'fixed_cost_usd_per_year' }, '-1'],
  ])('giữ bản hợp lệ khi %j sai (%s)', (target, text) => {
    const previous = editDraft(createDraft(sampleProject), target, '25')
    const draft = editDraft(previous, target, text)
    expect(draft.inputs).toBe(previous.inputs)
    expect(draft.edits[fieldId(target)]).toMatchObject({ text, error: expect.any(String) })
    const fixed = editDraft(draft, target, '30')
    expect(fieldValue(fixed.inputs, target)).toBe(30)
    expect(fixed.edits[fieldId(target)].error).toBeUndefined()
  })

  it('giữ lỗi riêng từng ô và bỏ dấu đã sửa khi nhập lại đúng số mẫu', () => {
    const draft = editDraft(createDraft(sampleProject), ore, '1900000')
    const invalid = editDraft(editDraft(draft, ore, ''), price, '8,')
    const fixed = editDraft(invalid, price, '8000.00')
    expect(fixed.edits[fieldId(price)].changed).toBe(false)
    expect(fixed.edits[fieldId(ore)].error).toBeTruthy()
    expect(calculateProject(fixed.inputs).schedule[2].cashFlowUsd).toBeCloseTo(41_180_000)
  })
})
