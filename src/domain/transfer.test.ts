import { describe, expect, it } from 'vitest'
import { sampleProject } from '../data/sample'
import { calculateProject } from './production'
import { transferOre } from './transfer'

const schedule = Object.freeze(sampleProject.schedule.map((row) => Object.freeze({ ...row })))
const request = { fromYear: 4, toYear: 1, tonnes: 400_000 }

describe('Chuyển quặng trên bản sao', () => {
  it('tính các lần kéo từ cùng một lịch gốc, tách cả những dòng không đổi', () => {
    const a = calculateProject({ ...sampleProject, schedule })
    const first = transferOre(a.schedule, request)
    const next = transferOre(a.schedule, { ...request, tonnes: 700_000 })
    if (!first.ok || !next.ok) throw new Error('Không chuyển được quặng mẫu')
    expect(first.schedule.map((p) => p.ore_t)).toEqual([
      1_600_000, 1_800_000, 2_000_000, 1_600_000, 1_000_000,
    ])
    expect(next.schedule[0].ore_t).toBe(1_900_000)
    expect(a.schedule[0].ore_t).toBe(1_200_000)
    expect(first.schedule[0]).not.toHaveProperty('cashFlowUsd')
    expect(first.schedule[1]).not.toBe(a.schedule[1])
    expect(first.schedule[1]).toEqual(schedule[1])
  })

  it('phối trộn 300.000 tấn từ năm 2 sang năm 1 theo khối lượng', () => {
    const result = transferOre(schedule, { fromYear: 2, toYear: 1, tonnes: 300_000 })
    if (!result.ok) throw new Error(result.message)
    const [target, source] = result.schedule
    expect(target).toEqual({ ...schedule[0], ore_t: 1_500_000, cu_grade_pct: 0.66 })
    expect(source).toEqual({ ...schedule[1], ore_t: 1_500_000, cu_grade_pct: 0.7 })
    expect(result.schedule.slice(2)).toEqual(schedule.slice(2))
  })

  it('đích trống giữ hàm lượng cũ khi chuyển 0 tấn, nhận hàm lượng nguồn khi chuyển hết', () => {
    const empty = [{ ...schedule[0], ore_t: 0 }, ...schedule.slice(1)]
    const zero = transferOre(empty, { fromYear: 2, toYear: 1, tonnes: 0 })
    expect(zero).toEqual({ ok: true, schedule: empty })
    const full = transferOre(empty, { fromYear: 2, toYear: 1, tonnes: 1_800_000 })
    if (!full.ok) throw new Error(full.message)
    expect(full.schedule[0]).toEqual({ ...empty[0], ore_t: 1_800_000, cu_grade_pct: 0.7 })
    expect(full.schedule[1]).toEqual({ ...empty[1], ore_t: 0 })
  })

  it('bảo toàn tổng quặng, đồng chứa và lịch đất đá cho mọi cặp năm, kể cả hàm lượng lẻ', () => {
    for (const source of schedule) {
      for (const target of schedule) {
        if (source.year === target.year) continue
        for (const tonnes of [0, 1, 333_333, source.ore_t]) {
          const result = transferOre(schedule, {
            fromYear: source.year,
            toYear: target.year,
            tonnes,
          })
          if (!result.ok) throw new Error(result.message)
          const rows = result.schedule
          expect(rows.reduce((sum, p) => sum + p.ore_t, 0)).toBe(8_000_000)
          expect(rows.reduce((sum, p) => sum + p.ore_t * (p.cu_grade_pct / 100), 0)).toBeCloseTo(
            50_900,
            9,
          )
          expect(rows.map((p) => p.waste_t)).toEqual(schedule.map((p) => p.waste_t))
          expect(rows[source.year - 1].cu_grade_pct).toBe(source.cu_grade_pct)
          expect(rows[source.year - 1].ore_t).toBe(source.ore_t - tonnes)
          expect(rows[target.year - 1].ore_t).toBe(target.ore_t + tonnes)
        }
      }
    }
  })
})

describe('Giữ lịch hợp lệ gần nhất khi từ chối chuyển quặng', () => {
  it.each([
    [{ fromYear: 0 }, 'fromYear'],
    [{ fromYear: 2.5 }, 'fromYear'],
    [{ toYear: 6 }, 'toYear'],
    [{ toYear: NaN }, 'toYear'],
    [{ toYear: 4 }, 'toYear'],
  ])('báo đúng trường năm sai với %j', (changes, field) => {
    expect(transferOre(schedule, { ...request, ...changes })).toMatchObject({ ok: false, field })
  })

  it('từ chối khi tổng số tấn ở đích vượt giới hạn số nguyên an toàn', () => {
    const target = { ...schedule[0], ore_t: Number.MAX_SAFE_INTEGER }
    const result = transferOre([target, ...schedule.slice(1)], { ...request, tonnes: 1 })
    expect(result).toMatchObject({ ok: false, field: 'tonnes' })
  })

  it.each([
    -1,
    0.5,
    NaN,
    Infinity,
    '',
    '1e3',
    '400.000',
    null,
    1_600_001,
    Number.MAX_SAFE_INTEGER + 1,
  ])('từ chối %s tấn mà không ghi đè kết quả trước', (tonnes) => {
    const valid = transferOre(schedule, request)
    if (!valid.ok) throw new Error(valid.message)
    const previous = structuredClone(valid.schedule)
    const invalid = transferOre(valid.schedule, { ...request, tonnes })
    expect(invalid).toMatchObject({ ok: false, field: 'tonnes', message: expect.any(String) })
    expect(invalid).not.toHaveProperty('schedule')
    expect(valid.schedule).toEqual(previous)
  })
})
