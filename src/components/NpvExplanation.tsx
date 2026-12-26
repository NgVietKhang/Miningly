import { DiscountExercise, type ExerciseProps } from './DiscountExercise'
import { CircleHelp } from 'lucide-react'
import { Dialog, millions, number, quantity, type ProjectView } from './shared'

type Props = Pick<ProjectView, 'project' | 'selected'> & {
  hasError: boolean
  scenario: string
  exercise: ExerciseProps
}

export function NpvExplanation({ project, selected, hasError, scenario, exercise }: Props) {
  const { yearZero, schedule, totalCashFlowUsd, npvUsd, assumptions } = project
  const last = schedule[schedule.length - 1]
  const rate = quantity(assumptions.discount_rate_pct)
  return (
    <Dialog
      lazy
      className="npv-open"
      title="Explain NPV"
      trigger={
        <>
          <strong>
            {millions(npvUsd)} <small>million USD</small>
          </strong>
          <span>
            <CircleHelp size={17} />
            <span>Explain</span>
            <span className="sr-only"> NPV</span>
          </span>
        </>
      }
    >
      <div className="npv-guide">
        {project.capacityViolations.length > 0 && (
          <div className="limit-note">
            Capacity exceeded. Financial results are for reference only.
          </div>
        )}
        {hasError && <div className="field-error">Invalid fields use their last valid values.</div>}
        <div>
          <b>Scenario {scenario}.</b> Pre-tax net present value (NPV) is the sum of the present
          values (PV) of cash flows (CF) from Year 0 to Year 5. The initial investment occurs in
          Year 0, so it needs no discounting.
        </div>
        <DiscountExercise {...exercise} />
        <div className="npv-example">
          <b>
            Year {selected.year} · Discount rate {rate}%/year
          </b>
          <div>
            PV = CF ÷ (1 + discount rate)<sup>year</sup>
          </div>
          <div>
            {millions(selected.cashFlowUsd)} ÷ (1 + {rate}%)<sup>{selected.year}</sup> ≈{' '}
            <b>{millions(selected.presentValueUsd)} million USD</b>
          </div>
        </div>
        <table className="npv-table">
          <caption>Pre-tax cash flow · Million USD</caption>
          <thead>
            <tr>
              <th scope="col">Year</th>
              <th scope="col">Cash flow (CF)</th>
              <th scope="col">Present value (PV)</th>
            </tr>
          </thead>
          <tbody>
            {[yearZero, ...schedule].map(({ year, cashFlowUsd, presentValueUsd }) => (
              <tr key={year} className={year === selected.year ? 'active' : ''}>
                <th scope="row" aria-current={year === selected.year ? 'true' : undefined}>
                  {year}
                  {year === 0 && ' · Capital'}
                </th>
                <td>{millions(cashFlowUsd)}</td>
                <td>{millions(presentValueUsd)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Total</th>
              <td>{millions(totalCashFlowUsd)}</td>
              <td>{millions(npvUsd)}</td>
            </tr>
          </tfoot>
        </table>
        <div className="npv-result">
          Pre-tax NPV <b>{number(npvUsd, 2)} USD</b>
        </div>
        <div>
          {assumptions.discount_rate_pct === 0
            ? 'At 0%, PV equals CF each year, so NPV equals total undiscounted cash flow.'
            : 'The later you receive a payment, the lower its PV. Changing only the discount rate affects PV and NPV while production and cash flows stay the same.'}
        </div>
        <div className="npv-closure">
          <b>Year {last.year}</b> · Deduct closure cost once, after operating cost.
          <br />
          {millions(last.revenueUsd)} − {millions(last.operatingCostUsd)} −{' '}
          {millions(last.closureCostUsd)} ≈ <b>{millions(last.cashFlowUsd)} million USD</b>
        </div>
        <small>Totals use unrounded values.</small>
      </div>
    </Dialog>
  )
}
