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

// Fixed schema labels contain neither delimiter. Test quoting separately.
function read(csv: string) {
  const rows = csv
    .slice(1, -2)
    .split('\r\n')
    .map((line) => line.split(csv.startsWith('\uFEFFScenario,') ? ',' : ';'))
  expect(rows.every((row) => row.length === 12)).toBe(true)
  expect(rows[0].slice(3, 9)).toEqual(['Year 0', 'Year 1', 'Year 2', 'Year 3', 'Year 4', 'Year 5'])
  return (plan: string, label: string) => {
    const matches = rows.filter((r) => r[0] === plan && r[1] === label)
    expect(matches).toHaveLength(1)
    return matches[0].slice(3, 10).map((x) => (x === '' ? null : Number(x.replace(',', '.'))))
  }
}

describe('Xuất CSV cho Excel', () => {
  it('giữ Unicode, BOM, CRLF và trích dẫn theo đúng dấu tách cột', () => {
    const values = [['Đất; đá', 'A, B', 'Mỏ "An Sơn"', 'x\r\ny', null, -0.65]]
    expect(encodeCsv(values, ',')).toBe('\uFEFF"Đất; đá";A, B;"Mỏ ""An Sơn""";"x\r\ny";;-0,65\r\n')
    expect(encodeCsv(values, '.')).toBe('\uFEFFĐất; đá,"A, B","Mỏ ""An Sơn""","x\r\ny",,-0.65\r\n')
  })
  it.each([10, 0])('matches both English downloads at %i%%', (rate) => {
    const data = report(
      editScenario(transfer(400000), { field: 'discount_rate_pct' }, String(rate)),
    )
    const prefix = `examples/miningly-ab-5y-${rate ? '' : 'zero-'}decimal-`
    expect(projectCsv(data)).toBe(readFileSync(prefix + 'point.csv', 'utf8'))
    expect(projectCsv(data, ',')).toBe(readFileSync(prefix + 'comma.csv', 'utf8'))
  })

  it.each(['.', ','] as const)('keeps blended grade precision with decimal %s', (decimal) => {
    const state = transfer(0)
    state.b = moveOre({ ...state.b, fromYear: 2 }, '300001')
    const row = read(projectCsv(report(state), decimal))
    expect(row('B', 'Copper grade')[1]).toBe(state.b.schedule[0].cu_grade_pct)
    expect(row('B', 'Contained copper')[6]).toBeCloseTo(50900, 8)
  })
  it('đối chiếu bài tập giảm 200.000 t đất đá trong CSV ở 0%', () => {
    const reduced = editScenario(transfer(400000), { year: 2, field: 'waste_t' }, '3000000')
    const state = editScenario(reduced, { field: 'discount_rate_pct' }, '0')
    const csv = projectCsv(report(state), ',')
    const history = readFileSync('examples/miningly-ab-5y-zero-vi.csv', 'utf8')
    const numbers = (data: string) =>
      data
        .trim()
        .split('\r\n')
        .slice(1)
        .map((line) => line.split(';').slice(3, 10))
    expect(numbers(csv)).toEqual(numbers(history))
    const row = read(csv)
    expect(row('B − A', 'Waste stripped')[2]).toBe(-200000)
    expect(row('A', 'Mining cost')[2]! - row('B', 'Mining cost')[2]!).toBe(600000)
    expect(row('B − A', 'Present value (PV) · Total = pre-tax NPV')).toEqual([
      0, 12720000, 600000, 0, -12720000, 0, 600000,
    ])
  })
  it.each([10, 0])('tính lại CF, PV và NPV chỉ từ các ô CSV ở %i%%', (discount) => {
    const state = editScenario(transfer(400000), { field: 'discount_rate_pct' }, String(discount))
    const row = read(projectCsv(report(state), ','))
    const get = (key: string) => row('Shared assumptions', key)[6]!
    expect(get('Real discount rate')).toBe(discount)
    const npvs = ['A', 'B'].map((plan, index) => {
      const metric = (key: string) => row(plan, key)
      const cf = metric('Pre-tax cash flow (CF)')
      const pv = metric('Present value (PV) · Total = pre-tax NPV')
      expect(cf[0]).toBe(-get('Initial capital expenditure (Year 0)'))
      expect(pv[0]).toBe(cf[0])
      expect(metric('Closure cost')).toEqual([null, 0, 0, 0, 0, 8000000, 8000000])
      let npv = cf[0]!
      for (let t = 1; t <= 5; t++) {
        const ore = metric('Ore mined')[t]!
        const moved = ore + metric('Waste stripped')[t]!
        const revenue =
          (ore * metric('Copper grade')[t]! * get('Recovery') * get('Copper price')) / 10000
        const cost = moved * get('Mining cost') + ore * get('Processing cost') + get('Fixed cost')
        const cash = revenue - cost - (t === 5 ? get('Closure cost (end of Year 5)') : 0)
        expect(cf[t]).toBeCloseTo(cash, 6)
        const value = cash / (1 + get('Real discount rate') / 100) ** t
        expect(pv[t]).toBeCloseTo(value, 6)
        npv += value
      }
      expect(cf[6]).toBe(59480000)
      expect(pv[6]).toBeCloseTo(npv, 6)
      expect(npv).toBeCloseTo(discount ? [17812255.75, 20687960.96][index] : 59480000)
      return npv
    })
    expect(row('B − A', 'Present value (PV) · Total = pre-tax NPV')[6]).toBeCloseTo(
      npvs[1] - npvs[0],
      6,
    )
    expect(npvs[1] - npvs[0]).toBeCloseTo(discount ? 2875705.21 : 0)
  })
  it('keeps sources separate when B is imported', () => {
    const data = report(transfer(400000))
    const csv = projectCsv({ ...data, imported: { A: false, B: true } })
    expect(csv).toMatch(/A,Ore mined,.*An Son Copper Mine · Synthetic data,/)
    expect(csv).toMatch(/B,Ore mined,.*Imported schedule,/)
  })

  it('phân biệt hai giới hạn, năm không quặng và số 0', () => {
    const a = editScenario(startPlanning(sampleProject), { field: 'ore_t', year: 1 }, '0')
    const state = editScenario(copyA(a), { field: 'ore_t', year: 1 }, '2100000')
    const row = read(projectCsv(report(state), ','))
    expect(row('A', 'Stripping ratio')[1]).toBeNull()
    expect(row('A', 'Recovered copper')[1]).toBe(0)
    expect(row('A', 'Pre-tax cash flow (CF)')[1]).toBe(-13600000)
    expect(row('B', 'Mine capacity excess')[1]).toBe(300000)
    expect(row('B', 'Plant capacity excess')[1]).toBe(100000)
    expect(row('B', 'Pre-tax cash flow (CF)')[1]).toBe(53180000)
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
      'A · Year 2',
      'Shared assumptions',
      'B · Year 5',
      'B · Tonnes to transfer',
    ])
  })
})
