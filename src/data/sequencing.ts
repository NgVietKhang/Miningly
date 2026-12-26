import { study2 } from './study2'
import { studyYears, type Assignment, type PackageId, type ScheduleCheck } from '../domain/study2'
import { compareStudy2 } from '../domain/study2Search'

type Schedule = Extract<ScheduleCheck, { status: 'accepted' }> & { schedule: Assignment[] }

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
  // compareStudy2 checks the inputs and passes both schedules through checkSchedule.
  const result = compareStudy2(study2)
  if (
    result.status !== 'solved' ||
    result.policy.status !== 'accepted' ||
    !result.best.length ||
    result.gapUsd === null
  ) {
    throw new Error('Expected two complete schedules for the synthetic sequencing lab.')
  }
  return {
    plans: [
      { first: 'WM', name: 'Least waste first', ...describe(result.policy) },
      { first: 'WH', name: 'Best feasible schedule', ...describe(result.best[0]) },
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
