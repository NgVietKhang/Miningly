import type { AnnualResult, CalculatedProject, CapacityViolation } from '../domain/production'
import type { EconomicAssumptions } from '../domain/project'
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
    if (edit.error) issues.add(edit.year ? `A · Year ${edit.year}` : 'Shared assumptions')
  }
  for (const edit of Object.values(b?.edits ?? {})) {
    if (edit.error) issues.add(`B · Year ${edit.year}`)
  }
  if (b?.error) issues.add('B · Tonnes to transfer')
  return [...issues]
}

export const sourceLabel = (imported: boolean) =>
  imported ? 'Imported schedule' : 'An Son Copper Mine · Synthetic data'

const assumptionLabels: Record<keyof EconomicAssumptions, [string, string]> = {
  mining_capacity_t_per_year: ['Mine capacity', 't/year'],
  plant_capacity_t_per_year: ['Plant capacity', 't/year'],
  cu_recovery_pct: ['Recovery', '%'],
  cu_price_usd_per_t: ['Copper price', 'USD/t Cu'],
  mining_cost_usd_per_t_moved: ['Mining cost', 'USD/t moved'],
  processing_cost_usd_per_t_ore: ['Processing cost', 'USD/t ore'],
  fixed_cost_usd_per_year: ['Fixed cost', 'USD/year'],
  initial_capex_usd: ['Initial capital expenditure (Year 0)', 'USD'],
  closure_cost_usd: ['Closure cost (end of Year 5)', 'USD'],
  discount_rate_pct: ['Real discount rate', '%/year'],
}

const ore = 'Ore mined'
const waste = 'Waste stripped'
const copper = 'Contained copper'
const cash = 'Pre-tax cash flow (CF)'
const pv = 'Present value (PV) · Total = pre-tax NPV'
const status = (over: boolean) =>
  over ? 'Capacity exceeded · For reference only' : 'Within annual capacity limits'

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
    'Copper grade',
    '% Cu',
    null,
    schedule.map((r) => r.cu_grade_pct),
    null,
  )
  sum('Total material moved', 't', (r) => r.movedT)
  row(
    'Stripping ratio',
    't/t',
    null,
    schedule.map((r) => r.strippingRatio),
    null,
  )
  sum(copper, 't Cu', (r) => r.containedCuT)
  sum('Recovered copper', 't Cu', (r) => r.recoveredCuT)
  sum('Revenue', 'USD', (r) => r.revenueUsd)
  sum('Mining cost', 'USD', (r) => r.miningCostUsd)
  sum('Processing cost', 'USD', (r) => r.processingCostUsd)
  sum('Fixed cost', 'USD', (r) => r.fixedCostUsd)
  sum('Operating cost', 'USD', (r) => r.operatingCostUsd)
  const capex = project.assumptions.initial_capex_usd
  row(
    'Initial capital expenditure',
    'USD',
    capex,
    schedule.map(() => null),
    capex,
  )
  sum('Closure cost', 'USD', (r) => r.closureCostUsd)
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
  sum('Mine capacity excess', 't', (r) => excess('mining', r.year))
  sum('Plant capacity excess', 't', (r) => excess('plant', r.year))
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
export function encodeCsv(rows: Cell[][], decimal: Decimal = '.') {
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

export function projectCsv({ a, comparison, imported }: Report, decimal: Decimal = '.') {
  const years = [a.yearZero, ...a.schedule]
  const rows: Cell[][] = [
    [
      'Scenario',
      'Metric',
      'Unit',
      ...years.map((r) => 'Year ' + r.year),
      'Total / Value',
      'Schedule source',
      'Capacity status',
    ],
  ]
  for (const { fields } of assumptionGroups) {
    for (const [key] of fields) {
      const [label, unit] = assumptionLabels[key]
      rows.push([
        'Shared assumptions',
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
