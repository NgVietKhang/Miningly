import { study2 } from './study2'
import { studyYears, type Assignment, type PackageId, type ScheduleValue } from '../domain/study2'
import { compareAccess } from '../domain/study2Search'

type Schedule = ScheduleValue & { schedule: Assignment[] }

function describe(plan: Schedule) {
  const mined = (id: PackageId) => plan.schedule.find((row) => row.id === id)!.year
  const years = plan.annual.map((annual) => {
    const { year } = annual
    const packages = study2.packages.map((item) => {
      const minedYear = mined(item.id)
      const strippedYear = item.predecessor && mined(item.predecessor)
      // Stripping during this year cannot change access at the start of it.
      const start =
        minedYear < year
          ? 'Previously mined'
          : strippedYear !== null && strippedYear >= year
            ? 'Covered'
            : 'Available'
      return { ...item, minedYear, strippedYear, start, active: minedYear === year }
    })
    const ids = (material: 'ore' | 'waste') =>
      packages.filter((p) => p.active && p.material === material).map((p) => p.id)
    return {
      ...annual,
      mineLeft: study2.mining_capacity_t_per_year - annual.movedT,
      plantLeft: study2.plant_capacity_t_per_year - annual.processedT,
      packages,
      mined: [...ids('ore'), ...ids('waste')].join(' + '),
      highGrade: packages.find((p) => p.id === 'H')!,
    }
  })
  return { years, pv: plan.pvOperatingContributionUsd }
}

export type LabYear = ReturnType<typeof describe>['years'][number]
export type LabPackage = LabYear['packages'][number]

export function sequencingLab() {
  const result = compareAccess(study2)
  if (
    result.status !== 'solved' ||
    result.policy.status !== 'accepted' ||
    !result.best.length ||
    result.gapUsd === null ||
    result.bound.gapUsd === null ||
    result.bound.leaders.length !== 1
  ) {
    throw new Error('Expected two complete schedules for the synthetic sequencing lab.')
  }
  const [upper] = result.bound.leaders
  const bound = {
    ...describe(upper),
    gap: result.bound.gapUsd,
    withinLimits: result.bound.withinLimits,
    violations: upper.violations,
  }
  return {
    bound,
    undiscounted: upper.annual.reduce((sum, y) => sum + y.contributionUsd, 0),
    plans: [
      { first: 'WM', name: 'Least waste first', ...describe(result.policy) },
      { first: 'WH', name: 'Best with access constraints', ...describe(result.best[0]) },
    ],
    gap: result.gapUsd,
    feasible: result.feasible.length,
    checked: result.checked,
  }
}

export function labSelection(params: URLSearchParams) {
  const read = (key: string) => (params.getAll(key).length === 1 ? params.get(key) : null)
  const year = studyYears.find((y) => String(y) === read('year')) ?? 1
  const first = read('first') === 'WH' ? 'WH' : 'WM'
  const selected = study2.packages.find((p) => p.id === read('package'))?.id ?? 'H'
  return { year, first, selected }
}
