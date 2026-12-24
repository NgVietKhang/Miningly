import { production } from '../domain/production'
import { number, type ProjectView } from './shared'

export function ProductionChart({ project, selected, selectYear }: ProjectView) {
  const { schedule, assumptions } = project
  const capacity = assumptions.mining_capacity_t_per_year
  const maxT = Math.max(capacity, ...schedule.map((plan) => production(plan, assumptions).movedT))
  const tickStep = Math.max(1, Math.ceil(maxT / 1e6 / 5))
  const axisMax = Math.ceil(maxT / 1e6 / tickStep) * tickStep
  const height = (tonnes: number) => `${(tonnes / 1e6 / axisMax) * 100}%`

  return (
    <section className="production-chart" aria-labelledby="chart-title">
      <div className="chart-heading">
        <h2 id="chart-title">Sản lượng khai thác</h2>
        <span>Triệu tấn</span>
      </div>
      <div className="legend">
        <span>
          <i className="ore" />
          Quặng
        </span>
        <span>
          <i className="waste" />
          Đất đá bóc
        </span>
        <span>
          <i className="dashed" />
          Công suất mỏ
        </span>
      </div>
      <div className="plot">
        <div aria-hidden="true" className="gridlines">
          {Array.from({ length: axisMax / tickStep + 1 }, (_, index) => (
            <span key={index}>
              <span>{axisMax - index * tickStep}</span>
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="limit" style={{ bottom: height(capacity) }} />
        <div className="columns">
          {schedule.map((plan) => {
            const { movedT } = production(plan, assumptions)
            return (
              <button
                key={plan.year}
                aria-pressed={selected.year === plan.year}
                onClick={() => selectYear(plan.year)}
              >
                <span className="bar-year">Năm {plan.year}</span>
                <span className="sr-only">Tổng khai thác</span>
                <span className="bar-total">{number(movedT / 1e6, 1)}</span>
                <span className="sr-only">triệu tấn, gồm</span>
                <span className="waste" style={{ height: height(plan.waste_t) }} />
                <span className="ore" style={{ height: height(plan.ore_t) }}>
                  {number(plan.ore_t / 1e6, 1)}
                </span>
                <span className="sr-only">
                  triệu tấn quặng và {number(plan.waste_t)} tấn đất đá bóc
                </span>
              </button>
            )
          })}
        </div>
      </div>
    </section>
  )
}
