import {
  checkSchedule,
  checkStudy2,
  studyYears,
  valueWithoutAccess,
  type Assignment,
  type PackageId,
  type ScheduleCheck,
  type Study2,
} from './study2'

type Accepted = Extract<ScheduleCheck, { status: 'accepted' }> & { schedule: Assignment[] }
type Rejected = Extract<ScheduleCheck, { status: 'rejected' }> & { schedule: Assignment[] }

function byId(a: { id: PackageId }, b: { id: PackageId }) {
  return a.id < b.id ? -1 : a.id > b.id ? 1 : 0
}

function leastWasteFirst(input: Study2) {
  const mined = new Set<PackageId>()
  const schedule: Assignment[] = []
  const decisions = studyYears.map((year) => {
    // Freeze access before making any moves this year.
    const available = input.packages.filter(
      (item) => !mined.has(item.id) && (!item.predecessor || mined.has(item.predecessor)),
    )
    let mineLeft = input.mining_capacity_t_per_year
    let plantLeft = input.plant_capacity_t_per_year
    const ore = available
      .filter((item) => item.material === 'ore')
      .sort((a, b) => b.cu_grade_pct - a.cu_grade_pct || byId(a, b))
    const reasons: string[] = []
    for (const item of ore) {
      if (item.tonnes > mineLeft || item.tonnes > plantLeft) continue
      schedule.push({ id: item.id, year })
      mined.add(item.id)
      mineLeft -= item.tonnes
      plantLeft -= item.tonnes
      const access = item.predecessor
        ? `exposed by ${item.predecessor} in an earlier year`
        : 'already exposed'
      reasons.push(
        `${item.id} is ${access} and has the highest grade that fits (${item.cu_grade_pct}% Cu).`,
      )
    }
    if (!reasons.length) reasons.push('No accessible ore fits both limits.')

    const waste = available
      .filter((item) => item.material === 'waste' && item.tonnes <= mineLeft)
      .sort((a, b) => a.tonnes - b.tonnes || byId(a, b))[0]
    if (waste) {
      schedule.push({ id: waste.id, year })
      mined.add(waste.id)
      reasons.push(
        `${waste.id} is the smallest waste package that fits (${waste.tonnes.toLocaleString('en-US')} t).`,
      )
    } else {
      reasons.push('No remaining waste package fits.')
    }
    return { year, reasons }
  })

  const check = checkSchedule(input, schedule)
  if (check.status === 'accepted') return { ...check, schedule, decisions }
  const missing = input.packages.filter((item) => !mined.has(item.id)).map((item) => item.id)
  return { status: 'incomplete' as const, schedule, decisions, missing, check }
}

export function compareStudy2(input: Study2) {
  // The checker requires exactly the five named packages and both stripping arcs.
  const screen = checkStudy2(input)
  if (screen.status === 'invalid-input') return screen

  const ordered = { ...input, packages: [...input.packages].sort(byId) }
  const policy = leastWasteFirst(ordered)
  const feasible: Accepted[] = []
  const rejected: Rejected[] = []
  if (screen.status === 'infeasible') {
    // An oversized package rules out every schedule before enumeration.
    return {
      ...screen,
      issues: screen.issues.sort(byId),
      policy,
      checked: 0,
      feasible,
      rejected,
      best: [],
      gapUsd: null,
    }
  }

  const base = studyYears.length
  const count = base ** ordered.packages.length
  for (let code = 0; code < count; code++) {
    // Each base-three digit selects a year for one package, including leading zeros.
    let digits = code
    const schedule = ordered.packages.map(({ id }) => {
      const year = studyYears[digits % base]
      digits = Math.floor(digits / base)
      return { id, year }
    })
    const check = checkSchedule(ordered, schedule)
    if (check.status === 'accepted') feasible.push({ schedule, ...check })
    else if (check.status === 'rejected') rejected.push({ schedule, ...check })
    else throw new Error('Study 2 input changed during enumeration.')
  }

  feasible.sort((a, b) => b.pvOperatingContributionUsd - a.pvOperatingContributionUsd)
  const maximum = feasible[0]?.pvOperatingContributionUsd
  const best = feasible.filter((row) => row.pvOperatingContributionUsd === maximum)
  const gapUsd =
    best.length && policy.status === 'accepted' ? maximum - policy.pvOperatingContributionUsd : null
  return {
    status: best.length ? ('solved' as const) : ('infeasible' as const),
    policy,
    checked: count,
    feasible,
    rejected,
    best,
    gapUsd,
  }
}

// Reuse the full search space, including every rejection. Only this pass relaxes access.
export function compareAccess(input: Study2) {
  const full = compareStudy2(input)
  if (full.status === 'invalid-input') return full

  const ordered = { ...input, packages: [...input.packages].sort(byId) }
  const assignments = [...full.feasible, ...full.rejected]
  const candidates = assignments.flatMap(({ schedule }) => {
    const value = valueWithoutAccess(ordered, schedule)
    return value ? [{ schedule, ...value }] : []
  })
  const maximum = Math.max(...candidates.map((row) => row.pvOperatingContributionUsd))
  const leaders = candidates
    .filter((row) => row.pvOperatingContributionUsd === maximum)
    .map((row) => {
      const check = checkSchedule(ordered, row.schedule)
      const violations =
        check.status === 'rejected'
          ? check.issues.filter((issue) => issue.code === 'precedence')
          : []
      return { ...row, violations }
    })
  const gapUsd = full.best.length ? maximum - full.best[0].pvOperatingContributionUsd : null
  return {
    ...full,
    bound: { checked: assignments.length, withinLimits: candidates.length, leaders, gapUsd },
  }
}
