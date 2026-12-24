import { TriangleAlert } from 'lucide-react'
import { millions, quantity, type ProjectView } from './shared'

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
        </span>
      )}
    </div>
  )
}

export function CapacityNotice({ project }: Pick<ProjectView, 'project'>) {
  if (!project.capacityViolations.length) return null
  return (
    <div className="capacity-notice" role="status">
      <strong>
        <TriangleAlert size={17} /> Vượt công suất
      </strong>
      <span>Giữ nguyên sản lượng. Kết quả tài chính chỉ để tham khảo.</span>
      <ul>
        {project.capacityViolations.map(({ year, type, excessT }) => (
          <li key={year + type}>
            Năm {year} · {type === 'mining' ? 'Mỏ' : 'Nhà máy tuyển'} vượt {quantity(excessT)} t
          </li>
        ))}
      </ul>
    </div>
  )
}
