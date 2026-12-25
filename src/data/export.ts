import type { AnnualResult, CalculatedProject, CapacityViolation } from '../domain/production'
import { assumptionGroups } from './assumptions'
import type { Comparison, Scenarios } from './scenarios'

export type Decimal = ',' | '.'
type Cell = string | number | null
type Plan = 'A' | 'B'
export interface Report {
  a: CalculatedProject
  comparison?: Comparison
  imported: Scenarios['imported']
}

export function exportIssues({ a, b }: Scenarios) {
  const issues = new Set<string>()
  for (const edit of Object.values(a.edits)) {
    if (edit.error) issues.add(edit.year ? `A · Năm ${edit.year}` : 'Giả định chung')
  }
  for (const edit of Object.values(b?.edits ?? {})) {
    if (edit.error) issues.add(`B · Năm ${edit.year}`)
  }
  if (b?.error) issues.add('B · Số tấn chuyển')
  return [...issues]
}

export const sourceLabel = (imported: boolean) =>
  imported ? 'Lịch từ Excel' : 'Từ mẫu An Sơn (giả lập)'

const ore = 'Quặng khai thác'
const waste = 'Đất đá bóc'
const copper = 'Đồng trong quặng'
const cash = 'Dòng tiền trước thuế (CF)'
const pv = 'PV từng năm, tổng là NPV trước thuế'
const status = (over: boolean) => (over ? 'Vượt công suất · Chỉ để tham khảo' : 'Đạt công suất')

function planRows(plan: Plan, project: CalculatedProject, imported: boolean): Cell[][] {
  const { schedule, yearZero, capacityViolations } = project
  const rows: Cell[][] = []
  const source = sourceLabel(imported)
  const note = status(capacityViolations.length > 0)
  function row(label: string, unit: string, initial: Cell, values: Cell[], total: Cell) {
    rows.push([plan, label, unit, initial, ...values, total, source, note])
  }
  function sum(label: string, unit: string, read: (year: AnnualResult) => number) {
    const values = schedule.map(read)
    row(
      label,
      unit,
      null,
      values,
      values.reduce((a, b) => a + b, 0),
    )
  }
  function excess(type: CapacityViolation['type'], year: number) {
    return capacityViolations.find((v) => v.year === year && v.type === type)?.excessT ?? 0
  }

  sum(ore, 't', (r) => r.ore_t)
  sum(waste, 't', (r) => r.waste_t)
  row(
    'Hàm lượng Cu',
    '%',
    null,
    schedule.map((r) => r.cu_grade_pct),
    null,
  )
  sum('Tổng khai thác', 't', (r) => r.movedT)
  row(
    'Hệ số bóc',
    't/t',
    null,
    schedule.map((r) => r.strippingRatio),
    null,
  )
  sum(copper, 't Cu', (r) => r.containedCuT)
  sum('Đồng thu hồi', 't Cu', (r) => r.recoveredCuT)
  sum('Doanh thu', 'USD', (r) => r.revenueUsd)
  sum('Chi phí khai thác', 'USD', (r) => r.miningCostUsd)
  sum('Chi phí tuyển', 'USD', (r) => r.processingCostUsd)
  sum('Chi phí cố định', 'USD', (r) => r.fixedCostUsd)
  sum('Chi phí vận hành', 'USD', (r) => r.operatingCostUsd)
  const capex = project.assumptions.initial_capex_usd
  row(
    'Vốn đầu tư',
    'USD',
    capex,
    schedule.map(() => null),
    capex,
  )
  sum('Chi phí đóng mỏ', 'USD', (r) => r.closureCostUsd)
  row(
    cash,
    'USD',
    yearZero.cashFlowUsd,
    schedule.map((r) => r.cashFlowUsd),
    project.totalCashFlowUsd,
  )
  row(
    pv,
    'USD',
    yearZero.presentValueUsd,
    schedule.map((r) => r.presentValueUsd),
    project.npvUsd,
  )
  sum('Vượt công suất mỏ', 't', (r) => excess('mining', r.year))
  sum('Vượt công suất tuyển', 't', (r) => excess('plant', r.year))
  return rows
}

function deltaRows({ years, yearZero, totals, a, b }: Comparison): Cell[][] {
  const note = status(a.capacityViolations.length + b.capacityViolations.length > 0)
  function delta(label: string, unit: string, key: keyof typeof totals, initial: Cell = null) {
    return [
      'B − A',
      label,
      unit,
      initial,
      ...years.map((r) => r[key].delta),
      totals[key].delta,
      null,
      note,
    ]
  }
  return [
    delta(ore, 't', 'ore'),
    delta(waste, 't', 'waste'),
    delta(copper, 't Cu', 'copper'),
    delta(cash, 'USD', 'cash', yearZero.cash.delta),
    delta(pv, 'USD', 'pv', yearZero.pv.delta),
  ]
}

// Text comes only from the report schema. Never serialize clipboard or draft strings.
export function encodeCsv(rows: Cell[][], decimal: Decimal) {
  const separator = decimal === ',' ? ';' : ','
  function field(value: Cell) {
    if (value === null) return ''
    if (typeof value === 'number') return String(value).replace('.', decimal)
    return value.includes(separator) || /["\r\n]/.test(value)
      ? '"' + value.replaceAll('"', '""') + '"'
      : value
  }
  return '\uFEFF' + rows.map((row) => row.map(field).join(separator)).join('\r\n') + '\r\n'
}

export function projectCsv({ a, comparison, imported }: Report, decimal: Decimal) {
  const years = [a.yearZero, ...a.schedule]
  const rows: Cell[][] = [
    [
      'Phương án',
      'Chỉ tiêu',
      'Đơn vị',
      ...years.map((r) => 'Năm ' + r.year),
      'Tổng / Giá trị',
      'Nguồn lịch',
      'Công suất toàn dự án',
    ],
  ]
  for (const { fields } of assumptionGroups) {
    for (const [key, label, unit] of fields) {
      rows.push([
        'Giả định chung',
        label,
        unit,
        ...years.map(() => null),
        a.assumptions[key],
        null,
        null,
      ])
    }
  }
  rows.push(...planRows('A', a, imported.A))
  if (comparison) rows.push(...planRows('B', comparison.b, imported.B), ...deltaRows(comparison))
  return encodeCsv(rows, decimal)
}
