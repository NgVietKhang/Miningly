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
      title="Economic assumptions"
      className="outline-button assumptions-open"
      trigger={
        <>
          <SlidersHorizontal size={16} />
          Assumptions{hasError && ' (!)'}
        </>
      }
      headerExtra={<DraftResults project={project} selected={selected} />}
    >
      <p>
        <b>Scenario {scenario} · A and B share these assumptions.</b> Enter numbers without
        grouping. Use a decimal point or comma. Prices and costs are in constant USD.
      </p>
      {hasError && <p className="field-error">Invalid fields use their last valid values.</p>}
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
        Planner recalculates with each valid entry. Check the save status at the top of the page.
      </p>
    </Dialog>
  )
}
