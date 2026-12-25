import { SlidersHorizontal } from 'lucide-react'
import { assumptionGroups } from '../data/assumptions'
import type { ReviewCapacity } from './capacity'
import { DraftResults, CapacityNotice } from './DraftResults'
import { NumberField, type Editor } from './NumberField'
import { Dialog, type ProjectView } from './shared'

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
      {assumptionGroups.map(({ title, fields }, index) => (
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
