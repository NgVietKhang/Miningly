import { LockKeyhole } from 'lucide-react'
import type { AnnualPlan } from '../domain/project'
import { production } from '../domain/production'
import { number, type ProjectView } from './shared'

export function Schedule({ project, selected, selectYear }: ProjectView) {
  const { schedule, assumptions } = project
  const rows: [string, string, (plan: AnnualPlan) => string][] = [
    ['Quặng khai thác', 't', (p) => number(p.ore_t)],
    ['Đất đá bóc', 't', (p) => number(p.waste_t)],
    ['Hàm lượng Cu', '%', (p) => number(p.cu_grade_pct, 2)],
    ['Tổng khai thác', 't', (p) => number(production(p, assumptions).movedT)],
    ['Đồng thu hồi', 't Cu', (p) => number(production(p, assumptions).recoveredCuT)],
  ]

  function yearButton(year: number) {
    return (
      <button aria-pressed={year === selected.year} onClick={() => selectYear(year)}>
        Năm {year}
      </button>
    )
  }

  return (
    <section className="schedule" aria-labelledby="plan-title">
      <div className="table-heading">
        <h2 id="plan-title">Kế hoạch 5 năm</h2>
        <span>
          <LockKeyhole size={14} /> Chỉ đọc
        </span>
      </div>
      <table className="wide-table" aria-labelledby="plan-title">
        <thead>
          <tr>
            <th scope="col">Chỉ tiêu</th>
            {schedule.map(({ year }) => (
              <th key={year} scope="col">
                {yearButton(year)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([label, unit, value]) => (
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
      <table className="compact-table" aria-labelledby="plan-title">
        <thead>
          <tr>
            <th scope="col">Năm</th>
            <th scope="col">
              Quặng <span>(triệu t)</span>
            </th>
            <th scope="col">
              Đất đá <span>(triệu t)</span>
            </th>
            <th scope="col">
              Hàm lượng <span>(% Cu)</span>
            </th>
          </tr>
        </thead>
        <tbody>
          {schedule.map((plan) => (
            <tr key={plan.year} className={plan.year === selected.year ? 'active' : ''}>
              <th scope="row">{yearButton(plan.year)}</th>
              <td>{number(plan.ore_t / 1e6, 2)}</td>
              <td>{number(plan.waste_t / 1e6, 2)}</td>
              <td>{number(plan.cu_grade_pct, 2)}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  )
}
