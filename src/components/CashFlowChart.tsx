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
          <i className="inflow" /> + Tiền vào
        </span>
        <span>
          <i className="outflow" /> − Tiền ra
        </span>
        <span>
          <i className="no-flow" /> Bằng 0
        </span>
        <span className="chart-unit">Triệu USD</span>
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
            const label = usd > 0 ? 'Tiền vào' : usd < 0 ? 'Tiền ra' : 'Dòng tiền bằng 0'
            const column = (
              <>
                <span className="bar-year">
                  {warning && <TriangleAlert size={14} />}
                  Năm {year}
                </span>
                <span
                  className={`flow-bar ${direction}`}
                  style={{ top: axis.zero + '%', height: axis.height(usd) + '%' }}
                >
                  <span className="flow-value">{cashLabel(usd)}</span>
                </span>
                <span className="sr-only"> triệu USD · {label}</span>
              </>
            )
            if (year === 0)
              return (
                <div key={year} className="investment">
                  <span className="sr-only">Vốn đầu tư ban đầu · </span>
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
          <dt>Năm 0 · Vốn đầu tư</dt>
          <dd>{millions(yearZero.cashFlowUsd)} triệu USD</dd>
        </div>
        <div>
          <dt>Năm {selected.year} · Giá trị hiện tại (PV)</dt>
          <dd>{millions(selected.presentValueUsd)} triệu USD</dd>
        </div>
      </dl>
    </section>
  )
}
