import { useId, useState } from 'react'
import { ChevronDown, RotateCcw } from 'lucide-react'
import { atCent, discountTrial, type Trial } from '../data/discount'
import type { Comparison } from '../data/scenarios'
import type { CalculatedProject } from '../domain/production'
import { violationLabel } from './capacity'
import { number, quantity } from './shared'
import './discount.css'

export interface ExerciseProps {
  a: CalculatedProject
  comparison?: Comparison
  issues: string[]
}

const usd = (value: number, signed = false) =>
  (signed && value >= 0.005 ? '+' : '') + number(atCent(value), 2)

function Result({ trial, comparison }: { trial: Trial; comparison?: Comparison }) {
  const { referenceRate, base, alternative, zero } = trial
  if (!comparison || !alternative)
    return (
      <div>
        At 0%, each cash flow (CF) equals its present value (PV). Including the Year 0 investment, A
        has a total cash flow and NPV of <b>{usd(zero)} USD</b>.
      </div>
    )

  const { years, totals } = comparison
  const changed = years.filter((row) => atCent(row.cash.delta))
  const [first, last] = changed
  const timing = changed.length === 2 && !atCent(zero) && first.cash.delta * last.cash.delta < 0
  const wasteOnly =
    atCent(zero) !== 0 && totals.waste.delta !== 0 && !totals.ore.delta && !totals.copper.delta
  const deltaPV = (year: number) => {
    const pv = (plan: CalculatedProject) =>
      plan.schedule.find((row) => row.year === year)!.presentValueUsd
    return usd(pv(alternative) - pv(base), true)
  }
  return (
    <>
      <div>
        At 0%, each year’s PV equals its cash flow (CF).{' '}
        <b>ΔNPV = total CF of B − total CF of A.</b>{' '}
        {atCent(zero)
          ? 'The totals differ, so the difference in NPV remains.'
          : 'The totals match to the cent, so both NPVs are equal at this rate.'}
      </div>
      {timing && (
        <div>
          Cash flow in B rises by {usd(Math.abs(first.cash.delta))} USD in Year{' '}
          {first.cash.delta > 0 ? first.year : last.year} and falls by the same amount in Year{' '}
          {first.cash.delta < 0 ? first.year : last.year}. At {quantity(referenceRate)}%/year, the
          changes in PV for Years {first.year} and {last.year} are {deltaPV(first.year)} and{' '}
          {deltaPV(last.year)} USD, respectively. Earlier receipts have a higher present value.
        </div>
      )}
      {wasteOnly && (
        <div>
          Total ore and contained copper are unchanged. B strips{' '}
          {quantity(Math.abs(totals.waste.delta))} t {totals.waste.delta < 0 ? 'less' : 'more'}{' '}
          waste. At a mining cost of {quantity(base.assumptions.mining_cost_usd_per_t_moved)} USD/t,
          mining costs {totals.waste.delta < 0 ? 'fall by' : 'rise by'} {usd(Math.abs(zero))} USD.
        </div>
      )}
      <small>
        Check the mining sequence. Keeping waste stripping fixed or reducing it may leave ore
        inaccessible.
      </small>
    </>
  )
}

function Exercise({ a, comparison, issues }: ExerciseProps) {
  const [prediction, setPrediction] = useState<number>()
  const [revealed, setRevealed] = useState(false)
  const group = useId()
  const trial = discountTrial(a, comparison)
  const { referenceRate, base, alternative, before, zero, answer } = trial
  const rate = quantity(referenceRate) + '%'
  const choices = comparison
    ? ['B is lower', 'Equal', 'B is higher']
    : ['Decreases', 'Unchanged', 'Increases']
  const warnings = [
    ...a.capacityViolations.map((v) => 'A · ' + violationLabel(v)),
    ...(alternative?.capacityViolations.map((v) => 'B · ' + violationLabel(v)) ?? []),
  ]
  return (
    <div className="discount-trial">
      <div>
        This exercise keeps the project and CSV at {quantity(a.assumptions.discount_rate_pct)}
        %/year.
        {!a.assumptions.discount_rate_pct && ' The example uses 10% for comparison.'}
      </div>
      {issues.length > 0 && (
        <div className="field-error">Using the last valid values for {issues.join(', ')}.</div>
      )}
      {warnings.length > 0 && (
        <div className="limit-note">
          Capacity exceeded · For reference only. {warnings.join('. ')}.
        </div>
      )}
      <table>
        <caption>Pre-tax NPV · USD</caption>
        <thead>
          <tr>
            <th scope="col">Schedule</th>
            <th scope="col">{rate}/year</th>
            <th scope="col">0%/year</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">A</th>
            <td>{usd(base.npvUsd)}</td>
            <td>{revealed ? usd(base.totalCashFlowUsd) : '?'}</td>
          </tr>
          {alternative && (
            <tr>
              <th scope="row">B</th>
              <td>{usd(alternative.npvUsd)}</td>
              <td>{revealed ? usd(alternative.totalCashFlowUsd) : '?'}</td>
            </tr>
          )}
        </tbody>
        {comparison && (
          <tfoot>
            <tr>
              <th scope="row">B − A</th>
              <td>{usd(before, true)}</td>
              <td>{revealed ? usd(zero, true) : '?'}</td>
            </tr>
          </tfoot>
        )}
      </table>
      <fieldset disabled={revealed}>
        <legend>
          {comparison
            ? 'At 0%, how does the NPV of B compare with A?'
            : 'At 0%, how does the NPV of A change compared with ' + rate + '?'}
        </legend>
        <div>
          {choices.map((label, index) => (
            <label key={label}>
              <input
                type="radio"
                name={group}
                checked={prediction === index - 1}
                onChange={() => setPrediction(index - 1)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <button
        className="trial-action"
        disabled={prediction === undefined}
        onClick={() => setRevealed(!revealed)}
      >
        {revealed ? (
          <>
            <RotateCcw size={16} />
            {a.assumptions.discount_rate_pct ? 'Back to ' + rate : 'Try again'}
          </>
        ) : (
          'Try a 0% discount rate'
        )}
      </button>
      <div role="status">
        {revealed && (
          <>
            <b>
              {prediction === answer
                ? 'You predicted correctly.'
                : 'The result differs from your prediction.'}{' '}
              {comparison ? 'B − A' : 'NPV A'} at 0% is {usd(zero, !!comparison)} USD.
            </b>
            <Result trial={trial} comparison={comparison} />
          </>
        )}
      </div>
      {!comparison && (
        <small>
          To compare schedules, close this dialog, select <b>Create B from A</b> and try an ore
          transfer. In the An Son sample, move 400,000 t from Year 4 to Year 1.
        </small>
      )}
    </div>
  )
}

export function DiscountExercise(props: ExerciseProps) {
  const [open, setOpen] = useState(false)
  return (
    <div className="discount">
      <button className="trial-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        Exercise · 0% discount rate <ChevronDown size={18} />
      </button>
      {open && <Exercise {...props} />}
    </div>
  )
}
