import { navigateChoices } from './choices'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDownRight, ArrowRight, Copy, RotateCcw, TriangleAlert } from 'lucide-react'
import { changeRoute, moveOre, type Alternative, type Comparison } from '../data/scenarios'
import { cashLabel } from './cashFlow'
import { reviewAction, violationLabel, type ReviewCapacity } from './capacity'
import { capacityUsage, type CalculatedProject } from '../domain/production'
import { millions, number, quantity } from './shared'

type Scenario = 'A' | 'B'

function signed(value: number, formatted: string) {
  return value > 0 ? '+' + formatted : formatted
}

export function Balance({ comparison }: { comparison: Comparison }) {
  const { total, deltaOreT, deltaCuT } = comparison
  return (
    <p className="balance" role="status">
      {deltaOreT === 0 && deltaCuT === 0 ? (
        <>
          A và B cùng có <b>{number(total.oreT)} t quặng</b> và{' '}
          <b>{quantity(total.containedCuT)} t Cu chứa</b>.
        </>
      ) : (
        <strong>
          Tổng B − A · Quặng {signed(deltaOreT, number(deltaOreT))} t · Cu chứa{' '}
          {signed(deltaCuT, quantity(deltaCuT))} t
        </strong>
      )}
    </p>
  )
}

interface Props {
  active: Scenario
  comparison: Comparison
  select: (scenario: Scenario) => void
  reset: () => void
  children: ReactNode
}

export function ScenarioBar({ active, comparison, select, reset, children }: Props) {
  const { a, b, deltaNpvUsd } = comparison
  const npvA = millions(a.npvUsd)
  const npvB = millions(b.npvUsd)
  const delta = Math.abs(deltaNpvUsd) < 0.005 ? 0 : deltaNpvUsd
  return (
    <section className="scenario-bar" aria-label="So sánh NPV trước thuế">
      <div
        className="years scenario-switch"
        onKeyDown={navigateChoices}
        role="group"
        aria-label="Chọn phương án"
      >
        {(['A', 'B'] as const).map((key) => (
          <button
            key={key}
            autoFocus={key === active}
            aria-pressed={active === key}
            onClick={() => select(key)}
          >
            Phương án {key}
          </button>
        ))}
      </div>
      <div
        className="scenario-values"
        data-long={Math.max(npvA.length, npvB.length) > 8 || undefined}
        aria-live="polite"
        aria-atomic="true"
      >
        <span>
          NPV A <b>{npvA}</b>
        </span>
        <span>
          NPV B <b>{npvB}</b>
        </span>
        <span>
          B − A <b>{cashLabel(delta)}</b>
        </span>
        <small>Triệu USD · Trước thuế</small>
        <small>{signed(delta, number(delta, 2))} USD</small>
      </div>
      <div className="scenario-actions">{children}</div>
      <button className="reset" onClick={reset}>
        <RotateCcw size={15} /> Trả B về A
      </button>
    </section>
  )
}

export function ComparisonNotice({
  comparison,
  hasError,
}: {
  comparison: Comparison
  hasError: boolean
}) {
  const { a, b } = comparison
  const over = [a.capacityViolations.length && 'A', b.capacityViolations.length && 'B'].filter(
    Boolean,
  )
  const violations = [...a.capacityViolations, ...b.capacityViolations]
  if (!over.length && !hasError) return null
  return (
    <div className="comparison-notice" role="status">
      {over.length > 0 && (
        <p className="limit-note">
          <TriangleAlert size={16} /> {over.join(' và ')} vượt công suất ·{' '}
          {violations.length === 1 && violationLabel(violations[0]) + '. '}
          Kết quả so sánh chỉ để tham khảo.
        </p>
      )}
      {hasError && (
        <p className="field-error">So sánh dùng giá trị hợp lệ gần nhất của ô có lỗi.</p>
      )}
    </div>
  )
}

export function CreateAlternative({ onCopy }: { onCopy: () => void }) {
  return (
    <button className="copy-plan" onClick={onCopy}>
      <Copy size={17} /> Tạo B từ A <span>Thử chuyển quặng</span>
    </button>
  )
}

interface TransferProps {
  b: Alternative
  project: CalculatedProject
  onReview: ReviewCapacity
  update: (b: Alternative, group?: string) => void
  finishEdit: () => void
}

// A dot can also be a decimal separator. Only offer a correction for a complete
// Vietnamese grouping, and run it through the same checks as a manual edit.
function suggestTonnes(b: Alternative) {
  if (!b.error || !/^[1-9]\d{0,2}(\.\d{3})+$/.test(b.text.trim())) return
  const corrected = moveOre(b, b.text.trim().replaceAll('.', ''))
  if (!corrected.error) return corrected
}

