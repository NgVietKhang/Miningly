import { bestTransfer, type TransferCandidate, type TransferSearch } from '../domain/bestTransfer'
import { exportIssues } from './export'
import type { History } from './history'
import { changeRoute, copyA, moveOre, type Scenarios } from './scenarios'

export type Move = Extract<TransferCandidate, { kind: 'transfer' }>

export function canApply(result: TransferSearch, move: Move) {
  return result.ok && result.best.kind === 'transfer' && move.deltaNpvUsd > 0
}

export function alreadyApplied({ a, b, imported }: Scenarios, move: Move) {
  return (
    b &&
    imported.A === imported.B &&
    b.fromYear === move.fromYear &&
    b.toYear === move.toYear &&
    b.tonnes === move.tonnes &&
    b.before.every((row, i) => {
      const base = a.inputs.schedule[i]
      return (
        row.ore_t === base.ore_t &&
        row.waste_t === base.waste_t &&
        row.cu_grade_pct === base.cu_grade_pct
      )
    })
  )
}

// The immutable snapshot covers A, shared assumptions, drafts and the B the user reviewed.
// Commit against the latest history, never a stale render or a second click.
export function applyTransfer(history: History, snapshot: Scenarios, move: Move): History {
  if (history.current !== snapshot || exportIssues(snapshot).length) return history
  const result = bestTransfer(snapshot.a.inputs)
  if (!result.ok) return history
  const candidate = result.ranked.find(
    (c) =>
      c.kind === 'transfer' &&
      c.fromYear === move.fromYear &&
      c.toYear === move.toYear &&
      c.tonnes === move.tonnes,
  )
  if (
    candidate?.kind !== 'transfer' ||
    !canApply(result, candidate) ||
    alreadyApplied(snapshot, candidate)
  )
    return history

  const copy = copyA(snapshot)
  const b = moveOre(changeRoute(copy.b, candidate), String(candidate.tonnes))
  if (b.error) return history
  return {
    current: { ...copy, b },
    last: { before: snapshot, label: 'Apply transfer from A to B', restoreActive: true },
  }
}
