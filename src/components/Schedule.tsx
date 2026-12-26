import { navigateChoices } from './choices'
import type { ReactNode } from 'react'
import { PencilLine, RotateCcw, TriangleAlert } from 'lucide-react'
import { excessLabel, reviewField, yearWarning } from './capacity'
import type { AnnualResult } from '../domain/production'
import type { PlanField } from '../data/draft'
import { DraftResults } from './DraftResults'
import { NumberField, type Editor } from './NumberField'
import { millions, number, quantity, type ProjectView } from './shared'

const inputs: [PlanField, string, string][] = [
  ['ore_t', 'Ore mined', 't'],
  ['waste_t', 'Waste stripped', 't'],
  ['cu_grade_pct', 'Copper grade', '%'],
]

const outputs: [string, string, (plan: AnnualResult) => string][] = [
  ['Total material moved', 't', (p) => number(p.movedT)],
  ['Recovered copper', 't Cu', (p) => quantity(p.recoveredCuT)],
  ['Pre-tax cash flow', 'million USD', (p) => millions(p.cashFlowUsd)],
]

type Props = ProjectView & {
  scenario: string
  balance?: ReactNode
  action: ReactNode
  editor: Editor
  demo: boolean
  canReset: boolean
  reset: () => void
}

export function Schedule({
  project,
  selected,
  selectYear,
  editor,
  demo,
  canReset,
  reset,
  scenario,
  balance,
  action,
}: Props) {
  const { schedule } = project
  const errors = Object.values(editor.draft.edits).filter((edit) => edit.error)
  const locations = new Set(errors.map(({ year }) => (year ? 'Year ' + year : 'Assumptions')))

  function input(year: number, field: PlanField, label: string, unit: string) {
    const violation = project.capacityViolations.find(
      (v) => v.year === year && reviewField(v) === field,
    )
    return (
      <NumberField
        editor={editor}
        label={`${label} Year ${year} (${unit})`}
        hint={violation && excessLabel(violation)}
        target={{ year, field }}
        onFocus={() => {
          if (year !== selected.year) selectYear(year)
        }}
      />
    )
  }

  function yearButton(year: number) {
    const warning = yearWarning(project, year)
    return (
      <button
        aria-pressed={year === selected.year}
        aria-description={warning || undefined}
        title={warning || undefined}
        onClick={() => selectYear(year)}
      >
        {warning && <TriangleAlert size={15} />}
        Year {year}
      </button>
    )
  }

  return (
    <section className="schedule" aria-labelledby="plan-title">
      <div className="table-heading">
        <h2 id="plan-title" tabIndex={-1}>
          Five-year plan · {scenario}
        </h2>
        {action}
        <button className="reset" disabled={!canReset} onClick={reset}>
          <RotateCcw size={15} /> Restore sample A
        </button>
      </div>
      {balance}
      <div className="edit-guide">
        <p>
          <PencilLine size={17} />
          <span>
            {scenario === 'B' &&
              'Editing the table sets a new starting schedule for transfers in B. '}
            Enter numbers without grouping.{' '}
            {demo
              ? 'Restoring sample A clears B and all sample edits.'
              : 'Restoring sample A deletes the saved project, B and all edits.'}
          </span>
        </p>
        <DraftResults project={project} selected={selected} />
      </div>
      {errors.length > 0 && (
        <p className="field-error" role="status">
          Check {Array.from(locations).join(', ')}. Invalid fields use their last valid values.
        </p>
      )}
      <table className="wide-table" onKeyDown={navigateChoices} aria-labelledby="plan-title">
        <thead>
          <tr>
            <th scope="col">Metric</th>
            {schedule.map(({ year }) => (
              <th key={year} scope="col">
                {yearButton(year)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {inputs.map(([field, label, unit]) => (
            <tr key={field}>
              <th scope="row">
                {label} <span>({unit})</span>
              </th>
              {schedule.map(({ year }) => (
                <td key={year} className={year === selected.year ? 'active' : ''}>
                  {input(year, field, label, unit)}
                </td>
              ))}
            </tr>
          ))}
          {outputs.map(([label, unit, value]) => (
            <tr key={label}>
              <th scope="row">
                {label} <span>({unit})</span>
              </th>
              {schedule.map((plan) => (
                <td key={plan.year} className={plan.year === selected.year ? 'active' : ''}>
                  {value(plan)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      <fieldset className="year-inputs">
        <legend>Edit Year {selected.year}</legend>
        {inputs.map(([field, label, unit]) => (
          <label key={field}>
            <span>
              {label} ({unit})
            </span>
            {input(selected.year, field, label, unit)}
          </label>
        ))}
      </fieldset>
      <table
        className="compact-table"
        onKeyDown={(event) => navigateChoices(event, true)}
        aria-labelledby="plan-title"
      >
        <thead>
          <tr>
            <th scope="col">Year</th>
            <th scope="col">
              Ore <span>(million t)</span>
            </th>
            <th scope="col">
              Waste <span>(million t)</span>
            </th>
            <th scope="col">
              Grade <span>(% Cu)</span>
            </th>
            <th scope="col">
              <span className="sr-only">Pre-tax </span>Cash flow <span>(million USD)</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {schedule.map((plan) => (
            <tr key={plan.year} className={plan.year === selected.year ? 'active' : ''}>
              <th scope="row">{yearButton(plan.year)}</th>
              <td>{millions(plan.ore_t)}</td>
              <td>{millions(plan.waste_t)}</td>
              <td>{number(plan.cu_grade_pct, 2)}</td>
              <td>{millions(plan.cashFlowUsd)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
