import type { ExerciseProps } from '../components/DiscountExercise'
import { useEffect, useLayoutEffect, useRef } from 'react'
import { TransferSearchDialog, type SearchReview } from '../components/TransferSearchDialog'
import { ComparisonDialog } from '../components/Comparison'
import { applyTransfer } from '../data/applyTransfer'
import { finish, record, undo } from '../data/history'
import { fieldId, type Target } from '../data/draft'
import {
  replaceSchedule,
  copyA,
  compareSchedules,
  currentDraft,
  editScenario,
} from '../data/scenarios'
import {
  Balance,
  ComparisonNotice,
  CreateAlternative,
  ScenarioBar,
  Transfer,
} from '../components/Scenarios'
import type { Trial } from '../data/timing'
import { usePlanner } from '../data/usePlanner'
import { ExportCsv } from '../components/ExportCsv'
import { exportIssues, sourceLabel } from '../data/export'
import { PasteSchedule } from '../components/PasteSchedule'
import { calculateProject } from '../domain/production'
import { CapacityNotice } from '../components/DraftResults'
import { reviewField, yearWarning, type ReviewCapacity } from '../components/capacity'
import {
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  TriangleAlert,
  Undo2,
} from 'lucide-react'
import { Link } from 'react-router'
import {
  Brand,
  formatStrippingRatio,
  millions,
  number,
  quantity,
  SampleLabel,
  type ProjectView,
} from '../components/shared'
import { MaterialIcon } from '../components/MaterialIcon'
import { Contours } from '../components/Contours'
import { Method } from '../components/Method'
import { Schedule } from '../components/Schedule'
import { PlannerChart } from '../components/PlannerChart'
import { NpvExplanation } from '../components/NpvExplanation'
import { Assumptions } from '../components/Assumptions'
import './planner.css'
import '../components/cash-flow.css'
import '../components/npv.css'
import '../components/scenarios.css'
import '../components/comparison.css'

const millionUsd = (usd: number) => `${millions(usd)} million USD`

function ProjectSummary(
  props: Pick<ProjectView, 'project' | 'selected'> & {
    hasError: boolean
    scenario: string
    exercise: ExerciseProps
    onCopy?: () => void
  },
) {
  const { project } = props
  return (
    <section
      className="project-summary"
      data-long={millions(project.npvUsd).length > 7 || undefined}
      aria-labelledby="npv-title"
    >
      <h2 id="npv-title" className="eyebrow">
        Project NPV
      </h2>
      <NpvExplanation {...props} />
      <p>
        Pre-tax <span>Discount rate {quantity(project.assumptions.discount_rate_pct)}%/year</span>
      </p>
      {project.capacityViolations.length > 0 && (
        <p className="limit-note">Capacity exceeded · NPV for reference only</p>
      )}
      {props.onCopy && <CreateAlternative onCopy={props.onCopy} />}
    </section>
  )
}

function YearSummary({ project, selected, selectYear }: ProjectView) {
  const { schedule } = project
  const warning = yearWarning(project, selected.year)

  function step(direction: -1 | 1) {
    const index = (schedule.indexOf(selected) + direction + schedule.length) % schedule.length
    selectYear(schedule[index].year)
  }
  return (
    <section
      className="year-summary"
      aria-label="Year details"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="summary-heading">
        <h2>Year {selected.year}</h2>
        <div className="year-arrows">
          <button aria-label="Previous year" onClick={() => step(-1)}>
            <ChevronLeft size={19} />
          </button>
          <button aria-label="Next year" onClick={() => step(1)}>
            <ChevronRight size={19} />
          </button>
        </div>
      </div>
      <div className="economics">
        <div className="amount">
          <span>Revenue</span>
          <strong>{millionUsd(selected.revenueUsd)}</strong>
        </div>
        <details>
          <summary className="amount">
            <span>
              Operating cost <ChevronDown size={16} />
            </span>
            <strong>{millionUsd(selected.operatingCostUsd)}</strong>
          </summary>
          <dl>
            <div>
              <dt>Mining cost</dt>
              <dd>{millionUsd(selected.miningCostUsd)}</dd>
            </div>
            <div>
              <dt>Processing cost</dt>
              <dd>{millionUsd(selected.processingCostUsd)}</dd>
            </div>
            <div>
              <dt>Fixed cost</dt>
              <dd>{millionUsd(selected.fixedCostUsd)}</dd>
            </div>
          </dl>
        </details>
        <div className="amount">
          <span>Closure cost</span>
          <strong>{millionUsd(selected.closureCostUsd)}</strong>
        </div>
        <div className="cash-flow">
          <span>Pre-tax cash flow</span>
          <strong>
            {millions(selected.cashFlowUsd)} <small>million USD</small>
          </strong>
        </div>
        {warning && (
          <p className="limit-note">
            <TriangleAlert size={15} /> Year {selected.year} cash flow is for reference only
          </p>
        )}
      </div>
    </section>
  )
}

