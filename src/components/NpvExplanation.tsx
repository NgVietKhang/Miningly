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
      title="Giải thích NPV"
      trigger={
        <>
          <strong>
            {millions(npvUsd)} <small>triệu USD</small>
          </strong>
          <span>
            <CircleHelp size={17} />
            <span>Giải thích</span>
            <span className="sr-only"> NPV</span>
          </span>
        </>
      }
    >
      <div className="npv-guide">
        {project.capacityViolations.length > 0 && (
          <div className="limit-note">Vượt công suất. Kết quả tài chính chỉ để tham khảo.</div>
        )}
        {hasError && <div className="field-error">Ô có lỗi vẫn dùng giá trị hợp lệ gần nhất.</div>}
        <div>
          <b>Phương án {scenario}.</b> Giá trị hiện tại ròng (net present value, NPV) trước thuế là
          tổng giá trị hiện tại (PV) của các dòng tiền (CF) từ năm 0 đến năm 5. Vốn đầu tư chi ngay
          ở năm 0 nên không cần chiết khấu.
        </div>
        <DiscountExercise {...exercise} />
        <div className="npv-example">
          <b>
            Năm {selected.year} · Chiết khấu {rate}%/năm
          </b>
          <div>
            PV = CF ÷ (1 + tỷ lệ chiết khấu)<sup>số năm</sup>
          </div>
          <div>
            {millions(selected.cashFlowUsd)} ÷ (1 + {rate}%)<sup>{selected.year}</sup> ≈{' '}
            <b>{millions(selected.presentValueUsd)} triệu USD</b>
          </div>
        </div>
        <table className="npv-table">
          <caption>Dòng tiền trước thuế · Triệu USD</caption>
          <thead>
            <tr>
              <th scope="col">Năm</th>
              <th scope="col">Dòng tiền (CF)</th>
              <th scope="col">Giá trị hiện tại (PV)</th>
            </tr>
          </thead>
          <tbody>
            {[yearZero, ...schedule].map(({ year, cashFlowUsd, presentValueUsd }) => (
              <tr key={year} className={year === selected.year ? 'active' : ''}>
                <th scope="row" aria-current={year === selected.year ? 'true' : undefined}>
                  {year}
                  {year === 0 && ' · Vốn'}
                </th>
                <td>{millions(cashFlowUsd)}</td>
                <td>{millions(presentValueUsd)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th scope="row">Tổng</th>
              <td>{millions(totalCashFlowUsd)}</td>
              <td>{millions(npvUsd)}</td>
            </tr>
          </tfoot>
        </table>
        <div className="npv-result">
          NPV trước thuế <b>{number(npvUsd, 2)} USD</b>
        </div>
        <div>
          {assumptions.discount_rate_pct === 0
            ? 'Ở 0%, PV từng năm bằng CF nên NPV bằng tổng dòng tiền chưa chiết khấu.'
            : 'Với cùng một khoản thu, nhận càng muộn thì PV càng thấp. Đổi riêng tỷ lệ chiết khấu chỉ làm thay đổi PV và NPV, còn sản lượng và dòng tiền giữ nguyên.'}
        </div>
        <div className="npv-closure">
          <b>Năm {last.year}</b> · Trừ chi phí đóng mỏ một lần sau chi phí vận hành.
          <br />
          {millions(last.revenueUsd)} − {millions(last.operatingCostUsd)} −{' '}
          {millions(last.closureCostUsd)} ≈ <b>{millions(last.cashFlowUsd)} triệu USD</b>
        </div>
        <small>Các tổng được tính từ số chưa làm tròn.</small>
      </div>
    </Dialog>
  )
}
