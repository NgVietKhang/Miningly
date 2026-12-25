import { useId, useLayoutEffect, useRef, useState } from 'react'
import { fieldId, fieldValue, isTonnes, type Draft, type Target } from '../data/draft'

export interface Editor {
  draft: Draft
  onEdit: (target: Target, text: string) => void
}

interface NumberFieldProps {
  editor: Editor
  target: Target
  label: string
  hint?: string
  onFocus?: () => void
}

export function NumberField({ editor, target, label, hint, onFocus }: NumberFieldProps) {
  const [focused, setFocused] = useState(false)
  const descriptionId = useId()
  const input = useRef<HTMLInputElement>(null)
  // Removing thousands separators changes the caret. Select after React renders the raw value.
  useLayoutEffect(() => {
    if (focused) input.current?.select()
  }, [focused])

  const edit = editor.draft.edits[fieldId(target)]
  const value = fieldValue(editor.draft.inputs, target)
  const formatted = value.toLocaleString('vi-VN', {
    minimumFractionDigits: target.field === 'cu_grade_pct' ? 2 : 0,
    maximumFractionDigits: 20,
    useGrouping: !focused,
  })

  return (
    <span className="number-field">
      <input
        ref={input}
        type="text"
        name={fieldId(target)}
        inputMode={isTonnes(target.field) ? 'numeric' : 'decimal'}
        autoComplete="off"
        spellCheck={false}
        aria-label={label}
        aria-invalid={!!edit?.error}
        aria-describedby={edit?.error || hint ? descriptionId : undefined}
        data-changed={value !== fieldValue(editor.draft.base, target) || undefined}
        value={edit && (focused || edit.error) ? edit.text : formatted}
        onFocus={() => {
          setFocused(true)
          onFocus?.()
        }}
        onBlur={() => setFocused(false)}
        onChange={(event) => editor.onEdit(target, event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !edit?.error && !event.nativeEvent.isComposing)
            event.currentTarget.blur()
        }}
      />
      {(edit?.error || hint) && (
        <span id={descriptionId}>
          {edit?.error && (
            <span className="field-error" role="alert">
              {edit.error}
            </span>
          )}
          {hint && <span className="field-hint">{hint}</span>}
        </span>
      )}
    </span>
  )
}
