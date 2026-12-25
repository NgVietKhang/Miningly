import { capacityUsage } from '../domain/production'
import { utilization } from './capacity'
import { BookOpen } from 'lucide-react'
import { Dialog, formatStrippingRatio, number, quantity, type ProjectView } from './shared'

export function Method({
  project,
  selected,
  scenario,
  hasError,
}: Pick<ProjectView, 'selected' | 'project'> & { scenario?: string; hasError?: boolean }) {
  const { assumptions } = project
  const ore = quantity(selected.ore_t)
  const waste = quantity(selected.waste_t)
  const grade = quantity(selected.cu_grade_pct, 2)
  const moved = quantity(selected.movedT)
  const recovered = quantity(selected.recoveredCuT)
  const recovery = quantity(assumptions.cu_recovery_pct)
  const price = quantity(assumptions.cu_price_usd_per_t)
  const miningRate = quantity(assumptions.mining_cost_usd_per_t_moved)
  const processingRate = quantity(assumptions.processing_cost_usd_per_t_ore)
  const mining = quantity(selected.miningCostUsd)
  const processing = quantity(selected.processingCostUsd)
  const fixed = quantity(selected.fixedCostUsd)
  const revenue = quantity(selected.revenueUsd)
  const operating = quantity(selected.operatingCostUsd)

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
      <p>
        {project.name}
        {scenario ? ' · Phương án ' + scenario : ' · Dữ liệu giả lập'} · Tấn hệ mét (t) và USD.
      </p>
      {hasError && <p className="field-error">Ô có lỗi vẫn dùng giá trị hợp lệ gần nhất.</p>}
      {project.capacityViolations.length > 0 && (
        <p className="limit-note">Vượt công suất. Kết quả tài chính chỉ để tham khảo.</p>
      )}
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
            Hàm lượng (grade) cho biết tỷ lệ Cu trong quặng. Nhân lượng Cu chứa (contained copper)
            với thực thu (recovery) {recovery}% để biết lượng Cu thu hồi sau tuyển.
          </p>
          <p className="formula">
            {ore} × {grade}% = <b>{quantity(selected.containedCuT)} t Cu</b>
            <br />
            {ore} × {grade}% × {recovery}% = <b>{recovered} t Cu</b>
          </p>
          <h3>Doanh thu</h3>
          <p>
            Bán toàn bộ đồng thu hồi với giá <span>{price} USD/t Cu</span>.
          </p>
          <p className="formula">
            {recovered} × {price} = <b>{revenue} USD</b>
          </p>
        </div>
        <div>
          <h3>Công suất mỏ và tuyển (capacity)</h3>
          <p>
            Mỏ tính cả quặng và đất đá. Nhà máy chỉ tính quặng. Chia khối lượng trong năm cho giới
            hạn tương ứng (t/năm) để biết tỷ lệ sử dụng. Đúng 100% vẫn đạt.
          </p>
          {capacityUsage(selected, assumptions).map(({ type, usedT, limitT, usedPct, marginT }) => (
            <p className="formula" key={type}>
              <b>{type === 'mining' ? 'Mỏ' : 'Tuyển'}</b> ·{' '}
              {marginT === 0
                ? 'Chạm ngưỡng'
                : (marginT < 0 ? 'Vượt ' : 'Còn ') + quantity(Math.abs(marginT)) + ' t'}
              <br />
              {quantity(usedT)} ÷ {quantity(limitT)} → <b>{utilization(usedPct)}</b>
            </p>
          ))}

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
              {mining} + {processing} + {fixed} = <b>{operating} USD</b>
            </p>
          </div>
        </div>
        <div>
          <h3>Dòng tiền trước thuế · Năm {selected.year}</h3>
          <p>
            Dòng tiền (cash flow, CF) bằng doanh thu trừ chi phí vận hành.
            {selected.closureCostUsd > 0 && ' Cuối năm này, trừ thêm chi phí đóng mỏ.'}
          </p>
          <p className="formula">
            {revenue} − {operating}
            {selected.closureCostUsd > 0 && ` − ${quantity(selected.closureCostUsd)}`} ={' '}
            <b>{quantity(selected.cashFlowUsd)} USD</b>
          </p>
          <h3>Giá trị hiện tại (present value, PV)</h3>
          <p>Khoản tiền cuối năm {selected.year} đáng giá bao nhiêu ở năm 0?</p>
          <p className="formula">
            {quantity(selected.cashFlowUsd)} ÷ (1 + {quantity(assumptions.discount_rate_pct)}%)
            <sup>{selected.year}</sup> ≈ <b>{number(selected.presentValueUsd, 2)} USD</b>
          </p>
        </div>
        <div>
          <h3>Giá trị hiện tại ròng (NPV) · Toàn dự án</h3>
          <p>
            Quy dòng tiền về năm 0 ở mức {quantity(assumptions.discount_rate_pct)}%/năm. Cộng PV năm
            1–5 rồi trừ vốn {quantity(assumptions.initial_capex_usd)} USD.
          </p>
          <p className="formula">
            NPV trước thuế ≈ <b>{number(project.npvUsd, 2)} USD</b>
          </p>
        </div>
      </div>
      <p className="hint">
        Các phép tính dùng số chưa làm tròn. Chi phí vận hành chưa gồm vốn đầu tư và đóng mỏ. Mẫu An
        Sơn là giả lập. Đạt công suất chưa đảm bảo có thể tiếp cận quặng theo lịch bóc đất đá.
      </p>
    </Dialog>
  )
}
