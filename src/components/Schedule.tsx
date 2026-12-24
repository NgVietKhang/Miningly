import { LockKeyhole } from 'lucide-react'
import type { AnnualResult } from '../domain/production'
import { millions, number, type ProjectView } from './shared'

export function Schedule({ project, selected, selectYear }: ProjectView) {
  const { schedule } = project
  const rows: [string, string, (plan: AnnualResult) => string][] = [
    ['Quặng khai thác', 't', (p) => number(p.ore_t)],
    ['Đất đá bóc', 't', (p) => number(p.waste_t)],
    ['Hàm lượng Cu', '%', (p) => number(p.cu_grade_pct, 2)],
    ['Tổng khai thác', 't', (p) => number(p.movedT)],
    ['Đồng thu hồi', 't Cu', (p) => number(p.recoveredCuT)],
    ['Dòng tiền trước thuế', 'triệu USD', (p) => millions(p.cashFlowUsd)],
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
            <th scope="col">
              Dòng tiền<span className="sr-only"> trước thuế</span> <span>(triệu USD)</span>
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
