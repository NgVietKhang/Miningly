import { ArrowDownRight, Check, TriangleAlert } from 'lucide-react'
import { capacityUsage } from '../domain/production'
import { reviewAction, yearWarning, type ReviewCapacity } from './capacity'
import { number, quantity, type ProjectView } from './shared'

type Props = ProjectView & { onReview: ReviewCapacity }

function utilization(percent: number) {
  const rounded = number(percent, 1)
  if (rounded === '0,0' && percent > 0) return '<0,1%'
  if (rounded === '100,0' && percent !== 100) return percent < 100 ? '<100%' : '>100%'
  return `${rounded.replace(/,0$/, '')}%`
}

function CapacityReadings({ project, selected, onReview }: Props) {
  const usage = capacityUsage(selected, project.assumptions)
  return (
    <div className="capacity-readings" role="group" aria-label={`Công suất năm ${selected.year}`}>
      {usage.map(({ type, usedT, limitT, usedPct, marginT }) => {
        const violation = project.capacityViolations.find(
          (v) => v.year === selected.year && v.type === type,
        )
        const mining = type === 'mining'
        return (
          <div className="capacity-line" key={type}>
            <span>
              <b>{mining ? 'Mỏ' : 'Tuyển'}</b> · {mining ? 'Quặng + đất đá' : 'Chỉ quặng'}
            </span>
            <span className="capacity-tonnes">
              <span className="sr-only">Đã dùng </span>
              {number(usedT)} / {quantity(limitT)} t
            </span>
            <b>{utilization(usedPct)}</b>
            {violation ? (
              <button onClick={() => onReview(violation)}>
                Vượt {quantity(violation.excessT)} t <ArrowDownRight size={16} />
                <span className="sr-only">{reviewAction(violation)}</span>
              </button>
            ) : marginT === 0 ? (
              <span className="at-limit">
                <Check size={16} /> Chạm ngưỡng
              </span>
            ) : (
              <span>Còn {quantity(marginT)} t</span>
            )}
          </div>
        )
      })}
    </div>
  )
}

// Keep five labels side by side even on a phone. Readings below use full tonnes.
function plotLabel(millions: number, tick = false) {
  if (millions >= 1000) return millions.toExponential(0).replace('e+', 'e')
  if (tick || millions >= 100) return number(millions)
  if (millions > 0 && millions < 0.01) return '<0,01'
  return millions.toLocaleString('vi-VN', {
    minimumFractionDigits: 1,
    maximumFractionDigits: millions >= 10 ? 1 : 2,
  })
}

export function ProductionChart(props: Props) {
  const { project, selected, selectYear } = props
  const { schedule, assumptions } = project
  const mining = assumptions.mining_capacity_t_per_year
  const plant = assumptions.plant_capacity_t_per_year
  const maxT = Math.max(mining, plant, ...schedule.map((plan) => plan.movedT))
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
          <i className="mining" />
          <span className="limit-label">
            <span>Công suất </span>mỏ
          </span>
        </span>
        <span>
          <i className="plant" />
          <span className="limit-label">
            <span>Công suất </span>tuyển
          </span>
        </span>
      </div>
      {plant === mining && (
        <p className="shared-limit">Hai ngưỡng trùng nhau ở {quantity(mining)} t/năm</p>
      )}
      <div
        className="plot"
        data-shared={plant === mining || undefined}
        data-wide={axisMax >= 100 || undefined}
      >
        <div aria-hidden="true" className="gridlines">
          {Array.from({ length: axisMax / tickStep + 1 }, (_, index) => (
            <span key={index}>
              <span>{plotLabel(axisMax - index * tickStep, true)}</span>
            </span>
          ))}
        </div>
        <div aria-hidden="true" className="limit mining" style={{ bottom: height(mining) }} />
        <div aria-hidden="true" className="limit plant" style={{ bottom: height(plant) }} />
        <div className="columns">
          {schedule.map((plan) => {
            const warning = yearWarning(project, plan.year)
            return (
              <button
                key={plan.year}
                aria-pressed={selected.year === plan.year}
                aria-description={warning || undefined}
                title={warning || undefined}
                onClick={() => selectYear(plan.year)}
              >
                <span className="bar-year">Năm {plan.year}</span>
                <span className="sr-only">Tổng khai thác</span>
                <span className="bar-total">
                  {warning && <TriangleAlert size={15} />}
                  {plotLabel(plan.movedT / 1e6)}
                </span>
                <span className="sr-only">
                  triệu tấn, gồm {number(plan.ore_t)} tấn quặng và {number(plan.waste_t)} tấn đất đá
                  bóc
                </span>
                <span className="waste" style={{ height: height(plan.waste_t) }} />
                <span aria-hidden="true" className="ore" style={{ height: height(plan.ore_t) }}>
                  <span>{plotLabel(plan.ore_t / 1e6)}</span>
                </span>
              </button>
            )
          })}
        </div>
      </div>
      <CapacityReadings {...props} />
    </section>
  )
}