export function Transfer({ b, project, onReview, update, finishEdit }: TransferProps) {
  const [focused, setFocused] = useState(false)
  const input = useRef<HTMLInputElement>(null)
  useLayoutEffect(() => {
    if (focused) input.current?.select()
  }, [focused])
  const { before, fromYear, toYear, tonnes, error } = b
  const result = useRef<HTMLDivElement>(null)
  const feedback = useRef<HTMLDivElement>(null)
  const destination = project.schedule.find((row) => row.year === toYear)!
  const source = before.find((row) => row.year === fromYear)!
  const usage = capacityUsage(destination, project.assumptions)
  // Each tonne already transferred uses one tonne of both destination limits.
  // Show the total that fits from the start of this trial, not the remaining room.
  const limit = Math.min(source.ore_t, ...usage.map(({ marginT }) => tonnes + Math.floor(marginT)))
  const blocked = Object.values(b.edits).some((edit) => edit.error)
  const correction = !blocked && suggestTonnes(b)
  const step = 100_000
  const max = Math.min(800_000, Math.floor(source.ore_t / step) * step)
  const slider = Math.min(max, Math.round(tonnes / step) * step)
  function chooseTick(value: number) {
    if (value !== tonnes || error) update(moveOre(b, String(value)), 'slider')
  }

  function yearSelect(field: 'fromYear' | 'toYear') {
    const from = field === 'fromYear'
    return (
      <select
        aria-label={from ? 'Năm nguồn' : 'Năm đích'}
        value={b[field]}
        onChange={(event) => update(changeRoute(b, { ...b, [field]: Number(event.target.value) }))}
      >
        {before.map(({ year }) => (
          <option key={year} value={year} disabled={year === (from ? toYear : fromYear)}>
            Năm {year}
          </option>
        ))}
      </select>
    )
  }
  return (
    <section className="transfer" aria-label="Chuyển quặng trên B">
      <fieldset disabled={blocked}>
        <legend className="sr-only">Chuyển quặng trên B</legend>
        <div className="transfer-route">
          <b>Chuyển quặng</b>
          {yearSelect('fromYear')} <ArrowRight size={17} /> {yearSelect('toYear')}
        </div>
        <div className="transfer-track">
          <input
            aria-label="Thử chuyển quặng (t)"
            type="range"
            min={0}
            max={max}
            step={step}
            disabled={max === 0}
            value={slider}
            aria-valuetext={
              slider === tonnes
                ? number(slider) + ' tấn'
                : `Vạch ${number(slider)} tấn. Đang chuyển ${number(tonnes)} tấn.`
            }
            aria-describedby="transfer-limit"
            onPointerDown={finishEdit}
            onKeyDown={(event) => {
              if (!event.repeat) finishEdit()
              // Native range inputs emit no change when already on the requested tick.
              if ((event.key === 'Home' && slider === 0) || (event.key === 'End' && slider === max))
                chooseTick(slider)
            }}
            onPointerUp={(event) => {
              // Touching the thumb can end without a click or change event.
              if (event.isPrimary && event.button === 0)
                chooseTick(event.currentTarget.valueAsNumber)
            }}
            onChange={(event) => chooseTick(event.currentTarget.valueAsNumber)}
          />
          <span>0 t</span>
          {slider !== tonnes && <span>Đã nhập {number(tonnes)} t</span>}
          <span>{number(max)} t</span>
        </div>
        <label className="number-field transfer-input">
          <span>Số tấn chuyển</span>
          <input
            ref={input}
            inputMode="numeric"
            autoComplete="off"
            value={focused || error ? b.text : number(tonnes)}
            aria-invalid={!!error}
            aria-describedby={
              error ? 'transfer-error transfer-hint' : 'transfer-limit transfer-hint'
            }
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            onChange={(event) => update(moveOre(b, event.target.value), 'tonnes')}
            onKeyDown={(event) => {
              if (event.key !== 'Enter' || event.nativeEvent.isComposing) return
              if (error) feedback.current?.scrollIntoView({ block: 'nearest', behavior: 'instant' })
              else result.current?.focus()
            }}
          />
        </label>
      </fieldset>
      {error && (
        <div ref={feedback} className="transfer-error">
          <span id="transfer-error" className="field-error" role="alert">
            {error} Vẫn chuyển {number(tonnes)} t.
          </span>
          {correction && (
            <button
              onClick={() => {
                update(correction, 'tonnes')
                result.current?.focus()
              }}
            >
              Bỏ dấu chấm và chuyển {number(correction.tonnes)} t
            </button>
          )}
        </div>
      )}
      <div
        ref={result}
        className="transfer-capacity"
        role="group"
        aria-label={`Công suất B năm ${toYear}`}
        aria-live="polite"
        aria-atomic="true"
        tabIndex={-1}
      >
        <b>Năm {toYear}</b>
        {usage.map(({ type, marginT }) => {
          const label = type === 'mining' ? 'Mỏ' : 'Tuyển'
          const violation = project.capacityViolations.find(
            (v) => v.type === type && v.year === toYear,
          )
          return violation ? (
            <button
              key={type}
              onClick={() => onReview(violation)}
              aria-description={reviewAction(violation)}
            >
              {label} vượt {quantity(violation.excessT)} t <ArrowDownRight size={16} />
            </button>
          ) : (
            <span key={type}>
              {label} {marginT === 0 ? <strong>chạm ngưỡng</strong> : `còn ${quantity(marginT)} t`}
            </span>
          )
        })}
        <span id="transfer-limit">
          {limit < 0 ? (
            'Đã vượt công suất trước khi chuyển'
          ) : (
            <>
              Chuyển tối đa <strong>{number(limit)} t</strong> để tránh quá tải
            </>
          )}
        </span>
      </div>
      <div className="transfer-help" id="transfer-hint">
        {blocked && (
          <span className="field-error">Sửa ô lỗi trong lịch B để tiếp tục chuyển quặng.</span>
        )}
        <span>
          Nguồn ban đầu có {number(source.ore_t)} t. Nhập liền chữ số. Đổi năm nguồn hoặc đích sẽ
          đặt lại số tấn về 0.
        </span>
        <span>Giữ nguyên lịch bóc đất đá là giả định học tập.</span>
      </div>
    </section>
  )
}
