import { navigateChoices } from './choices'
import type { ReactNode } from 'react'
import { PencilLine, RotateCcw, TriangleAlert } from 'lucide-react'
import { reviewField, yearWarning } from './capacity'
import type { AnnualResult } from '../domain/production'
import type { PlanField } from '../data/draft'
import { DraftResults } from './DraftResults'
import { NumberField, type Editor } from './NumberField'
import { millions, number, quantity, type ProjectView } from './shared'

const inputs: [PlanField, string, string][] = [
  ['ore_t', 'Quặng khai thác', 't'],
  ['waste_t', 'Đất đá bóc', 't'],
  ['cu_grade_pct', 'Hàm lượng Cu', '%'],
]

const outputs: [string, string, (plan: AnnualResult) => string][] = [
  ['Tổng khai thác', 't', (p) => number(p.movedT)],
  ['Đồng thu hồi', 't Cu', (p) => quantity(p.recoveredCuT)],
  ['Dòng tiền trước thuế', 'triệu USD', (p) => millions(p.cashFlowUsd)],
]

type Props = ProjectView & {
  scenario: string
  balance?: ReactNode
  action: ReactNode
  editor: Editor
  canReset: boolean
  reset: () => void
}

export function Schedule({
  project,
  selected,
  selectYear,
  editor,
  canReset,
  reset,
  scenario,
  balance,
  action,
}: Props) {
  const { schedule } = project
  const errors = Object.values(editor.draft.edits).filter((edit) => edit.error)
  const locations = new Set(errors.map(({ year }) => (year ? 'năm ' + year : 'Giả định')))

  function input(year: number, field: PlanField, label: string, unit: string) {
    const violation = project.capacityViolations.find(
      (v) => v.year === year && reviewField(v) === field,
    )
    return (
      <NumberField
        editor={editor}
        label={`${label} năm ${year} (${unit})`}
        hint={
          violation &&
          `${violation.type === 'mining' ? 'Mỏ' : 'Tuyển'} vượt ${quantity(violation.excessT)} t`
        }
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
        Năm {year}
      </button>
    )
  }

  return (
    <section className="schedule" aria-labelledby="plan-title">
      <div className="table-heading">
        <h2 id="plan-title" tabIndex={-1}>
          Kế hoạch 5 năm · {scenario}
        </h2>
        {action}
        <button className="reset" disabled={!canReset} onClick={reset}>
          <RotateCcw size={15} /> Khôi phục mẫu A
        </button>
      </div>
      {balance}
      <div className="edit-guide">
        <p>
          <PencilLine size={17} />
          <span>
            {scenario === 'B' && 'Sửa bảng sẽ lấy lịch B vừa sửa làm mốc chuyển mới. '}
            Nhập số không tách hàng nghìn. Khôi phục mẫu A sẽ xóa bản lưu, B và mọi chỉnh sửa.
          </span>
        </p>
        <DraftResults project={project} selected={selected} />
      </div>
      {errors.length > 0 && (
        <p className="field-error" role="status">
          Kiểm tra {Array.from(locations).join(', ')}. Ô có lỗi vẫn dùng giá trị hợp lệ gần nhất.
        </p>
      )}
      <table className="wide-table" onKeyDown={navigateChoices} aria-labelledby="plan-title">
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
        <legend>Chỉnh năm {selected.year}</legend>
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
