import { expect, it } from 'vitest'
import { bestTransfer } from '../domain/bestTransfer'
import { applyTransfer, type Move } from './applyTransfer'
import { record, undo } from './history'
import { sampleProject } from './sample'
import {
  compareSchedules,
  copyA,
  editScenario,
  moveOre,
  replaceSchedule,
  startPlanning,
  type Scenarios,
} from './scenarios'
import { deserialize, serialize } from './storage'

const fresh = () => startPlanning(sampleProject)
function choices(state: Scenarios) {
  const result = bestTransfer(state.a.inputs)
  if (!result.ok) throw new Error(result.reason)
  return result.ranked.filter((c): c is Move => c.kind === 'transfer')
}

it('builds B once from edited, imported A and reloads the full precision blend', () => {
  const imported = replaceSchedule(fresh(), sampleProject.schedule)
  const state = editScenario(imported, { year: 1, field: 'waste_t' }, '3499999')
  const before = structuredClone(state)
  const move = choices(state).find((c) => c.fromYear === 2 && c.toYear === 1)!
  expect(move.tonnes).toBe(300001)
  const applied = applyTransfer({ current: state }, state, move)
  const { a, b, active, imported: sources } = applied.current
  expect(state).toEqual(before)
  expect(a).toBe(state.a)
  expect(active).toBe('B')
  expect(sources).toEqual({ A: true, B: true })
  expect(b!.before).not.toBe(a.inputs.schedule)
  expect(b!.before).toEqual(a.inputs.schedule)
  expect(b!.schedule[0].cu_grade_pct).toBe(0.6600000266666488)
  const reloaded = deserialize(serialize(applied.current))
  expect(reloaded.b).toEqual(b)
  expect(compareSchedules(reloaded.a.inputs, reloaded.b!).b.npvUsd).toBe(move.npvUsd)
  expect(undo(applied)).toEqual({ current: before })
})

it('ignores stale searches after changes to A, economics or B even if the endpoint still fits', () => {
  const state = copyA(fresh())
  const [move] = choices(state)
  for (const current of [
    editScenario({ ...state, active: 'A' }, { year: 4, field: 'cu_grade_pct' }, '0.6'),
    editScenario(state, { field: 'discount_rate_pct' }, '5'),
    editScenario(state, { year: 1, field: 'ore_t' }, '1234567'),
    { ...state, b: moveOre(state.b, '400000') },
  ]) {
    const h = record({ current: state }, current, 'Another edit')
    expect(applyTransfer(h, state, move)).toBe(h)
  }
})

it('rejects invalid drafts, violations, blocked or altered routes, losses and ties with A', () => {
  const state = copyA(fresh())
  const moves = choices(state)
  const [move] = moves
  const unchanged = (current: Scenarios, choice: Move) => {
    const h = { current }
    expect(applyTransfer(h, current, choice)).toBe(h)
  }
  unchanged(state, { ...move, tonnes: 700000 })
  unchanged(state, { ...move, toYear: 2 })
  unchanged(state, moves.at(-1)!)
  for (const current of [
    editScenario(state, { field: 'discount_rate_pct' }, '0'),
    editScenario(state, { field: 'discount_rate_pct' }, '5.'),
    editScenario(state, { field: 'mining_capacity_t_per_year' }, '4900000'),
    editScenario(state, { field: 'initial_capex_usd' }, String(Number.MAX_SAFE_INTEGER)),
    editScenario({ ...state, active: 'A' }, { year: 4, field: 'ore_t' }, ''),
    editScenario(state, { year: 1, field: 'ore_t' }, '1.5'),
    { ...state, b: moveOre(state.b, '400,000') },
  ])
    unchanged(current, move)
})

it('replaces overloaded B from A and never erases Undo when the transfer already matches', () => {
  const copy = copyA(fresh())
  const state = { ...copy, b: moveOre(copy.b, '700000') }
  const [move] = choices(state)
  const applied = applyTransfer({ current: state }, state, move)
  const { a, b } = applied.current
  const result = compareSchedules(a.inputs, b!)
  expect(result.a.npvUsd).toBeCloseTo(17812255.75)
  expect(result.b.npvUsd).toBeCloseTo(22125813.56)
  expect(result.deltaNpvUsd).toBeCloseTo(4313557.82)
  expect(result.b.capacityViolations).toEqual([])
  expect(applyTransfer(applied, state, move)).toBe(applied)
  expect(applyTransfer(applied, applied.current, move)).toBe(applied)
  expect(undo(applied).current).toBe(state)
})