function ProductionSummary({ selected }: Pick<ProjectView, 'selected'>) {
  return (
    <section className="output" aria-labelledby="output-title">
      <div className="yield">
        <MaterialIcon metric="cu_grade_pct" />
        <div>
          <h2 id="output-title">Recovered copper · Year {selected.year}</h2>
          <strong>
            {quantity(selected.recoveredCuT)} <small>t Cu</small>
          </strong>
        </div>
      </div>
      <dl>
        <div>
          <dt>Ore mined</dt>
          <dd>{number(selected.ore_t)} t</dd>
        </div>
        <div>
          <dt>Waste stripped</dt>
          <dd>{number(selected.waste_t)} t</dd>
        </div>
        <div>
          <dt>Total material moved</dt>
          <dd>{number(selected.movedT)} t</dd>
        </div>
        <div>
          <dt>Stripping ratio</dt>
          <dd>{formatStrippingRatio(selected.strippingRatio)}</dd>
        </div>
        <div>
          <dt>Copper grade</dt>
          <dd>{quantity(selected.cu_grade_pct, 2)}%</dd>
        </div>
        <div>
          <dt>Contained copper</dt>
          <dd>{quantity(selected.containedCuT)} t Cu</dd>
        </div>
      </dl>
    </section>
  )
}

function visibleField(name: string) {
  return Array.from(document.getElementsByName(name)).find(
    (el): el is HTMLInputElement => el instanceof HTMLInputElement && !!el.getClientRects().length,
  )
}

