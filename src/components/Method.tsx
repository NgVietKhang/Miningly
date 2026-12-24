import { BookOpen } from 'lucide-react'
import { Dialog, formatStrippingRatio, number, type ProjectView } from './shared'

export function Method({ project, selected }: Pick<ProjectView, 'selected' | 'project'>) {
  const { assumptions } = project
  const ore = number(selected.ore_t)
  const waste = number(selected.waste_t)
  const grade = number(selected.cu_grade_pct, 2)
  const moved = number(selected.movedT)
  const recovered = number(selected.recoveredCuT)
  const recovery = number(assumptions.cu_recovery_pct)
  const price = number(assumptions.cu_price_usd_per_t)
  const miningRate = number(assumptions.mining_cost_usd_per_t_moved)
  const processingRate = number(assumptions.processing_cost_usd_per_t_ore)
  const mining = number(selected.miningCostUsd)
  const processing = number(selected.processingCostUsd)
  const fixed = number(selected.fixedCostUsd)

  return (
    <Dialog
      className="method-link"
      title={`Cách tính · Năm ${selected.year}`}
      trigger={
        <>
          <BookOpen size={17} />
          Cách tính
        </>
      }
    >
      <p>{project.name} · Dữ liệu giả lập · Tấn hệ mét (t) và USD.</p>
      <div className="method-columns">
        <div>
          <h3>Tổng lượng khai thác</h3>
          <p>Cộng quặng và đất đá bóc. Nhà máy chỉ tuyển quặng.</p>
          <p className="formula">
            {ore} + {waste} = <b>{moved} t</b>
          </p>
          <h3>Hệ số bóc (stripping ratio)</h3>
          <p>Số tấn đất đá cần bóc cho mỗi tấn quặng khai thác.</p>
          <p className="formula">
            {selected.strippingRatio === null ? (
              <>
                <b>—</b> Không xác định vì năm này không có quặng.
              </>
            ) : (
              <>
                {waste} ÷ {ore} ≈ <b>{formatStrippingRatio(selected.strippingRatio)}</b>
              </>
            )}
          </p>
          <h3>Đồng trong quặng và đồng thu hồi</h3>
          <p>
            Hàm lượng Cu là tỷ lệ đồng trong quặng. Tuyển hết quặng trong năm thu được {recovery}%
            lượng đồng này.
          </p>
          <p className="formula">
            {ore} × {grade}% = <b>{number(selected.containedCuT)} t Cu</b>
            <br />
            {ore} × {grade}% × {recovery}% = <b>{recovered} t Cu</b>
          </p>
        </div>
        <div>
          <h3>Doanh thu</h3>
          <p>
            Bán toàn bộ đồng thu hồi với giá <span>{price} USD/t Cu</span>.
          </p>
          <p className="formula">
            {recovered} × {price} = <b>{number(selected.revenueUsd)} USD</b>
          </p>
          <h3>Chi phí vận hành</h3>
          <p>
            Cộng chi phí khai thác, tuyển và chi phí cố định. Mỏ vẫn chịu chi phí cố định khi không
            có quặng.
          </p>
          <div className="cost-formulas">
            <p>
              Khai thác · {miningRate} USD/t vật liệu
              <br />
              {moved} × {miningRate} = <b>{mining} USD</b>
            </p>
            <p>
              Tuyển quặng · {processingRate} USD/t quặng
              <br />
              {ore} × {processingRate} = <b>{processing} USD</b>
            </p>
            <p>
              Cố định · <b>{fixed} USD/năm</b>
            </p>
            <p className="formula">
              {mining} + {processing} + {fixed} = <b>{number(selected.operatingCostUsd)} USD</b>
            </p>
          </div>
        </div>
      </div>
      <p className="hint">
        Chi phí vận hành chưa bao gồm vốn đầu tư và chi phí đóng mỏ. Lịch mẫu chỉ phục vụ học tập.
        Địa hình và trình tự khai thác đều là giả lập.
      </p>
    </Dialog>
  )
}
