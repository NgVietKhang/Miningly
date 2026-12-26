import { OPERATING_YEARS, type AnnualPlan } from '../domain/project'
import { transferOre } from '../domain/transfer'
import { parseAssumptions } from './parse'
import { sampleProject } from './sample'
import { startPlanning, type Scenarios } from './scenarios'

export const projectKey = 'miningly.project'
const version = 1

// B is reconstructed from the pre-transfer schedule, never from rounded results.
export function serialize({ a, b, active, imported }: Scenarios) {
  return JSON.stringify({
    version,
    active,
    imported,
    a: a.inputs.schedule,
    assumptions: a.inputs.assumptions,
    b: b && { before: b.before, fromYear: b.fromYear, toYear: b.toYear, tonnes: b.tonnes },
  })
}

const original = serialize(startPlanning(sampleProject))
export function isOriginal(state: Scenarios) {
  return !state.b && serialize(state) === original
}

function requireValid(condition: unknown): asserts condition {
  if (!condition) throw new Error('The saved project is corrupt.')
}

function readSchedule(input: unknown): AnnualPlan[] {
  requireValid(Array.isArray(input) && input.length === OPERATING_YEARS)
  return input.map((row, i) => {
    const { year, ore_t, waste_t, cu_grade_pct } = row
    requireValid(
      year === i + 1 &&
        Number.isSafeInteger(ore_t) &&
        ore_t >= 0 &&
        Number.isSafeInteger(waste_t) &&
        waste_t >= 0 &&
        Number.isFinite(cu_grade_pct) &&
        cu_grade_pct >= 0 &&
        cu_grade_pct <= 100,
    )
    return { year, ore_t, waste_t, cu_grade_pct }
  })
}

class UnsupportedVersion extends Error {}

export function deserialize(text: string): Scenarios {
  const data = JSON.parse(text)
  requireValid(data && typeof data.version === 'number')
  if (data.version !== version) throw new UnsupportedVersion('Unsupported version.')
  const { a, b, active, imported } = data
  requireValid(active === 'A' || (active === 'B' && b))
  requireValid(typeof imported?.A === 'boolean' && typeof imported.B === 'boolean')
  const assumptions = parseAssumptions(data.assumptions)
  requireValid(Object.values(assumptions).every((v) => v <= Number.MAX_SAFE_INTEGER))
  const state = startPlanning(sampleProject)
  state.a.inputs = { ...sampleProject, schedule: readSchedule(a), assumptions }
  state.imported = { A: imported.A, B: imported.B }
  state.active = active
  if (b !== undefined) {
    const { fromYear, toYear, tonnes } = b
    const before = readSchedule(b.before)
    const result = transferOre(before, { fromYear, toYear, tonnes })
    requireValid(result.ok)
    state.b = {
      before,
      fromYear,
      toYear,
      tonnes,
      schedule: result.schedule,
      text: String(tonnes),
      edits: {},
    }
  } else requireValid(!imported.B)
  return state
}

export function loadProject() {
  const current = startPlanning(sampleProject)
  let text
  try {
    text = localStorage.getItem(projectKey)
  } catch {
    return { current, warning: 'Cannot read browser storage.' }
  }
  if (text === null) return { current }
  try {
    return { current: deserialize(text), saved: true }
  } catch (error) {
    const warning =
      error instanceof UnsupportedVersion
        ? 'Unsupported saved project version.'
        : 'The saved project is corrupt.'
    return { current, warning }
  }
}

export function saveProject(payload: string | null) {
  try {
    if (payload === null) localStorage.removeItem(projectKey)
    else localStorage.setItem(projectKey, payload)
  } catch (error) {
    return error instanceof DOMException && error.name === 'QuotaExceededError'
      ? 'Browser storage is full.'
      : 'The browser blocked saving.'
  }
}
