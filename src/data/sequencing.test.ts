import { expect, it } from 'vitest'
import inputs from '../../examples/miningly-study-2.json'
import { study2 } from './study2'
import { labSelection, sequencingLab } from './sequencing'

it('publishes the same inputs for independent verification and the lab', () => {
  expect(inputs).toEqual(study2)
})

it('distinguishes access before stripping from the work done during all six plan-years', () => {
  const { plans, gap, feasible, checked } = sequencingLab()
  expect([checked, feasible, gap.toFixed(2)]).toEqual([243, 2, '462058.60'])
  expect(plans.map((plan) => plan.pv.toFixed(2))).toEqual(['21672577.01', '22134635.61'])
  expect(
    plans.flatMap((plan) =>
      plan.years.map((row) => [
        row.mined,
        row.mineLeft,
        row.plantLeft,
        row.highGrade.start,
        row.highGrade.minedYear,
        row.packages.filter((p) => p.start === 'Covered').map((p) => p.id),
        row.packages.filter((p) => p.start === 'Previously mined').map((p) => p.id),
      ]),
    ),
  ).toEqual([
    ['L + WM', 100000, 0, 'Covered', 3, ['H', 'M'], []],
    ['M + WH', 0, 0, 'Covered', 3, ['H'], ['L', 'WM']],
    ['H', 300000, 0, 'Available', 3, [], ['L', 'WH', 'WM', 'M']],
    ['L + WH', 0, 0, 'Covered', 2, ['H', 'M'], []],
    ['H + WM', 100000, 0, 'Available', 2, ['M'], ['L', 'WH']],
    ['M', 300000, 0, 'Previously mined', 2, [], ['L', 'WH', 'WM', 'H']],
  ])
  for (const plan of plans)
    for (const row of plan.years) {
      const moved = row.packages.filter((p) => p.active)
      expect(moved.every((p) => p.start === 'Available')).toBe(true)
      expect(moved.reduce((sum, p) => sum + p.tonnes, 0)).toBe(row.movedT)
      expect(row.processedT).toBe(300000)
    }
})

it('resolves only lab selections, defaulting invalid or repeated fields independently', () => {
  const read = (s: string) => labSelection(new URLSearchParams(s))
  expect(read('year=2&first=WH&package=WM')).toEqual({ year: 2, first: 'WH', selected: 'WM' })
  expect(read('year=5&first=WH&package=Z')).toEqual({ year: 1, first: 'WH', selected: 'H' })
  expect(read('year=2&year=3&first=WH&first=WM&package=M&package=L')).toEqual(read(''))
})

it('keeps the comparison out of the selectable strategies and locates both covers', () => {
  const { plans, bound, undiscounted } = sequencingLab()
  expect(plans.map((p) => p.first)).toEqual(['WM', 'WH'])
  expect(bound.years.map((y) => y.mined)).toEqual(['H', 'M + WM', 'L + WH'])
  expect(undiscounted).toBe(27120000)
  expect(bound.violations).toHaveLength(2)
  for (const { id, year, predecessor, predecessorYear } of bound.violations) {
    const { packages } = bound.years[year - 1]
    expect(packages.find((p) => p.id === id)).toMatchObject({
      active: true,
      start: 'Covered',
      predecessor,
    })
    expect(packages.find((p) => p.id === predecessor)).toMatchObject({
      start: 'Available',
      minedYear: predecessorYear,
    })
  }
})
