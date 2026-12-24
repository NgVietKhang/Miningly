import { SlidersHorizontal } from 'lucide-react'
import type { EconomicAssumptions } from '../domain/project'
import { Dialog, number } from './shared'

const fields: Record<keyof EconomicAssumptions, [string, string]> = {
  mining_capacity_t_per_year: ['Công suất mỏ', 't/năm'],
  plant_capacity_t_per_year: ['Công suất tuyển', 't/năm'],
  cu_recovery_pct: ['Thực thu Cu', '%'],
  cu_price_usd_per_t: ['Giá đồng', 'USD/t Cu'],
  mining_cost_usd_per_t_moved: ['Khai thác', 'USD/t vật liệu'],
  processing_cost_usd_per_t_ore: ['Tuyển quặng', 'USD/t quặng'],
  fixed_cost_usd_per_year: ['Chi phí cố định', 'USD/năm'],
  initial_capex_usd: ['Vốn đầu tư năm 0', 'USD'],
  closure_cost_usd: ['Đóng mỏ cuối năm 5', 'USD'],
  discount_rate_pct: ['Chiết khấu thực', '%/năm'],
}

export function Assumptions({ data }: { data: EconomicAssumptions }) {
  return (
    <Dialog
      title="Giả định kinh tế"
      className="outline-button"
      trigger={
        <>
          <SlidersHorizontal size={16} />
          Giả định
        </>
      }
    >
      <p>Dữ liệu giả lập · Chi phí và giá bán tính theo USD cố định.</p>
      <dl className="assumptions">
        {Object.entries(fields).map(([key, [label, unit]]) => (
          <div key={key}>
            <dt>{label}</dt>
            <dd>
              {number(data[key as keyof EconomicAssumptions])}
              {unit.startsWith('%') ? '' : ' '}
              {unit}
            </dd>
          </div>
        ))}
      </dl>
    </Dialog>
  )
}
