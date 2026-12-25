import { SlidersHorizontal } from 'lucide-react'
import type { EconomicAssumptions } from '../domain/project'
import type { ReviewCapacity } from './capacity'
import { DraftResults, CapacityNotice } from './DraftResults'
import { NumberField, type Editor } from './NumberField'
import { Dialog, type ProjectView } from './shared'

const groups: { title: string; fields: [keyof EconomicAssumptions, string, string][] }[] = [
  {
    title: 'Công suất và thu hồi',
    fields: [
      ['mining_capacity_t_per_year', 'Công suất mỏ', 't/năm'],
      ['plant_capacity_t_per_year', 'Công suất tuyển', 't/năm'],
      ['cu_recovery_pct', 'Thực thu Cu', '%'],
    ],
  },
  {
    title: 'Giá và chi phí vận hành',
    fields: [
      ['cu_price_usd_per_t', 'Giá đồng', 'USD/t Cu'],
      ['mining_cost_usd_per_t_moved', 'Khai thác', 'USD/t vật liệu'],
      ['processing_cost_usd_per_t_ore', 'Tuyển quặng', 'USD/t quặng'],
      ['fixed_cost_usd_per_year', 'Chi phí cố định', 'USD/năm'],
    ],
  },
  {
    title: 'Vốn, đóng mỏ và chiết khấu',
    fields: [
      ['initial_capex_usd', 'Vốn đầu tư năm 0', 'USD'],
      ['closure_cost_usd', 'Đóng mỏ cuối năm 5', 'USD'],
      ['discount_rate_pct', 'Chiết khấu thực', '%/năm'],
    ],
  },
]

type Props = Pick<ProjectView, 'project' | 'selected'> & {
  scenario: string
  editor: Editor
  onReview: ReviewCapacity
}

export function Assumptions({ project, selected, editor, onReview, scenario }: Props) {
  const hasError = Object.values(editor.draft.edits).some(
    (edit) => edit.year === undefined && edit.error,
  )
  return (
    <Dialog
      title="Giả định kinh tế"
      className="outline-button"
      trigger={
        <>
          <SlidersHorizontal size={16} />
          Giả định{hasError && ' (!)'}
        </>
      }
      headerExtra={<DraftResults project={project} selected={selected} />}
    >
      <p>
        <b>Phương án {scenario} · Giả định dùng chung cho A và B.</b> Nhập số liền, dùng dấu phẩy
        hoặc chấm cho phần thập phân. Giá và chi phí tính theo USD cố định.
      </p>
      {hasError && <p className="field-error">Ô có lỗi vẫn dùng giá trị hợp lệ gần nhất.</p>}
      {groups.map(({ title, fields }, index) => (
        <fieldset className="assumptions" key={title}>
          <legend className="eyebrow">{title}</legend>
          {fields.map(([field, label, unit]) => (
            <label key={field}>
              <span>
                {label} <small>{unit}</small>
              </span>
              <NumberField editor={editor} target={{ field }} label={`${label} (${unit})`} />
            </label>
          ))}
          {index === 0 && <CapacityNotice project={project} onReview={onReview} />}
        </fieldset>
      ))}
      <p className="hint">
        Planner tính lại ngay với số hợp lệ gần nhất. Kiểm tra trạng thái lưu ở đầu trang.
      </p>
    </Dialog>
  )
}
