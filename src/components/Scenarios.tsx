import { navigateChoices } from './choices'
import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { ArrowDownRight, ArrowRight, Copy, RotateCcw, TriangleAlert } from 'lucide-react'
import { changeRoute, moveOre, type Alternative, type Comparison } from '../data/scenarios'
import { money } from './format'
import { cashLabel } from './cashFlow'
import { excessLabel, reviewAction, violationLabel, type ReviewCapacity } from './capacity'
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
          A and B each have <b>{number(total.oreT)} t of ore</b> and{' '}
          <b>{quantity(total.containedCuT)} t of contained copper</b>.
        </>
      ) : (
        <strong>
          Total B − A · Ore {signed(deltaOreT, number(deltaOreT))} t · Contained copper{' '}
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
    <section className="scenario-bar" aria-label="Compare pre-tax NPV">
      <div
        className="years scenario-switch"
        onKeyDown={navigateChoices}
        role="group"
        aria-label="Choose scenario"
      >
        {(['A', 'B'] as const).map((key) => (
          <button
            key={key}
            autoFocus={key === active}
            aria-pressed={active === key}
            onClick={() => select(key)}
          >
            Scenario {key}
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
        <small>Million USD · Pre-tax</small>
        <small>{money(delta, true)}</small>
      </div>
      <div className="scenario-actions">{children}</div>
      <button className="reset" onClick={reset}>
        <RotateCcw size={15} /> Reset B to A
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
          <TriangleAlert size={16} /> {over.join(' and ')} over capacity ·{' '}
          {violations.length === 1 && violationLabel(violations[0]) + '. '}
          Comparison for reference only.
        </p>
      )}
      {hasError && (
        <p className="field-error">The comparison uses the last valid values for invalid fields.</p>
      )}
    </div>
  )
}

export function CreateAlternative({ onCopy }: { onCopy: () => void }) {
  return (
    <button className="copy-plan" onClick={onCopy}>
      <Copy size={17} /> Create B from A <span>Try an ore transfer</span>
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

// Either mark can be decimal. Only suggest consistently grouped whole tonnes.
// Validate against the source schedule before asking for confirmation.
function suggestTonnes(b: Alternative) {
  if (!b.error || !/^[1-9]\d{0,2}([.,])\d{3}(?:\1\d{3})*$/.test(b.text.trim())) return
  const corrected = moveOre(b, b.text.trim().replace(/[.,]/g, ''))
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
        aria-label={from ? 'Source year' : 'Target year'}
        value={b[field]}
        onChange={(event) => update(changeRoute(b, { ...b, [field]: Number(event.target.value) }))}
      >
        {before.map(({ year }) => (
          <option key={year} value={year} disabled={year === (from ? toYear : fromYear)}>
            Year {year}
          </option>
        ))}
      </select>
    )
  }
  return (
    <section className="transfer" aria-label="Ore transfer in B">
      <fieldset disabled={blocked}>
        <legend className="sr-only">Ore transfer in B</legend>
        <div className="transfer-route">
          <b>Ore transfer</b>
          {yearSelect('fromYear')} <ArrowRight size={17} /> {yearSelect('toYear')}
        </div>
        <div className="transfer-track">
          <input
            aria-label="Try an ore transfer (t)"
            type="range"
            min={0}
            max={max}
            step={step}
            disabled={max === 0}
            value={slider}
            aria-valuetext={
              slider === tonnes
                ? number(slider) + ' tonnes'
                : `Tick at ${number(slider)} tonnes. Transferring ${number(tonnes)} ${tonnes === 1 ? 'tonne' : 'tonnes'}.`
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
          {slider !== tonnes && <span>Entered {number(tonnes)} t</span>}
          <span>{number(max)} t</span>
        </div>
        <label className="number-field transfer-input">
          <span>Tonnes to transfer</span>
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
            {error} Still transferring {number(tonnes)} t.
          </span>
          {correction && (
            <button
              onClick={() => {
                update(correction, 'tonnes')
                result.current?.focus()
              }}
            >
              Remove separators and transfer {number(correction.tonnes)} t
            </button>
          )}
        </div>
      )}
      <div
        ref={result}
        className="transfer-capacity"
        role="group"
        aria-label={`B capacity in Year ${toYear}`}
        aria-live="polite"
        aria-atomic="true"
        tabIndex={-1}
      >
        <b>Year {toYear}</b>
        {usage.map(({ type, marginT }) => {
          const label = type === 'mining' ? 'Mine' : 'Plant'
          const violation = project.capacityViolations.find(
            (v) => v.type === type && v.year === toYear,
          )
          return violation ? (
            <button
              key={type}
              onClick={() => onReview(violation)}
              aria-description={reviewAction(violation)}
            >
              {excessLabel(violation)} <ArrowDownRight size={16} />
            </button>
          ) : (
            <span key={type}>
              {label}{' '}
              {marginT === 0 ? (
                <strong>at capacity</strong>
              ) : (
                `has ${quantity(marginT)} t remaining`
              )}
            </span>
          )
        })}
        <span id="transfer-limit">
          {limit < 0 ? (
            'Capacity already exceeded before transfer'
          ) : (
            <>
              Transfer up to <strong>{number(limit)} t</strong> to stay within both limits
            </>
          )}
        </span>
      </div>
      <div className="transfer-help" id="transfer-hint">
        {blocked && (
          <span className="field-error">
            Correct the errors in schedule B to continue transferring ore.
          </span>
        )}
        <span>
          The source year started with {number(source.ore_t)} t. Enter digits only. Changing either
          year resets the transfer to 0 t.
        </span>
        <span>This educational model assumes a fixed waste stripping schedule.</span>
      </div>
    </section>
  )
}
