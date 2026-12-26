// Study 2 uses its own three-year horizon. An assignment moves the whole package
// and sends all its ore to the plant that year. There is no stockpile.
export const studyYears = [1, 2, 3] as const
const packageIds = ['L', 'WH', 'WM', 'H', 'M'] as const
export type PackageId = (typeof packageIds)[number]

export type MaterialPackage = {
  id: PackageId
  tonnes: number
  predecessor: PackageId | null
} & ({ material: 'ore'; cu_grade_pct: number } | { material: 'waste'; cu_grade_pct: null })

export interface Study2 {
  packages: readonly MaterialPackage[]
  mining_capacity_t_per_year: number
  plant_capacity_t_per_year: number
  cu_recovery_pct: number
  cu_price_usd_per_t: number
  mining_cost_usd_per_t_moved: number
  processing_cost_usd_per_t_ore: number
  discount_rate_pct: number
}

export interface Assignment {
  id: PackageId
  year: number
}

type InputIssue =
  | { code: 'invalid-field'; field: string; id?: PackageId }
  | { code: 'duplicate-id' | 'missing-id' | 'unknown-id'; id: string }
  | { code: 'missing-predecessor'; id: PackageId; predecessor: string }
  | { code: 'cycle'; ids: PackageId[] }

type ScheduleIssue =
  | { code: 'unknown-id' | 'invalid-year' | 'partial-package'; id: string; year: number }
  | { code: 'missing-package'; id: PackageId }
  | { code: 'repeated-package'; id: PackageId; years: number[] }
  | {
      code: 'precedence'
      id: PackageId
      year: number
      predecessor: PackageId
      predecessorYear: number
    }
  | { code: 'mine-capacity' | 'plant-capacity'; ids: PackageId[]; year: number; excessT: number }

interface AnnualContribution {
  year: number
  movedT: number
  processedT: number
  contributionUsd: number
  pvUsd: number
}

interface OversizedPackage {
  id: PackageId
  limit: 'mine' | 'plant'
  excessT: number
}

type InputFailure =
  | { status: 'invalid-input'; issues: InputIssue[] }
  | { status: 'infeasible'; issues: OversizedPackage[] }

export interface ScheduleValue {
  annual: AnnualContribution[]
  pvOperatingContributionUsd: number
}

export type ScheduleCheck =
  | InputFailure
  | { status: 'rejected'; issues: ScheduleIssue[] }
  | ({ status: 'accepted' } & ScheduleValue)

const ranges = {
  mining_capacity_t_per_year: 'capacity',
  plant_capacity_t_per_year: 'capacity',
  cu_recovery_pct: 'percent',
  cu_price_usd_per_t: 'nonnegative',
  mining_cost_usd_per_t_moved: 'nonnegative',
  processing_cost_usd_per_t_ore: 'nonnegative',
  discount_rate_pct: 'nonnegative',
} as const satisfies Record<Exclude<keyof Study2, 'packages'>, string>

function validateInput(input: Study2): InputIssue[] {
  const issues: InputIssue[] = []
  if (!Array.isArray(input?.packages)) return [{ code: 'invalid-field', field: 'packages' }]
  // Field names carry units. Never coerce strings or infer a fraction from a percentage.
  for (const field of Object.keys(input)) {
    if (field !== 'packages' && !Object.hasOwn(ranges, field))
      issues.push({ code: 'invalid-field', field })
  }
  for (const field of Object.keys(ranges) as (keyof typeof ranges)[]) {
    const value = input[field]
    if (
      !Number.isFinite(value) ||
      value < 0 ||
      value > Number.MAX_SAFE_INTEGER ||
      (ranges[field] === 'capacity' && value === 0) ||
      (ranges[field] === 'percent' && value > 100)
    )
      issues.push({ code: 'invalid-field', field })
  }

  const byId = new Map<PackageId, MaterialPackage>()
  for (const item of input.packages) {
    if (!packageIds.includes(item?.id)) {
      issues.push({ code: 'unknown-id', id: item?.id })
      continue
    }
    const { id, tonnes, material, cu_grade_pct: grade } = item
    for (const field of Object.keys(item)) {
      if (!['id', 'tonnes', 'material', 'cu_grade_pct', 'predecessor'].includes(field))
        issues.push({ code: 'invalid-field', field, id })
    }
    if (byId.has(id)) issues.push({ code: 'duplicate-id', id })
    byId.set(id, item)
    if (!Number.isSafeInteger(tonnes) || tonnes <= 0)
      issues.push({ code: 'invalid-field', field: 'tonnes', id })
    const waste = id === 'WH' || id === 'WM'
    if (material !== (waste ? 'waste' : 'ore'))
      issues.push({ code: 'invalid-field', field: 'material', id })
    if (
      waste ? grade !== null : grade === null || !Number.isFinite(grade) || grade < 0 || grade > 100
    )
      issues.push({ code: 'invalid-field', field: 'cu_grade_pct', id })
  }
  for (const id of packageIds) {
    if (!byId.has(id)) issues.push({ code: 'missing-id', id })
  }

  return [...issues, ...validatePredecessors(byId)]
}

