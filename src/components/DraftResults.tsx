import { ArrowDownRight, TriangleAlert } from 'lucide-react'
import { reviewAction, violationLabel, type ReviewCapacity } from './capacity'
import { millions, type ProjectView } from './shared'

type Results = Pick<ProjectView, 'project' | 'selected'>

export function DraftResults({ project, selected }: Results) {
  return (
    <div className="draft-results" aria-live="polite" aria-atomic="true">
      <span>
        NPV dự án{' '}
        <strong>
          {millions(project.npvUsd)} <small>triệu USD</small>
        </strong>
      </span>
      <span>
        Dòng tiền năm {selected.year}{' '}
        <strong>
          {millions(selected.cashFlowUsd)} <small>triệu USD</small>
        </strong>
      </span>
      {project.capacityViolations.length > 0 && (
        <span className="limit-note">
          <TriangleAlert size={15} /> Vượt công suất · Chỉ tham khảo
          <span className="sr-only">
            {project.capacityViolations.map(violationLabel).join('. ')}
          </span>
        </span>
      )}
    </div>
  )
}

type NoticeProps = Pick<ProjectView, 'project'> & { onReview: ReviewCapacity }

export function CapacityNotice({ project, onReview }: NoticeProps) {
  if (!project.capacityViolations.length) return null
  return (
    <div className="capacity-notice">
      <strong>
        <TriangleAlert size={17} /> Vượt công suất
      </strong>
      <span>Giữ nguyên sản lượng. Kết quả tài chính chỉ để tham khảo.</span>
      <ul>
        {project.capacityViolations.map((violation) => (
          <li key={violation.year + violation.type}>
            <button
              aria-label={`${violationLabel(violation)}. ${reviewAction(violation)}`}
              onClick={(event) => {
                event.currentTarget.closest('dialog')?.close()
                onReview(violation)
              }}
            >
              {violationLabel(violation)} <ArrowDownRight size={16} />
            </button>
          </li>
        ))}
      </ul>
      <span>
        Chọn cảnh báo mỏ để sửa đất đá bóc, cảnh báo tuyển để sửa quặng. Mỏ tính cả quặng và đất đá.
      </span>
    </div>
  )
}
