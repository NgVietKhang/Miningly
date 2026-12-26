import type { AnnualPlan, EconomicAssumptions, MineProject } from '../domain/project'

export type PlanField = Exclude<keyof AnnualPlan, 'year'>
export type Target =
  { year: number; field: PlanField } | { year?: never; field: keyof EconomicAssumptions }

interface Edit {
  text: string
  year?: number
  changed: boolean
  error?: string
}

export interface Draft {
  base: MineProject
  inputs: MineProject
  edits: Record<string, Edit>
}

export function createDraft(base: MineProject): Draft {
  return { base, inputs: structuredClone(base), edits: {} }
}

export function fieldId({ year, field }: Target) {
  return year === undefined ? field : `${year}.${field}`
}

export function fieldValue(project: MineProject, { year, field }: Target) {
  return year === undefined
    ? project.assumptions[field]
    : project.schedule.find((plan) => plan.year === year)![field]
}

export function isTonnes(field: Target['field']) {
  return field === 'ore_t' || field === 'waste_t'
}

export function parseField(field: Target['field'], text: string): number | string {
  const raw = text.trim()
  if (!raw) return 'Enter a number.'
  if (raw.startsWith('-')) return 'Enter a nonnegative number.'
  if (isTonnes(field) && !/^\d+$/.test(raw)) return 'Enter whole tonnes using digits only.'
  if (!/^\d+([.,]\d+)?$/.test(raw)) return 'Enter a number such as 0.65 or 0,65.'

  const value = Number(raw.replace(',', '.'))
  if (value > Number.MAX_SAFE_INTEGER)
    return 'This number is too large for an accurate calculation.'
  if ((field === 'cu_grade_pct' || field === 'cu_recovery_pct') && value > 100)
    return 'Enter a value from 0 to 100%.'
  if (
    (field === 'mining_capacity_t_per_year' || field === 'plant_capacity_t_per_year') &&
    value === 0
  )
    return 'Capacity must be greater than 0.'
  return value
}

// Preserve the literal input (including incomplete decimals) independently of the
// last valid numeric value for each field. Only inputs go into calculateProject.
export function editDraft(draft: Draft, target: Target, text: string): Draft {
  const { base, edits } = draft
  let { inputs } = draft
  const { year, field } = target
  const value = parseField(field, text)
  if (typeof value === 'number') {
    if (year === undefined) {
      inputs = { ...inputs, assumptions: { ...inputs.assumptions, [field]: value } }
    } else {
      const schedule = inputs.schedule.map((plan) =>
        plan.year === year ? { ...plan, [field]: value } : plan,
      )
      inputs = { ...inputs, schedule }
    }
  }

  const edit: Edit = {
    text,
    year,
    changed: fieldValue(inputs, target) !== fieldValue(base, target),
    error: typeof value === 'string' ? value : undefined,
  }
  return { base, inputs, edits: { ...edits, [fieldId(target)]: edit } }
}