export function Planner({
  year,
  selectYear,
  trial,
  home,
}: Pick<ProjectView, 'selectYear'> & { year: number; trial?: Trial; home: string }) {
  const { history, setHistory, original, reset, warning, failure } = usePlanner(trial)
  const demo = trial !== undefined
  const { current: state, last } = history
  const finishEdit = () => setHistory(finish)
  useEffect(() => {
    function keepFocusVisible() {
      const active = document.activeElement
      if (!(active instanceof HTMLElement) || active === document.body) return
      // Rotating across the table breakpoint swaps the two copies of the same field.
      if (active instanceof HTMLInputElement && active.name && !active.getClientRects().length) {
        const replacement = visibleField(active.name)
        if (!replacement) return
        const { selectionStart, selectionEnd } = active
        replacement.focus({ preventScroll: true })
        // NumberField selects the raw value on focus. Restore the previous caret afterwards.
        requestAnimationFrame(() => {
          if (document.activeElement === replacement)
            replacement.setSelectionRange(selectionStart, selectionEnd)
        })
        replacement.scrollIntoView({ block: 'center', behavior: 'instant' })
      } else if (active.matches(':focus-visible')) {
        active.scrollIntoView({ block: 'nearest', behavior: 'instant' })
      }
    }
    window.addEventListener('resize', keepFocusVisible)
    return () => window.removeEventListener('resize', keepFocusVisible)
  }, [])

  useEffect(() => {
    if (!last) return
    function shortcut(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.altKey ||
        event.shiftKey ||
        !(event.metaKey || event.ctrlKey) ||
        event.key.toLowerCase() !== 'z'
      )
        return
      if (
        document.querySelector('dialog[open]') ||
        (event.target instanceof Element &&
          event.target.closest('input:not([type="range"]), textarea, select, [contenteditable]'))
      )
        return
      event.preventDefault()
      setHistory(undo)
      if (!last?.before.b && last?.restoreActive)
        document.querySelector<HTMLButtonElement>('.search-open')?.focus()
    }
    window.addEventListener('keydown', shortcut)
    return () => window.removeEventListener('keydown', shortcut)
  }, [last, setHistory])
  function returnToComparison() {
    const compare = document.querySelector<HTMLButtonElement>('.compare-open')
    compare?.focus({ preventScroll: true })
    compare?.scrollIntoView({ block: 'center', behavior: 'instant' })
  }

  const undoButton = (
    <button
      className="undo"
      disabled={!last}
      onClick={() => {
        setHistory(undo)
        // The undo button becomes disabled. Keep the next keyboard step nearby.
        if (state.b && !last?.before.b)
          document.querySelector<HTMLButtonElement>('.search-open')?.focus()
        else if (state.b) returnToComparison()
        else document.getElementById('plan-title')?.focus()
      }}
      title={last ? 'Undo · ' + last.label + ' (Ctrl/⌘ + Z)' : 'No edits yet'}
      aria-description={last?.label}
    >
      <Undo2 size={16} /> Undo
    </button>
  )
  const { a, b, active } = state
  const draft = currentDraft(state)
  const comparison = b && compareSchedules(a.inputs, b)
  const calculated = comparison
    ? active === 'A'
      ? comparison.a
      : comparison.b
    : calculateProject(a.inputs)
  const imported = state.imported[active]
  const project = imported ? { ...calculated, name: 'Your project' } : calculated
  const selected = project.schedule.find((plan) => plan.year === year) ?? project.schedule[0]
  const props = { project, selected, selectYear, scenario: active }
  const pendingField = useRef<Target | 'transfer' | null>(null)
  const reviewCapacity: ReviewCapacity = (violation) => {
    pendingField.current = { year: violation.year, field: reviewField(violation) }
    selectYear(violation.year)
  }

  // The mobile editor renders only the selected year. Wait for the URL change
  // and let the responsive layout determine which copy of the input is visible.
  useLayoutEffect(() => {
    const target = pendingField.current
    if (target === 'transfer' && active !== 'B') return
    if (target !== 'transfer' && target?.year !== selected.year) return
    pendingField.current = null
    const input =
      target === 'transfer'
        ? document.querySelector<HTMLInputElement>('.transfer-input input')
        : visibleField(fieldId(target))
    input?.focus({ preventScroll: true })
    input?.scrollIntoView({ block: 'center', behavior: 'instant' })
  })
  const edits = Object.values(draft.edits)
  const hasError = edits.some((edit) => edit.error) || (active === 'B' && !!b?.error)
  const issues = exportIssues(state)
  const comparisonError = issues.length > 0
  const copy = () =>
    setHistory(b ? record(history, copyA(state), 'Reset B to A') : { current: copyA(state) })
  const select = (active: 'A' | 'B') =>
    setHistory((h) => ({ ...h, current: { ...h.current, active } }))
  const reviewSearch: SearchReview = (scenario, target) => {
    if (target !== 'transfer' && target.year === undefined) {
      document.querySelector<HTMLButtonElement>('.assumptions-open')?.click()
      const input = visibleField(fieldId(target))
      input?.focus({ preventScroll: true })
      input?.scrollIntoView({ block: 'center', behavior: 'instant' })
      return
    }
    pendingField.current = target
    select(scenario)
    if (target !== 'transfer') selectYear(target.year)
  }
  const editor = {
    draft,
    onEdit(target: Target, text: string) {
      const label = target.year ? `Schedule ${active} · Year ${target.year}` : 'Shared assumptions'
      setHistory((h) => record(h, editScenario(h.current, target, text), label, fieldId(target)))
    },
  }
  return (
    <div
      className="planner"
      onFocusCapture={({ target }) => {
        // With pinch zoom, Tab can leave part of a warning outside the visual viewport.
        const viewport = window.visualViewport
        if (!viewport || viewport.scale <= 1 || !target.matches(':focus-visible')) return
        const { left, right } = target.getBoundingClientRect()
        if (left < viewport.offsetLeft || right > viewport.offsetLeft + viewport.width)
          target.scrollIntoView({ block: 'nearest', inline: 'center', behavior: 'instant' })
      }}
      onBlurCapture={(event) => {
        const { target, relatedTarget } = event
        if (
          target instanceof HTMLInputElement &&
          target.name &&
          relatedTarget instanceof HTMLInputElement &&
          target.name === relatedTarget.name
        )
          return
        finishEdit()
      }}
    >
      <title>{`${demo ? 'Sample Planner' : 'Planner'} · ${sourceLabel(imported)} | Miningly`}</title>
      <header className="planner-header">
        <Contours />
        <div className="container">
          <div className="planner-nav">
            <Brand home={home} />
            <span className="planner-tag">Planner</span>
            <Method {...props} hasError={hasError} />
            <Assumptions {...props} editor={editor} onReview={reviewCapacity} />
          </div>
          <div className="project-head">
            <div>
              <div className="project-title">
                <h1>{project.name}</h1>
                <SampleLabel label={imported ? sourceLabel(true) : undefined} />
              </div>
              <p className="project-subtitle">
                Open-pit mine <span>·</span> 5 years <span>·</span>
                {b ? (
                  <strong>Scenario {active}</strong>
                ) : !original ? (
                  <strong>A · Edited draft</strong>
                ) : (
                  'Baseline A'
                )}
              </p>
            </div>
            <div className="project-tools">
              <div className="file-actions">
                <TransferSearchDialog
                  state={state}
                  review={reviewSearch}
                  apply={(move) => setHistory((h) => applyTransfer(h, state, move))}
                />
                <PasteSchedule
                  scenario={active}
                  inputs={a.inputs}
                  apply={(schedule) =>
                    setHistory((h) =>
                      record(h, replaceSchedule(h.current, schedule), 'Paste schedule ' + active),
                    )
                  }
                />
                <ExportCsv
                  report={{ a: comparison?.a ?? calculated, comparison, imported: state.imported }}
                  issues={issues}
                />
              </div>
              <div role="status" className="save-state">
                {demo ? (
                  <>
                    <strong>Sample · Edits are temporary.</strong> Reload to restart at{' '}
                    {number(trial)} t.
                  </>
                ) : warning ? (
                  warning +
                  ' Saving paused. Restore sample A to delete the old project and try again.'
                ) : failure ? (
                  'Not saved. ' + failure
                ) : comparisonError ? (
                  'Only the last valid values are saved.'
                ) : original ? (
                  'Autosaves as you edit'
                ) : (
                  'Saved in this browser'
                )}
              </div>
            </div>
          </div>
        </div>
      </header>
      <main className="container">
        {comparison && (
          <ScenarioBar active={active} comparison={comparison} select={select} reset={copy}>
            <ComparisonDialog
              comparison={comparison}
              year={selected.year}
              issues={issues}
              selectYear={selectYear}
              review={(scenario, year, field) => {
                pendingField.current = { year, field }
                select(scenario)
                selectYear(year)
              }}
            />
            {undoButton}
          </ScenarioBar>
        )}
        {b && comparison && active === 'B' && (
          <Transfer
            b={b}
            project={comparison.b}
            onReview={reviewCapacity}
            finishEdit={finishEdit}
            update={(b, group) =>
              setHistory((h) =>
                record(
                  h,
                  { ...h.current, b },
                  group ? 'Ore transfer' : 'Change transfer years',
                  group,
                ),
              )
            }
          />
        )}
        {comparison && <ComparisonNotice comparison={comparison} hasError={comparisonError} />}
        <div className="overview">
          <div className="financials">
            <ProjectSummary
              {...props}
              exercise={{ a: comparison?.a ?? calculated, comparison, issues }}
              hasError={hasError}
              onCopy={b ? undefined : copy}
            />
            <YearSummary {...props} />
          </div>
          <PlannerChart {...props} onReview={reviewCapacity} />
        </div>
        <ProductionSummary selected={selected} />
        <CapacityNotice project={project} onReview={reviewCapacity} />
        <Schedule
          {...props}
          editor={editor}
          balance={comparison && <Balance comparison={comparison} />}
          demo={demo}
          canReset={!original || hasError || !!warning || !!failure}
          action={
            b ? (
              <button className="back-to-comparison" onClick={returnToComparison}>
                <ArrowUp size={16} /> Back to A/B comparison
              </button>
            ) : (
              undoButton
            )
          }
          reset={reset}
        />
      </main>
      <footer className="container">
        <Link className="text-link" to={home}>
          <ArrowLeft size={17} />
          Back to home
        </Link>
        <span>
          {demo
            ? 'Leaving the sample discards edits. Your personal plan stays separate.'
            : 'This browser stores one project. Clearing site data deletes it.'}
        </span>
      </footer>
    </div>
  )
}
