import { money } from './format'
import { atCent } from '../data/discount'
import { DiscountExercise } from './DiscountExercise'
import { ArrowDownRight, TableProperties, TriangleAlert } from 'lucide-react'
import type { Comparison, Scenarios } from '../data/scenarios'
import type { PlanField } from '../data/draft'
import { reviewAction, reviewField, violationLabel } from './capacity'
import { Dialog, number, quantity } from './shared'

type Scenario = Scenarios['active']
type Metric = keyof Comparison['totals']
interface Props {
  comparison: Comparison
  year: number
  issues: string[]
  selectYear: (year: number) => void
  review: (scenario: Scenario, year: number, field: PlanField) => void
}

const labels = {
  cash: 'Pre-tax cash flow (CF)',
  pv: 'Present value (PV)',
  ore: 'Ore mined',
  waste: 'Waste stripped',
  copper: 'Contained copper',
}

function format(value: number, money: boolean, delta: boolean) {
  const sign = value < 0 ? '−' : delta && value > 0 ? '+' : ''
  const amount = Math.abs(value) / (money ? 1e6 : 1)
  if (amount && (amount < (money ? 0.005 : 1e-8) || amount >= 1e8))
    return sign + amount.toExponential(2).replace('e+', 'e')
  return sign + (money ? number(amount, 2) : quantity(amount))
}