function validatePredecessors(byId: ReadonlyMap<PackageId, MaterialPackage>): InputIssue[] {
  const issues: InputIssue[] = []
  // Each package has at most one predecessor. Stop a walk at the first repeated ID.
  const checked = new Set<PackageId>()
  for (const item of byId.values()) {
    const { id, predecessor } = item
    if (predecessor !== null && !byId.has(predecessor))
      issues.push({ code: 'missing-predecessor', id, predecessor })
    const path: PackageId[] = []
    let current: MaterialPackage | undefined = item
    while (current && !checked.has(current.id)) {
      checked.add(current.id)
      path.push(current.id)
      current = current.predecessor === null ? undefined : byId.get(current.predecessor)
    }
    if (current && path.includes(current.id))
      issues.push({ code: 'cycle', ids: path.slice(path.indexOf(current.id)) })
  }
  if (issues.length) return issues

  // This case requires both stripping arcs, even if an input accidentally drops one.
  for (const item of byId.values()) {
    const { id } = item
    const required = id === 'H' ? 'WH' : id === 'M' ? 'WM' : null
    if (item.predecessor !== required)
      issues.push({ code: 'invalid-field', field: 'predecessor', id })
  }
  return issues
}

function operatingContribution(item: MaterialPackage, input: Study2) {
  const mining = item.tonnes * input.mining_cost_usd_per_t_moved
  if (item.material === 'waste') return -mining
  const containedCuT = (item.tonnes * item.cu_grade_pct) / 100
  const recoveredCuT = (containedCuT * input.cu_recovery_pct) / 100
  return (
    recoveredCuT * input.cu_price_usd_per_t -
    mining -
    item.tonnes * input.processing_cost_usd_per_t_ore
  )
}

// Passing this screen does not imply that a feasible schedule exists.
export function checkStudy2(input: Study2): InputFailure | { status: 'ready' } {
  const errors = validateInput(input)
  if (errors.length) return { status: 'invalid-input', issues: errors }

  // An indivisible package larger than any year's limit proves infeasibility.
  // Rejecting a particular schedule below makes no such claim.
  const impossible: OversizedPackage[] = []
  for (const { id, tonnes, material } of input.packages) {
    if (tonnes > input.mining_capacity_t_per_year)
      impossible.push({ id, limit: 'mine', excessT: tonnes - input.mining_capacity_t_per_year })
    if (material === 'ore' && tonnes > input.plant_capacity_t_per_year)
      impossible.push({ id, limit: 'plant', excessT: tonnes - input.plant_capacity_t_per_year })
  }
  return impossible.length ? { status: 'infeasible', issues: impossible } : { status: 'ready' }
}

export function checkSchedule(input: Study2, schedule: readonly Assignment[]): ScheduleCheck {
  return evaluate(input, schedule, 'full')
}

// Keep a comparison value distinct from an accepted schedule.
export function valueWithoutAccess(input: Study2, schedule: readonly Assignment[]) {
  const result = evaluate(input, schedule, 'without-access')
  if (result.status !== 'accepted') return null
  return {
    status: 'comparison-only' as const,
    annual: result.annual,
    pvOperatingContributionUsd: result.pvOperatingContributionUsd,
  }
}

function evaluate(
  input: Study2,
  schedule: readonly Assignment[],
  constraints: 'full' | 'without-access',
): ScheduleCheck {
  const check = checkStudy2(input)
  if (check.status !== 'ready') return check

  const issues: ScheduleIssue[] = []
  const assigned = new Map<PackageId, number>()
  for (const row of schedule) {
    const { id, year } = row
    if (!packageIds.includes(id)) issues.push({ code: 'unknown-id', id, year })
    if (!Number.isInteger(year) || year < 1 || year > studyYears.length)
      issues.push({ code: 'invalid-year', id, year })
    if (Object.keys(row).some((key) => key !== 'id' && key !== 'year'))
      issues.push({ code: 'partial-package', id, year })
  }
  for (const { id } of input.packages) {
    const years = schedule.filter((row) => row.id === id).map((row) => row.year)
    if (!years.length) issues.push({ code: 'missing-package', id })
    else if (years.length > 1) issues.push({ code: 'repeated-package', id, years })
    else assigned.set(id, years[0])
  }
  if (issues.length) return { status: 'rejected', issues }

  for (const { id, predecessor } of input.packages) {
    if (constraints === 'without-access' || !predecessor) continue
    const year = assigned.get(id)!
    const predecessorYear = assigned.get(predecessor)!
    if (predecessorYear >= year)
      issues.push({ code: 'precedence', id, year, predecessor, predecessorYear })
  }

  const annual = studyYears.map((year) => {
    const moved = input.packages.filter(({ id }) => assigned.get(id) === year)
    const ore = moved.filter((item) => item.material === 'ore')
    const movedT = moved.reduce((sum, item) => sum + item.tonnes, 0)
    const processedT = ore.reduce((sum, item) => sum + item.tonnes, 0)
    if (movedT > input.mining_capacity_t_per_year)
      issues.push({
        code: 'mine-capacity',
        ids: moved.map((item) => item.id),
        year,
        excessT: movedT - input.mining_capacity_t_per_year,
      })
    if (processedT > input.plant_capacity_t_per_year)
      issues.push({
        code: 'plant-capacity',
        ids: ore.map((item) => item.id),
        year,
        excessT: processedT - input.plant_capacity_t_per_year,
      })
    return { year, moved, movedT, processedT }
  })
  if (issues.length) return { status: 'rejected', issues }

  const valued = annual.map(({ moved, ...row }) => {
    const contributionUsd = moved.reduce((sum, item) => sum + operatingContribution(item, input), 0)
    const pvUsd = contributionUsd / (1 + input.discount_rate_pct / 100) ** row.year
    return { ...row, contributionUsd, pvUsd }
  })
  return {
    status: 'accepted',
    annual: valued,
    pvOperatingContributionUsd: valued.reduce((sum, row) => sum + row.pvUsd, 0),
  }
}
