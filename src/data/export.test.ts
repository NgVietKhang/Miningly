import { readFileSync } from 'node:fs'
import { describe, expect, it } from 'vitest'
import { calculateProject } from '../domain/production'
import { encodeCsv, exportIssues, projectCsv } from './export'
import { sampleProject } from './sample'
import {
  compareSchedules,
  copyA,
  editScenario,
  moveOre,
  startPlanning,
  type Scenarios,
} from './scenarios'

function report({ a, b, imported }: Scenarios) {
  const comparison = b && compareSchedules(a.inputs, b)
  return { a: comparison?.a ?? calculateProject(a.inputs), comparison, imported }
}
function transfer(tonnes: number) {
  const state = copyA(startPlanning(sampleProject))
  return { ...state, b: moveOre(state.b!, String(tonnes)) }
}

// The Vietnamese report has fixed labels without semicolons or line breaks.
function read(csv: string) {
  const rows = csv
    .slice(1, -2)
    .split('\r\n')
    .map((line) => line.split(';'))
  expect(rows.every((row) => row.length === 12)).toBe(true)
  expect(rows[0].slice(3, 9)).toEqual(['Năm 0', 'Năm 1', 'Năm 2', 'Năm 3', 'Năm 4', 'Năm 5'])
  return (plan: string, label: string) => {
    const matches = rows.filter((r) => r[0] === plan && r[1] === label)
    expect(matches).toHaveLength(1)
    return matches[0].slice(3, 10).map((x) => (x === '' ? null : Number(x.replace(',', '.'))))
  }
}

describe('Xuất CSV cho Excel', () => {
  it('giữ tiếng Việt, BOM, CRLF và trích dẫn theo đúng dấu tách cột', () => {
    const values = [['Đất; đá', 'A, B', 'Mỏ "An Sơn"', 'x\r\ny', null, -0.65]]
    expect(encodeCsv(values, ',')).toBe('\uFEFF"Đất; đá";A, B;"Mỏ ""An Sơn""";"x\r\ny";;-0,65\r\n')
    expect(encodeCsv(values, '.')).toBe('\uFEFFĐất; đá,"A, B","Mỏ ""An Sơn""","x\r\ny",,-0.65\r\n')
  })
  it('khớp tệp ví dụ tải từ trình duyệt và giữ số gốc sau phối trộn', () => {
    const csv = projectCsv(report(transfer(400000)), ',')
    expect(csv).toBe(readFileSync('examples/miningly-ab-5y-vi.csv', 'utf8'))
    const state = transfer(0)
    state.b = moveOre({ ...state.b, fromYear: 2 }, '123456')
    const row = read(projectCsv(report(state), ','))
    expect(row('B', 'Hàm lượng Cu')[1]).toBe(state.b.schedule[0].cu_grade_pct)
    expect(row('B', 'Đồng trong quặng')[6]).toBeCloseTo(50900, 8)
  })
  it('đối chiếu bài tập giảm 200.000 t đất đá trong CSV ở 0%', () => {
    const reduced = editScenario(transfer(400000), { year: 2, field: 'waste_t' }, '3000000')
    const state = editScenario(reduced, { field: 'discount_rate_pct' }, '0')
    const csv = readFileSync('examples/miningly-ab-5y-zero-vi.csv', 'utf8')
    expect(projectCsv(report(state), ',')).toBe(csv)
    const row = read(csv)
    expect(row('B − A', 'Đất đá bóc')[2]).toBe(-200000)
    expect(row('B − A', 'PV từng năm, tổng là NPV trước thuế')).toEqual([
      0, 12720000, 600000, 0, -12720000, 0, 600000,
    ])
  })
  it.each([10, 0])('tính lại CF, PV và NPV chỉ từ các ô CSV ở %i%%', (discount) => {
    const state = editScenario(transfer(400000), { field: 'discount_rate_pct' }, String(discount))
    const row = read(projectCsv(report(state), ','))
    const get = (key: string) => row('Giả định chung', key)[6]!
    expect(get('Chiết khấu thực')).toBe(discount)
    const npvs = ['A', 'B'].map((plan, index) => {
      const metric = (key: string) => row(plan, key)
      const cf = metric('Dòng tiền trước thuế (CF)')
      const pv = metric('PV từng năm, tổng là NPV trước thuế')
      expect(cf[0]).toBe(-get('Vốn đầu tư năm 0'))
      expect(pv[0]).toBe(cf[0])
      expect(metric('Chi phí đóng mỏ')).toEqual([null, 0, 0, 0, 0, 8000000, 8000000])
      let npv = cf[0]!
      for (let t = 1; t <= 5; t++) {
        const ore = metric('Quặng khai thác')[t]!
        const moved = ore + metric('Đất đá bóc')[t]!
        const revenue =
          (ore * metric('Hàm lượng Cu')[t]! * get('Thực thu Cu') * get('Giá đồng')) / 10000
        const cost = moved * get('Khai thác') + ore * get('Tuyển quặng') + get('Chi phí cố định')
        const cash = revenue - cost - (t === 5 ? get('Đóng mỏ cuối năm 5') : 0)
        expect(cf[t]).toBeCloseTo(cash, 6)
        const value = cash / (1 + get('Chiết khấu thực') / 100) ** t
        expect(pv[t]).toBeCloseTo(value, 6)
        npv += value
      }
      expect(cf[6]).toBe(59480000)
      expect(pv[6]).toBeCloseTo(npv, 6)
      expect(npv).toBeCloseTo(discount ? [17812255.75, 20687960.96][index] : 59480000)
      return npv
    })
    expect(row('B − A', 'PV từng năm, tổng là NPV trước thuế')[6]).toBeCloseTo(npvs[1] - npvs[0], 6)
    expect(npvs[1] - npvs[0]).toBeCloseTo(discount ? 2875705.21 : 0)
  })
  it('phân biệt hai giới hạn, năm không quặng và số 0', () => {
    const a = editScenario(startPlanning(sampleProject), { field: 'ore_t', year: 1 }, '0')
    const state = editScenario(copyA(a), { field: 'ore_t', year: 1 }, '2100000')
    const row = read(projectCsv(report(state), ','))
    expect(row('A', 'Hệ số bóc')[1]).toBeNull()
    expect(row('A', 'Đồng thu hồi')[1]).toBe(0)
    expect(row('A', 'Dòng tiền trước thuế (CF)')[1]).toBe(-13600000)
    expect(row('B', 'Vượt công suất mỏ')[1]).toBe(300000)
    expect(row('B', 'Vượt công suất tuyển')[1]).toBe(100000)
    expect(row('B', 'Dòng tiền trước thuế (CF)')[1]).toBe(53180000)
  })
  it('phát hiện lỗi cả hai lịch, giả định chung và ô chuyển quặng', () => {
    const state = editScenario(transfer(3000000), { year: 5, field: 'ore_t' }, '')
    const active = editScenario(
      { ...state, active: 'A' },
      { year: 2, field: 'cu_grade_pct' },
      '101',
    )
    const invalid = editScenario(active, { field: 'cu_price_usd_per_t' }, '0,')
    expect(exportIssues(invalid)).toEqual([
      'A · Năm 2',
      'Giả định chung',
      'B · Năm 5',
      'B · Số tấn chuyển',
    ])
  })
})