function MetricTable({
  comparison,
  year,
  metric,
}: Pick<Props, 'comparison' | 'year'> & { metric: Metric }) {
  const { years, yearZero, totals } = comparison
  const money = metric === 'cash' || metric === 'pv'
  function cells({ a, b, delta }: Comparison['totals'][Metric]) {
    // Match the NPV strip at cent precision, including roundoff from blending.
    const change = money ? atCent(delta) : delta
    return (
      <>
        <td>{format(a, money, false)}</td>
        <td>{format(b, money, false)}</td>
        <td className={change ? 'difference' : undefined}>{format(change, money, true)}</td>
      </>
    )
  }
  return (
    <table>
      <caption>
        {labels[metric]} <small>{money ? 'million USD' : metric === 'copper' ? 't Cu' : 't'}</small>
      </caption>
      <thead>
        <tr>
          <th scope="col">Year</th>
          <th scope="col">A</th>
          <th scope="col">B</th>
          <th scope="col">B − A</th>
        </tr>
      </thead>
      <tbody>
        {money && (
          <tr>
            <th scope="row">0 · Capital</th>
            {cells(yearZero[metric])}
          </tr>
        )}
        {years.map((row) => (
          <tr key={row.year} aria-current={row.year === year || undefined}>
            <th scope="row">{row.year}</th>
            {cells(row[metric])}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">{metric === 'pv' ? 'NPV' : 'Total'}</th>
          {cells(totals[metric])}
        </tr>
      </tfoot>
    </table>
  )
}

function explanation({ totals, years, a }: Comparison) {
  const changes = (['ore', 'waste', 'copper'] as const)
    .filter((key) => totals[key].delta)
    .map(
      (key) =>
        labels[key] +
        ' ' +
        format(totals[key].delta, false, true) +
        (key === 'copper' ? ' t Cu' : ' t'),
    )
  if (changes.length)
    return (
      changes.join(' · ') +
      '. Totals have changed. Account for these differences when interpreting the change in NPV.'
    )
  if (years.every((row) => row.ore.delta === 0 && row.waste.delta === 0 && row.copper.delta === 0))
    return 'Both schedules have the same ore, waste and contained copper in each year.'
  if (a.assumptions.discount_rate_pct === 0)
    return 'At 0%, each year’s PV equals its cash flow. Changing timing alone leaves NPV unchanged.'
  const changed = years.filter((row) => atCent(row.cash.delta) !== 0)
  if (
    changed.length === 2 &&
    changed[0].cash.delta * changed[1].cash.delta < 0 &&
    Math.abs(totals.cash.delta) < 0.005
  ) {
    const [gain, loss] = changed[0].cash.delta > 0 ? changed : [changed[1], changed[0]]
    const earlier = gain.year < loss.year
    const gap = Math.abs(gain.year - loss.year)
    return `Total cash flow is unchanged. B receives ${format(gain.cash.delta, true, false)} million USD ${gap} ${gap === 1 ? 'year' : 'years'} ${earlier ? 'earlier' : 'later'}, so the payment is discounted ${earlier ? 'less' : 'more'}. At Year 0, the PV gain from Year ${gain.year} is ${number(gain.pv.delta, 2)} USD and the PV loss from Year ${loss.year} is ${number(-loss.pv.delta, 2)} USD.`
  }
  if (!changed.length) return 'Production shifts between years but annual cash flows stay the same.'
  return 'Total ore, waste and contained copper are unchanged. Cash flow timing explains the change in NPV. Receiving the same amount earlier increases its PV.'
}

export function ComparisonDialog({ comparison, year, selectYear, review, issues }: Props) {
  const { a, b, deltaNpvUsd, years } = comparison
  const selected = years.find((row) => row.year === year)!
  const delta = atCent(deltaNpvUsd)
  const warnings = (['A', 'B'] as const).flatMap((scenario) =>
    (scenario === 'A' ? a : b).capacityViolations.map((v) => ({ scenario, v })),
  )
  const table = (metric: Metric) => (
    <MetricTable comparison={comparison} year={year} metric={metric} />
  )
  return (
    <Dialog
      lazy
      className="compare-open"
      title="Compare A and B by year"
      trigger={
        <>
          <TableProperties size={17} /> Compare by year
        </>
      }
    >
      <div className="compare-summary">
        <div>
          <span>Pre-tax NPV · B − A</span>
          <b>{money(delta, true)}</b>
        </div>
        <div>
          Discount rate {quantity(a.assumptions.discount_rate_pct)}%/year. {explanation(comparison)}
        </div>
      </div>
      {issues.length > 0 && (
        <p className="field-error">The comparison uses the last valid values for invalid fields.</p>
      )}
      {warnings.length > 0 && (
        <div className="capacity-notice">
          <strong>
            <TriangleAlert size={16} /> Capacity exceeded · For reference only
          </strong>
          <ul>
            {warnings.map(({ scenario, v }) => (
              <li key={scenario + v.year + v.type}>
                <button
                  aria-label={scenario + ' · ' + violationLabel(v) + '. ' + reviewAction(v)}
                  onClick={(event) => {
                    event.currentTarget.closest('dialog')?.close()
                    review(scenario, v.year, reviewField(v))
                  }}
                >
                  {scenario} · {violationLabel(v)} <ArrowDownRight size={16} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <DiscountExercise a={a} comparison={comparison} issues={issues} />
      <div className="compare-review">
        <select
          aria-label="Comparison year"
          value={year}
          onChange={(event) => selectYear(Number(event.target.value))}
        >
          {years.map((row) => (
            <option key={row.year} value={row.year}>
              Year {row.year}
            </option>
          ))}
        </select>
        {(['A', 'B'] as const).map((scenario) => (
          <button
            key={scenario}
            aria-label={`View ${scenario} Year ${year}`}
            onClick={(event) => {
              event.currentTarget.closest('dialog')?.close()
              review(scenario, year, 'ore_t')
            }}
          >
            View {scenario} <ArrowDownRight size={15} />
          </button>
        ))}
      </div>
      <div className="compare-equation">
        <b>Year {year} · B − A</b> shows the increase (+) or decrease (−) relative to A. The change
        in cash flow is {format(atCent(selected.cash.delta), true, true)} million USD. Divide by (1
        + {quantity(a.assumptions.discount_rate_pct)}%)<sup>{year}</sup> to get the change in PV of{' '}
        {format(atCent(selected.pv.delta), true, true)} million USD.
      </div>
      <div className="compare-tables">
        {table('cash')}
        {table('pv')}
      </div>
      <p className="compare-note">
        <b>
          NPV A {number(a.npvUsd, 2)} USD · NPV B {number(b.npvUsd, 2)} USD
        </b>{' '}
        <span>
          The change in NPV equals the sum of changes in PV for Years 0–5, before rounding.
        </span>
      </p>
      <div className="compare-tables materials">
        {table('ore')}
        {table('waste')}
        {table('copper')}
      </div>
    </Dialog>
  )
}
