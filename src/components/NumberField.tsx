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
  onFocus?: () => void
}

export function NumberField({ editor, target, label, onFocus }: NumberFieldProps) {
  const [focused, setFocused] = useState(false)
  const errorId = useId()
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
        inputMode={isTonnes(target.field) ? 'numeric' : 'decimal'}
        autoComplete="off"
        spellCheck={false}
        aria-label={label}
        aria-invalid={!!edit?.error}
        aria-describedby={edit?.error ? errorId : undefined}
        data-changed={edit?.changed || undefined}
        value={edit && (focused || edit.error) ? edit.text : formatted}
        onFocus={() => {
          setFocused(true)
          onFocus?.()
        }}
        onBlur={() => setFocused(false)}
        onChange={(event) => editor.onEdit(target, event.currentTarget.value)}
        onKeyDown={(event) => {
          if (event.key === 'Enter' && !edit?.error) event.currentTarget.blur()
        }}
      />
      {edit?.error && (
        <span className="field-error" role="alert" id={errorId}>
          {edit.error}
        </span>
      )}
    </span>
  )
}
