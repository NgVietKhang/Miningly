import { describe, expect, it } from 'vitest'
import csv from '../../examples/miningly-cu-5y.csv?raw'
import { record, undo } from './history'
import { parsePaste } from './paste'
import { sampleProject } from './sample'
import { copyA, editScenario, moveOre, replaceSchedule, startPlanning } from './scenarios'

const table = csv.trim().replaceAll(',', '\t')
const lines = table.split('\n').slice(1)

describe('Dán lịch từ Excel', () => {
  it('nhận tiêu đề, CRLF, dấu phẩy hoặc chấm và xếp lại năm cho bảng không tiêu đề', () => {
    expect(
      parsePaste(table.replace('0.65', '0,65').replaceAll('\n', '\r\n') + '\r\n').schedule,
    ).toEqual(sampleProject.schedule)
    expect(parsePaste([...lines].reverse().join('\n')).schedule).toEqual(sampleProject.schedule)
    expect(
      parsePaste(table.replace('1200000', '0').replace('0.65', '100')).schedule?.[0],
    ).toMatchObject({ ore_t: 0, cu_grade_pct: 100 })
  })

  it.each([
    ['year', 'năm', /Dòng 1, cột 1 · Sai tiêu đề/],
    ['1\t1200000', '6\t1200000', /Dòng 2, cột 1 .*1 đến 5/],
    ['2\t1800000', '1\t1800000', /Dòng 3, cột 1 .*Trùng năm/],
    ['1200000', '9007199254740992', /Dòng 2, cột 2 .*quá lớn/],
    ['1200000', '1.200.000', /Dòng 2, cột 2 .*nguyên/],
    ['1200000', '-1', /Dòng 2, cột 2 .*không âm/],
    ['3200000', '1,5', /Dòng 2, cột 3 .*nguyên/],
    ['0.55', '', /Dòng 6, cột 4 .*Ô trống/],
    ['\t0.55', '', /Dòng 6, cột 4 .*4 cột/],
    ['0.65', '0.65\t', /Dòng 2, cột 5 .*4 cột/],
    ['0.65', '0.6,5', /Dòng 2, cột 4 .*0,65/],
    ['0.65', 'Infinity', /Dòng 2, cột 4 .*0,65/],
    ['0.65', '1e-2', /Dòng 2, cột 4 .*0,65/],
    ['0.65', '100,01', /Dòng 2, cột 4 .*100%/],
  ] as const)('từ chối %s → %s', (from, to, message) => {
    const result = parsePaste(table.replace(from, to))
    expect(result.schedule).toBeUndefined()
    expect(result.errors.join(' ')).toMatch(message)
  })

  it('chỉ nhận đủ năm và báo nhiều ô sai cùng lúc', () => {
    expect(parsePaste(lines.slice(0, 4).join('\n')).errors.join()).toContain('thiếu (5)')
    expect(parsePaste(table + '\n' + lines[4]).errors.join()).toContain('Thừa dòng')
    expect(parsePaste(table.replace('1200000', '').replace('0.65', '-1')).errors).toHaveLength(2)
  })

  it('giữ lỗi giả định và lịch kia, thay B đặt mốc mới, hoàn tác lấy lại lần chuyển', () => {
    const copy = copyA(startPlanning(sampleProject))
    const current = editScenario(
      { ...copy, b: moveOre(copy.b!, '400000') },
      { field: 'cu_price_usd_per_t' },
      '',
    )
    const schedule = parsePaste(table.replace('1200000', '2100000')).schedule!
    const next = replaceSchedule(current, schedule)
    expect(next.b).toMatchObject({ before: schedule, schedule, tonnes: 0, text: '0' })
    expect(next.a).toBe(current.a)
    expect(undo(record({ current }, next, 'Dán lịch B')).current).toEqual(current)
    const replacedA = replaceSchedule({ ...current, active: 'A' }, schedule)
    expect(replacedA.a.edits.cu_price_usd_per_t.error).toBeTruthy()
    expect(replacedA.b).toBe(current.b)
    expect(copyA(replacedA).imported.B).toBe(true)
  })
})
