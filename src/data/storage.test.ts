import { describe, expect, it } from 'vitest'
import day15 from '../../tests/fixtures/day15-v1.json?raw'
import { sampleProject } from './sample'
import {
  changeRoute,
  compareSchedules,
  copyA,
  editScenario,
  moveOre,
  startPlanning,
} from './scenarios'
import { deserialize, serialize } from './storage'

const both = copyA(startPlanning(sampleProject))
const trial = { ...both, b: moveOre(both.b!, '400000') }

describe('JSON dự án trong trình duyệt', () => {
  it('replays the fixed DAY 15 v1 transfer once and preserves both schedule sources', () => {
    const restored = deserialize(day15)
    expect(restored.active).toBe('B')
    expect(restored.imported).toEqual({ A: false, B: true })
    expect(restored.a.inputs.schedule).toEqual(sampleProject.schedule)
    expect(restored.b).toMatchObject({ fromYear: 4, toYear: 1, tonnes: 400_000 })
    const { a, b, deltaNpvUsd } = compareSchedules(restored.a.inputs, restored.b!)
    expect(a.npvUsd).toBeCloseTo(17_812_255.75)
    expect(b.npvUsd).toBeCloseTo(20_687_960.96)
    expect(deltaNpvUsd).toBeCloseTo(2_875_705.21)
    expect(JSON.parse(serialize(restored))).toEqual(JSON.parse(day15))
  })

  it('khôi phục mốc B và đối chiếu NPV, công suất sau khi tải lại', () => {
    const raw = serialize(trial)
    expect(raw).not.toMatch(/npv|cashFlow|edits|error|text/i)
    const { a, b, active } = deserialize(raw)
    expect(active).toBe('B')
    expect(compareSchedules(a.inputs, b!).deltaNpvUsd).toBeCloseTo(2875705.21)
    const zero = deserialize(serialize(editScenario(trial, { field: 'discount_rate_pct' }, '0')))
    expect(compareSchedules(zero.a.inputs, zero.b!).deltaNpvUsd).toBe(0)
    const atLimit = compareSchedules(a.inputs, moveOre(b!, '600000')).b
    expect(atLimit.schedule[0].movedT).toBe(5000000)
    expect(atLimit.capacityViolations).toEqual([])
    expect(compareSchedules(a.inputs, moveOre(b!, '700000')).b.capacityViolations).toEqual([
      { type: 'mining', year: 1, excessT: 100000 },
    ])
  })

  it('giữ hàm lượng phối trộn chưa làm tròn và bỏ chuỗi lỗi khi khôi phục', () => {
    const mixed = moveOre(changeRoute(trial.b, { fromYear: 2, toYear: 1 }), '300001')
    const invalid = editScenario(
      { ...trial, b: moveOre(mixed, '-1'), active: 'A' },
      { year: 1, field: 'ore_t' },
      '',
    )
    const restored = deserialize(serialize(invalid))
    expect(restored.a.edits).toEqual({})
    expect(restored.active).toBe('A')
    expect(restored.b).toEqual(mixed)
    const manual = editScenario({ ...trial, b: mixed }, { year: 3, field: 'waste_t' }, '0')
    expect(deserialize(serialize(manual)).b?.before).toEqual(manual.b?.schedule)
  })

  it('từ chối tệp hỏng, sai phiên bản, thiếu phương án, sai năm, giả định và lần chuyển', () => {
    const data = JSON.parse(serialize(trial))
    for (const change of [
      { version: 2 },
      { active: 'C' },
      { b: undefined },
      { a: data.a.slice(1) },
      { a: [...data.a].reverse() },
      { imported: null },
      { assumptions: { ...data.assumptions, cu_recovery_pct: 101 } },
      { assumptions: { ...data.assumptions, mining_capacity_t_per_year: 0 } },
      { b: { ...data.b, tonnes: 2000001 } },
      { b: { ...data.b, fromYear: 1 } },
      ...[{ ore_t: 0.5 }, { waste_t: -1 }, { cu_grade_pct: '0.6' }, { year: 2 }].map((patch) => ({
        a: [{ ...data.a[0], ...patch }, ...data.a.slice(1)],
      })),
    ])
      expect(() => deserialize(JSON.stringify({ ...data, ...change }))).toThrow()
    expect(() => deserialize('{')).toThrow()
  })
})
