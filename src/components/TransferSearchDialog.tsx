import { useState } from 'react'
import type { Move } from '../data/applyTransfer'
import { ArrowDownRight, Search as SearchIcon } from 'lucide-react'
import { assumptionGroups } from '../data/assumptions'
import { fieldId, type Target } from '../data/draft'
import type { Scenarios } from '../data/scenarios'
import { bestTransfer } from '../domain/bestTransfer'
import { reviewAction, reviewField, violationLabel } from './capacity'
import { Dialog } from './shared'
import { TransferResults } from './TransferResults'
import './transfer-search.css'

export type SearchReview = (scenario: Scenarios['active'], target: Target | 'transfer') => void
type Props = { state: Scenarios; review: SearchReview; apply: (move: Move) => void }

function editLabel(scenario: Scenarios['active'], target: Target) {
  if (target.year === undefined)
    return assumptionGroups
      .flatMap((group) => group.fields)
      .find(([field]) => field === target.field)![1]
  const label = { ore_t: 'Ore mined', waste_t: 'Waste stripped', cu_grade_pct: 'Copper grade' }
  return `${scenario} · Year ${target.year} · ${label[target.field]}`
}

function Search({ state, review, apply }: Props) {
  const [snapshot] = useState(state)
  if (snapshot !== state)
    return <p role="alert">The plan has changed. Close and reopen the search to review it.</p>

  function fix(scenario: Scenarios['active'], target: Target | 'transfer', label: string) {
    return (
      <button
        key={scenario + (target === 'transfer' ? target : fieldId(target))}
        onClick={(event) => {
          event.currentTarget.closest('dialog')?.close()
          review(scenario, target)
        }}
      >
        {label} <ArrowDownRight size={16} />
      </button>
    )
  }

  // Draft inputs retain the last valid number, including on the hidden scenario.
  const { a, b } = state
  const errors = (['A', 'B'] as const).flatMap((scenario) =>
    Object.values((scenario === 'A' ? a : b)?.edits ?? {})
      .filter((edit) => edit.error)
      .map((edit) => fix(scenario, edit, editLabel(scenario, edit) + ' · ' + edit.error)),
  )
  // B's transfer field is disabled until its schedule is valid.
  const blocked = b?.error && Object.values(b.edits).some((edit) => edit.error)
  if (b?.error && !blocked) errors.push(fix('B', 'transfer', 'B · Tonnes to transfer · ' + b.error))
  if (errors.length)
    return (
      <div className="search-errors">
        <h3>Correct these entries before searching from A</h3>
        {errors}
        {blocked && <p>Check the transfer amount after correcting schedule B.</p>}
      </div>
    )

  const result = bestTransfer(a.inputs)
  if (result.ok) return <TransferResults result={result} state={state} apply={apply} />
  if (result.reason === 'over-capacity')
    return (
      <div className="search-errors">
        <h3>Baseline A exceeds annual capacity</h3>
        <p>
          Review the schedule before searching. The mine moves ore and waste. The plant processes
          ore only.
        </p>
        {result.violations.map((v) =>
          fix(
            'A',
            { year: v.year, field: reviewField(v) },
            violationLabel(v) + ' · ' + reviewAction(v),
          ),
        )}
      </div>
    )

  return (
    <div className="search-errors">
      <h3>Unable to rank transfers</h3>
      <p>
        {result.reason === 'invalid-input' ? 'Invalid baseline data.' : result.message} Check the
        units in schedule A and the shared assumptions.
      </p>
      {fix('A', { year: 1, field: 'ore_t' }, 'Review schedule A')}
      {fix('A', { field: 'mining_capacity_t_per_year' }, 'Review assumptions')}
    </div>
  )
}

export function TransferSearchDialog(props: Props) {
  return (
    <Dialog
      lazy
      className="primary-button search-open"
      title="Find best transfer"
      trigger={
        <>
          <SearchIcon size={17} /> Find best transfer
        </>
      }
    >
      <Search {...props} />
    </Dialog>
  )
}
