import { compareProjects, type CalculatedProject } from '../domain/production'
import type { MineProject } from '../domain/project'
import { oreTotals, transferOre } from '../domain/transfer'
import {
  createDraft,
  editDraft,
  fieldId,
  fieldValue,
  parseField,
  type Draft,
  type Target,
} from './draft'

type Schedule = MineProject['schedule']
interface Route {
  fromYear: number
  toYear: number
}

export interface Alternative extends Route {
  before: Schedule
  schedule: Schedule
  edits: Draft['edits']
  text: string
  tonnes: number
  error?: string
}

export interface Scenarios {
  a: Draft
  b?: Alternative
  active: 'A' | 'B'
  imported: { A: boolean; B: boolean }
}

export function startPlanning(project: MineProject): Scenarios {
  return { a: createDraft(project), active: 'A', imported: { A: false, B: false } }
}

function trial(before: Schedule, { fromYear, toYear }: Route) {
  return { before, schedule: before, fromYear, toYear, text: '0', tonnes: 0 }
}

export function copyA({ a, imported }: Scenarios): Scenarios & { b: Alternative } {
  const schedule = structuredClone(a.inputs.schedule)
  return {
    a,
    imported: { A: imported.A, B: imported.A },
    active: 'B',
    b: { ...trial(schedule, { fromYear: 4, toYear: 1 }), edits: {} },
  }
}

export function replaceSchedule(state: Scenarios, schedule: Schedule): Scenarios {
  const { a, b, active } = state
  const imported = { ...state.imported, [active]: true }
  if (active === 'B' && b) return { ...state, imported, b: { ...trial(schedule, b), edits: {} } }

  const edits = Object.fromEntries(
    Object.entries(a.edits).filter(([, edit]) => edit.year === undefined),
  )
  return { ...state, imported, a: { ...a, edits, inputs: { ...a.inputs, schedule } } }
}

// Only A holds the shared assumptions, including any unfinished input.
export function currentDraft({ a, b, active }: Scenarios): Draft {
  if (!b || active === 'A') return a
  const shared = Object.entries(a.edits).filter(([, edit]) => edit.year === undefined)
  return {
    base: { ...a.base, schedule: a.inputs.schedule },
    inputs: { ...a.inputs, schedule: b.schedule },
    edits: { ...Object.fromEntries(shared), ...b.edits },
  }
}

export function editScenario(state: Scenarios, target: Target, text: string): Scenarios {
  const { a, b, active } = state
  if (!b || active === 'A' || target.year === undefined)
    return { ...state, a: editDraft(a, target, text) }

  const draft = currentDraft(state)
  const { inputs, edits } = editDraft(draft, target, text)
  const id = fieldId(target)
  // A manual change incorporates the last transfer in the new starting schedule.
  // Incomplete or unchanged input must not end a trial.
  const changed = fieldValue(inputs, target) !== fieldValue(draft.inputs, target)
  return {
    ...state,
    b: { ...(changed ? trial(inputs.schedule, b) : b), edits: { ...b.edits, [id]: edits[id] } },
  }
}

export function changeRoute(b: Alternative, route: Route): Alternative {
  return { ...trial(b.before, route), edits: {} }
}

export function moveOre(b: Alternative, text: string): Alternative {
  const tonnes = parseField('ore_t', text)
  if (typeof tonnes === 'string') return { ...b, text, error: tonnes }
  const result = transferOre(b.before, { fromYear: b.fromYear, toYear: b.toYear, tonnes })
  if (!result.ok) return { ...b, text, error: result.message }
  return { ...b, text, tonnes, schedule: result.schedule, edits: {}, error: undefined }
}

function difference(a: number, b: number, delta = b - a) {
  return { a, b, delta }
}

type Flow = CalculatedProject['yearZero']

function compareFlows(a: Flow, b: Flow) {
  return {
    year: a.year,
    cash: difference(a.cashFlowUsd, b.cashFlowUsd),
    pv: difference(a.presentValueUsd, b.presentValueUsd),
  }
}

export function compareSchedules(inputs: MineProject, alternative: Alternative) {
  const projects = compareProjects(inputs, alternative.schedule)
  const { a, b, deltaNpvUsd } = projects
  const base = oreTotals(a.schedule)
  const total = oreTotals(b.schedule)
  const copper = total.containedCuT - base.containedCuT
  const deltaCuT = Math.abs(copper) <= 10 * Number.EPSILON * base.containedCuT ? 0 : copper
  const waste = (project: CalculatedProject) =>
    project.schedule.reduce((sum, row) => sum + row.waste_t, 0)
  const years = a.schedule.map((row) => {
    const other = b.schedule.find(({ year }) => year === row.year)!
    return {
      ...compareFlows(row, other),
      ore: difference(row.ore_t, other.ore_t),
      waste: difference(row.waste_t, other.waste_t),
      copper: difference(row.containedCuT, other.containedCuT),
    }
  })
  const totals = {
    ore: difference(base.oreT, total.oreT),
    waste: difference(waste(a), waste(b)),
    copper: difference(base.containedCuT, total.containedCuT, deltaCuT),
    cash: difference(a.totalCashFlowUsd, b.totalCashFlowUsd),
    pv: difference(a.npvUsd, b.npvUsd, deltaNpvUsd),
  }
  return {
    ...projects,
    yearZero: compareFlows(a.yearZero, b.yearZero),
    years,
    totals,
    total,
    deltaOreT: totals.ore.delta,
    deltaCuT,
  }
}

export type Comparison = ReturnType<typeof compareSchedules>
