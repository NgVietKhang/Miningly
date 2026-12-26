import { ArrowDownRight, TriangleAlert } from 'lucide-react'
import { reviewAction, violationLabel, type ReviewCapacity } from './capacity'
import { millions, type ProjectView } from './shared'

type Results = Pick<ProjectView, 'project' | 'selected'>

export function DraftResults({ project, selected }: Results) {
  return (
    <div className="draft-results" aria-live="polite" aria-atomic="true">
      <span>
        Project NPV{' '}
        <strong>
          {millions(project.npvUsd)} <small>million USD</small>
        </strong>
      </span>
      <span>
        Cash flow for Year {selected.year}{' '}
        <strong>
          {millions(selected.cashFlowUsd)} <small>million USD</small>
        </strong>
      </span>
      {project.capacityViolations.length > 0 && (
        <span className="limit-note">
          <TriangleAlert size={15} /> Capacity exceeded · For reference only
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
        <TriangleAlert size={17} /> Capacity exceeded
      </strong>
      <span>Production is unchanged. Financial results are for reference only.</span>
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
        Select a mine warning to edit waste or a plant warning to edit ore. Mine capacity covers
        both ore and waste.
      </span>
    </div>
  )
}
