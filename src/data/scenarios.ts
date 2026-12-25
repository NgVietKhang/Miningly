import { compareProjects } from '../domain/production'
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
}

export function startPlanning(project: MineProject): Scenarios {
  return { a: createDraft(project), active: 'A' }
}

function trial(before: Schedule, { fromYear, toYear }: Route) {
  return { before, schedule: before, fromYear, toYear, text: '0', tonnes: 0 }
}

export function copyA({ a }: Scenarios): Scenarios {
  const schedule = structuredClone(a.inputs.schedule)
  return { a, active: 'B', b: { ...trial(schedule, { fromYear: 4, toYear: 1 }), edits: {} } }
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

export function compareSchedules(a: MineProject, b: Alternative) {
  const base = oreTotals(a.schedule)
  const total = oreTotals(b.schedule)
  const copper = total.containedCuT - base.containedCuT
  return {
    ...compareProjects(a, b.schedule),
    total,
    deltaOreT: total.oreT - base.oreT,
    deltaCuT: Math.abs(copper) <= 10 * Number.EPSILON * base.containedCuT ? 0 : copper,
  }
}

export type Comparison = ReturnType<typeof compareSchedules>
