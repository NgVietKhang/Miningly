import { describe, expect, it } from 'vitest'
import { finish, record, undo, type History } from './history'
import { sampleProject } from './sample'
import {
  changeRoute,
  compareSchedules,
  copyA,
  editScenario,
  moveOre,
  startPlanning,
} from './scenarios'

function transfer(tonnes: string) {
  const state = copyA(startPlanning(sampleProject))
  return { ...state, b: moveOre(state.b!, tonnes) }
}

describe('Chênh lệch B − A', () => {
  it.each([10, 0])('đối chiếu từng năm và cộng PV chưa làm tròn ở %i%%', (rate) => {
    const { a, b } = editScenario(transfer('400000'), { field: 'discount_rate_pct' }, String(rate))
    const { yearZero, years, totals, deltaNpvUsd } = compareSchedules(a.inputs, b!)
    expect(yearZero).toEqual({
      year: 0,
      cash: { a: -120000000, b: -120000000, delta: 0 },
      pv: { a: -120000000, b: -120000000, delta: 0 },
    })
    expect(years.map((row) => row.ore.delta)).toEqual([400000, 0, 0, -400000, 0])
    expect(years.map((row) => row.waste.delta)).toEqual([0, 0, 0, 0, 0])
    expect(years.map((row) => row.copper.delta)).toEqual([2600, 0, 0, -2600, 0])
    expect(years.map((row) => row.cash.delta)).toEqual([12720000, 0, 0, -12720000, 0])
    expect(totals.ore).toEqual({ a: 8000000, b: 8000000, delta: 0 })
    expect(totals.waste).toEqual({ a: 13000000, b: 13000000, delta: 0 })
    expect(totals.copper).toEqual({ a: 50900, b: 50900, delta: 0 })
    expect(totals.cash).toEqual({ a: 59480000, b: 59480000, delta: 0 })
    if (rate) {
      expect(years[0].pv.delta).toBeCloseTo(11563636.36)
      expect(years[3].pv.delta).toBeCloseTo(-8687931.15)
      expect(totals.pv.a).toBeCloseTo(17812255.75)
      expect(totals.pv.b).toBeCloseTo(20687960.96)
    } else {
      for (const row of years) expect(row.pv).toEqual(row.cash)
      expect(totals.pv).toEqual(totals.cash)
    }
    const sum = years.reduce((sum, row) => sum + row.pv.delta, yearZero.pv.delta)
    expect(sum).toBeCloseTo(rate ? 2875705.21 : 0)
    expect(sum).toBeCloseTo(deltaNpvUsd, 7)
    expect(totals.pv.delta).toBe(deltaNpvUsd)
  })

  it('phân biệt sửa đất đá với chuyển quặng, kể cả khi thứ tự dòng thay đổi', () => {
    const { a, b } = editScenario(transfer('400000'), { year: 2, field: 'waste_t' }, '3000000')
    const { years, totals } = compareSchedules(a.inputs, {
      ...b!,
      schedule: [...b!.schedule].reverse(),
    })
    expect(years[1].waste.delta).toBe(-200000)
    expect(totals.waste.delta).toBe(-200000)
    expect(totals.cash.delta).toBe(600000)
    expect(totals.ore.delta).toBe(0)
    expect(totals.copper.delta).toBe(0)
  })
})

describe('Một lần hoàn tác', () => {
  it('gom lần nhập, giữ mốc mới khi trở lại cùng ô và khôi phục cả lỗi', () => {
    const original = transfer('400000')
    let history: History = { current: original }
    const target = { year: 1, field: 'ore_t' } as const
    function enter(text: string) {
      history = record(history, editScenario(history.current, target, text), 'Lịch B', '1.ore_t')
    }
    for (const text of ['', '1', '16', '1650000']) enter(text)
    expect(history.current.b!.tonnes).toBe(0)
    const restored = undo(history)
    expect(restored).toEqual({ current: original })
    expect(undo(restored)).toBe(restored)
    history = finish(history)
    enter('-1')
    expect(undo(history).current.b!.schedule[0].ore_t).toBe(1650000)
    const invalid = history.current
    history = finish(history)
    enter('1700000')
    expect(undo(history).current).toEqual(invalid)
  })

  it('giữ năm chuyển và hàm lượng phối trộn sau khi đổi phương án rồi hoàn tác', () => {
    const start = transfer('0')
    const route = changeRoute(start.b, { fromYear: 2, toYear: 1 })
    const trial = { ...start, b: moveOre(route, '300001') }
    const edit = record({ current: trial }, copyA(trial), 'Trả B về A')
    const result = undo({ ...edit, current: { ...edit.current, active: 'A' } })
    expect(result.current.active).toBe('A')
    expect(result.current.b).toEqual(trial.b)
    expect(moveOre(result.current.b!, '400000').schedule[0].ore_t).toBe(1600000)
  })
})
