import { expect, it } from 'vitest'
import { readTrial, planSearch, timingSample, trials } from './timing'
import { compareSchedules } from './scenarios'

it('distinguishes personal plans from the default sample', () => {
  expect(readTrial(new URLSearchParams('?year=3'))).toBeUndefined()
  expect(readTrial(new URLSearchParams('?demo=timing&year=3'))).toBe(400000)
})

it.each([
  'demo=',
  'demo=other',
  'tonnes=0',
  'demo=timing&demo=timing',
  'demo=timing&tonnes=0&tonnes=700000',
  ...['', '400,000', '0400000', '4e5', '400000.0', '-1', '600001', '900000'].map(
    (value) => 'demo=timing&tonnes=' + value,
  ),
])('rejects ambiguous or invalid sample input %s', (search) => {
  expect(readTrial(new URLSearchParams(search))).toBeNull()
})

it.each(trials)('round-trips the %i t trial with a fresh, balanced B', (trial) => {
  expect(readTrial(new URLSearchParams(planSearch(5, trial)))).toBe(trial)
  const { a, b, active } = timingSample(trial)
  expect(active).toBe('B')
  expect(b).toMatchObject({ fromYear: 4, toYear: 1, tonnes: trial, before: a.inputs.schedule })
  const comparison = compareSchedules(a.inputs, b)
  expect(comparison.total).toEqual({ oreT: 8_000_000, containedCuT: 50_900 })
  expect(comparison.b.schedule.reduce((sum, row) => sum + row.recoveredCuT, 0)).toBeCloseTo(
    45_810,
    6,
  )
  expect(comparison.b.schedule[0].ore_t).toBe(1200000 + trial)
  expect(comparison.b.schedule[3].ore_t).toBe(2000000 - trial)
})
