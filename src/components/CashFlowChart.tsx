import { navigateChoices } from './choices'
import { TriangleAlert } from 'lucide-react'
import { yearWarning } from './capacity'
import { cashAxis, cashLabel } from './cashFlow'
import { millions, quantity, type ProjectView } from './shared'

export function CashFlowChart({ project, selected, selectYear }: ProjectView) {
  const { yearZero, schedule } = project
  const flows = [yearZero, ...schedule]
  const axis = cashAxis(flows.map((row) => row.cashFlowUsd))

  return (
    <section className="cash-chart" aria-labelledby="chart-title">
      <div className="legend">
        <span>
          <i className="inflow" /> + Inflow
        </span>
        <span>
          <i className="outflow" /> − Outflow
        </span>
        <span>
          <i className="no-flow" /> Zero
        </span>
        <span className="chart-unit">Million USD</span>
      </div>
      <div className="plot flow-plot">
        <div aria-hidden="true" className="gridlines">
          {axis.ticks.map((tick) => (
            <span key={tick} className={tick === 0 ? 'zero-line' : undefined}>
              <span>{cashLabel(tick, true)}</span>
            </span>
          ))}
        </div>
        <div className="columns" onKeyDown={navigateChoices}>
          {flows.map(({ cashFlowUsd: usd, year }) => {
            const warning = yearWarning(project, year)
            const direction = usd > 0 ? 'inflow' : usd < 0 ? 'outflow' : 'no-flow'
            const label = usd > 0 ? 'Inflow' : usd < 0 ? 'Outflow' : 'Zero cash flow'
            const column = (
              <>
                <span className="bar-year">
                  {warning && <TriangleAlert size={14} />}
                  Year {year}
                </span>
                <span
                  className={`flow-bar ${direction}`}
                  style={{ top: axis.zero + '%', height: axis.height(usd) + '%' }}
                >
                  <span className="flow-value">{cashLabel(usd)}</span>
                </span>
                <span className="sr-only"> million USD · {label}</span>
              </>
            )
            if (year === 0)
              return (
                <div key={year} className="investment">
                  <span className="sr-only">Initial capital expenditure · </span>
                  {column}
                </div>
              )
            return (
              <button
                key={year}
                aria-pressed={selected.year === year}
                aria-description={warning || undefined}
                title={[`${quantity(usd)} USD`, warning].filter(Boolean).join(' · ')}
                onClick={() => selectYear(year)}
              >
                {column}
              </button>
            )
          })}
        </div>
      </div>
      <dl className="flow-readings">
        <div>
          <dt>Year 0 · Initial capital expenditure</dt>
          <dd>{millions(yearZero.cashFlowUsd)} million USD</dd>
        </div>
        <div>
          <dt>Year {selected.year} · Present value (PV)</dt>
          <dd>{millions(selected.presentValueUsd)} million USD</dd>
        </div>
      </dl>
    </section>
  )
}
