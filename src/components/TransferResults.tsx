import { Fragment, useState, type KeyboardEvent } from 'react'
import { alreadyApplied, canApply, type Move } from '../data/applyTransfer'
import { sourceLabel } from '../data/export'
import type { Scenarios } from '../data/scenarios'
import { violationLabel } from './capacity'
import { Dialog } from './shared'
import { sampleProject } from '../data/sample'
import { timingSample, trials } from '../data/timing'
import {
  sourceMargin,
  tieUsd,
  type TransferCandidate,
  type TransferSearch,
} from '../domain/bestTransfer'
import { calculateProject, capacityUsage } from '../domain/production'
import type { MineProject } from '../domain/project'
import { money, percent, quantity, tonnes, usd } from './format'
import { navigateChoices } from './choices'

type Results = Extract<TransferSearch, { ok: true }>
type Pair = Move | Results['blocked'][number]
type Props = { result: Results; state: Scenarios; apply: (move: Move) => void }

const route = (p: Pick<Pair, 'fromYear' | 'toYear'>) => `Y${p.fromYear} → Y${p.toYear}`
const choice = (c: TransferCandidate) => (c.kind === 'unchanged' ? 'Keep A' : route(c))
const duration = (p: Pair) => {
  const years = Math.abs(p.fromYear - p.toYear)
  return `${years} ${years === 1 ? 'year' : 'years'} ${p.fromYear > p.toYear ? 'earlier' : 'later'}`
}

function limits(pair: Pair) {
  return pair.limiting
    .map((key) => ({ source: 'Source ore', mining: 'Mine', plant: 'Plant' })[key])
    .join(' + ')
}

function status(pair: Pair, result: Results) {
  if (!('kind' in pair)) return pair.limiting.includes('source') ? 'No ore' : 'No room'
  if (pair.tied) return pair === result.best ? 'Best · Tie' : 'Tied'
  if (pair === result.best) return 'Best'
  return pair.deltaNpvUsd > 0 ? 'Gain' : 'No gain'
}

function Decision({ result, state }: Props) {
  const project = state.a.inputs
  const { baseline, best, ranked } = result
  const next = ranked[1]
  const rate = project.assumptions.discount_rate_pct
  return (
    <>
      <p className="search-scope">
        <b>Preview · Baseline A</b> · {percent(rate)} discount rate.{' '}
        {state.b &&
          'Scenario B is excluded from the search. You can review changes before replacing it.'}
      </p>
      <div className="search-verdict">
        <div>
          <span>Best single transfer under annual capacity limits.</span>
          <strong>
            {choice(best)} · {tonnes(best.tonnes)}
          </strong>
          Pre-tax NPV {money(best.npvUsd)}
        </div>
        <div>
          <span>Change in NPV vs A</span>
          <strong>{money(best.deltaNpvUsd, true)}</strong>
          Baseline A {money(baseline.npvUsd)}
        </div>
      </div>
      {best.kind === 'transfer' && (
        <p>
          <b>
            Transfer limit{best.limiting.length > 1 && 's'} · {limits(best)}.
          </b>{' '}
          <Capacity pair={best} result={result} />
        </p>
      )}
      {next ? (
        <p>
          <b>
            {best.tied ? 'Tied' : 'Runner-up'} · {choice(next)} · {tonnes(next.tonnes)}
          </b>{' '}
          · NPV {money(next.npvUsd)} ({money(next.deltaNpvUsd, true)} vs A).{' '}
          {best.tied ? (
            <>
              {best.deltaNpvUsd === next.deltaNpvUsd
                ? 'Gap 0.00 USD.'
                : `Gap within USD ${tieUsd}.`}{' '}
              {rate === 0 && 'At 0%, timing leaves total value unchanged. '}Ties favor A, then fewer
              tonnes, earlier source and earlier target.
            </>
          ) : (
            <>
              <b>
                {best.kind === 'unchanged' ? 'A' : choice(best)} leads by{' '}
                {money(best.deltaNpvUsd - next.deltaNpvUsd)}.
              </b>{' '}
              {best.kind === 'unchanged'
                ? 'No transfer improves on A.'
                : next.kind === 'transfer' && <TradeOff first={best} second={next} />}
            </>
          )}
        </p>
      ) : (
        <p>No pair can move a whole tonne. A is the only option.</p>
      )}
      <p>Waste stripping stays fixed. Meeting both limits does not prove the ore is accessible.</p>
      <RejectedTrial project={project} best={best} />
    </>
  )
}

function TradeOff({ first, second }: { first: Move; second: Move }) {
  const higher = first.marginUsdPerT > second.marginUsdPerT ? first : second
  const lower = higher === first ? second : first
  if (
    first.toYear === second.toYear &&
    first.tonnes === second.tonnes &&
    higher.marginUsdPerT > lower.marginUsdPerT &&
    lower.marginUsdPerT > 0 &&
    lower.fromYear > higher.fromYear &&
    higher.fromYear > first.toYear
  ) {
    return (
      <>
        Y{higher.fromYear} ore contributes more per tonne ({quantity(higher.marginUsdPerT, 2)} vs{' '}
        {quantity(lower.marginUsdPerT, 2)} USD/t). Y{lower.fromYear} brings cash forward by{' '}
        {higher.fromYear + 1 === lower.fromYear
          ? 'one extra year'
          : `${lower.fromYear - higher.fromYear} extra years`}{' '}
        ({duration(lower)} vs {duration(higher)}).
        {higher === first
          ? ' The higher margin wins at this rate.'
          : ' The extra time wins at this rate.'}
      </>
    )
  }
  return (
    <>
      The first move shifts {quantity(first.marginUsdPerT, 2)} USD/t {duration(first)}. The second
      shifts {quantity(second.marginUsdPerT, 2)} USD/t {duration(second)}.
    </>
  )
}

// Compare the largest Home trial only on its own schedule, using the current economics.
function RejectedTrial({ project, best }: { project: MineProject; best: TransferCandidate }) {
  if (
    !project.schedule.every((row, i) => {
      const reference = sampleProject.schedule[i]
      return (
        row.year === reference.year &&
        row.ore_t === reference.ore_t &&
        row.waste_t === reference.waste_t &&
        row.cu_grade_pct === reference.cu_grade_pct
      )
    })
  )
    return null
  const { b } = timingSample(trials.at(-1)!)
  const trial = calculateProject({ ...project, schedule: b.schedule })
  if (!trial.capacityViolations.length) return null
  const target = trial.schedule.find((r) => r.year === b.toYear)!
  const margin = (t: number) => (t < 0 ? tonnes(-t) + ' over' : tonnes(t) + ' left')
  const [mine, plant] = capacityUsage(target, trial.assumptions)
  return (
    <p className="rejected-trial">
      <b>
        Reject {tonnes(b.tonnes)} · {route(b)}.
      </b>{' '}
      Y{target.year} · Mine {margin(mine.marginT)} (ore + waste), plant {margin(plant.marginT)}{' '}
      (ore).
      {trial.npvUsd > best.npvUsd ? ' The higher NPV of ' : ' NPV of '}
      {money(trial.npvUsd)} is for reference only.
    </p>
  )
}

function Capacity({ pair, result }: { pair: Pair; result: Results }) {
  const plan = 'kind' in pair ? pair : result.baseline
  const target = plan.margins.find((row) => row.year === pair.toYear)!
  function remaining(value: number) {
    if (value === 0) return 'at capacity (0 t left)'
    if (value < 1 && quantity(value) === '1') return 'less than one tonne left'
    return tonnes(value) + ' left' + (value < 1 ? ' (less than one tonne)' : '')
  }
  return (
    <>
      Y{target.year} · Mine {remaining(target.miningT)} · Plant {remaining(target.plantT)}
    </>
  )
}

function timingReason(move: Move, rate: number) {
  if (rate === 0 || move.marginUsdPerT === 0) return 'Changing the year has no effect on NPV.'
  const earlier = move.fromYear > move.toYear
  if (move.marginUsdPerT < 0) {
    const reason = earlier
      ? 'Taking the loss sooner increases its present cost.'
      : 'Deferring the loss reduces its present cost.'
    return 'The parcel costs more to move and process than it earns. ' + reason
  }
  return earlier
    ? 'Receiving the margin sooner raises its present value.'
    : 'Waiting reduces the present value of this margin.'
}

function ApplyChoice({ state, move, apply }: Props & { move: Move }) {
  const { a, b, imported } = state
  const action = 'Apply to B'
  if (alreadyApplied(state, move)) return <p>B already uses this transfer from A.</p>
  if (!b)
    return (
      <div className="apply-choice">
        Create B from A. A stays unchanged.
        <button
          className="primary-button"
          onClick={(event) => {
            event.currentTarget.closest('dialog')?.close()
            apply(move)
          }}
        >
          {action}
        </button>
      </div>
    )

  const current = calculateProject({ ...a.inputs, schedule: b.schedule })
  return (
    <div className="apply-choice">
      Preview a new B based on A.
      <Dialog
        lazy
        className="primary-button"
        title="Replace scenario B?"
        trigger={action}
        onClose={(dialog) => {
          // Rotation can hide the original trigger while the confirmation is open.
          const search = dialog.closest('.transfer-results')
          if (
            !search?.closest('dialog')?.open ||
            dialog.previousElementSibling?.getClientRects().length
          )
            return
          const buttons = search.querySelectorAll<HTMLButtonElement>('.apply-choice > button')
          Array.from(buttons)
            .find((button) => button.getClientRects().length)
            ?.focus()
        }}
      >
        <p>
          The new transfer starts from A and replaces all edits and transfers in B. A stays
          unchanged.
        </p>
        <div className="replacement-values">
          <div>
            <span>
              Current B · {sourceLabel(imported.B)}
              <small>{b.tonnes ? tonnes(b.tonnes) + ' · ' + route(b) : 'No active transfer'}</small>
            </span>
            <b>{money(current.npvUsd)}</b>
          </div>
          <div>
            <span>
              New B · {sourceLabel(imported.A)}
              <small>
                {tonnes(move.tonnes)} · {route(move)}
              </small>
            </span>
            <b>{money(move.npvUsd)}</b>
          </div>
          <div>
            <span>Change in pre-tax NPV vs current B</span>
            <b>{money(move.npvUsd - current.npvUsd, true)}</b>
          </div>
        </div>
        {current.capacityViolations.length > 0 && (
          <p className="rejected-trial">
            Current B is for reference only.{' '}
            {current.capacityViolations.map(violationLabel).join('. ')}.
          </p>
        )}
        <p>
          New B meets both annual limits. Check ore access separately. Undo is available until your
          next edit or reload.
        </p>
        <div className="replace-actions">
          <button onClick={(event) => event.currentTarget.closest('dialog')?.close()}>
            Cancel
          </button>
          <button
            className="primary-button"
            onClick={(event) => {
              const confirmation = event.currentTarget.closest('dialog')!
              confirmation.close()
              confirmation.parentElement?.closest('dialog')?.close()
              apply(move)
            }}
          >
            Replace B
          </button>
        </div>
      </Dialog>
    </div>
  )
}

function PairDetail(props: Props & { pair: Pair }) {
  const { pair, result, state } = props
  const project = state.a.inputs
  const source = project.schedule.find((r) => r.year === pair.fromYear)!
  const move = 'kind' in pair ? pair : undefined
  const amount = move?.tonnes ?? 0
  const margin = move?.marginUsdPerT ?? sourceMargin(source.cu_grade_pct, project.assumptions)
  const rate = project.assumptions.discount_rate_pct
  return (
    <section
      className="pair-detail"
      aria-label="Pair details"
      aria-live="polite"
      aria-atomic="true"
    >
      <h3>
        {route(pair)} · {tonnes(amount)}
      </h3>
      <p>
        {status(pair, result)} · {duration(pair)} · Source grade {percent(source.cu_grade_pct)} Cu
      </p>
      <dl>
        <div>
          <dt>Source ore available</dt>
          <dd>{tonnes(source.ore_t)}</dd>
        </div>
        <div>
          <dt>Contribution margin</dt>
          <dd>{quantity(margin, 2)} USD/t</dd>
        </div>
        <div>
          <dt>Cash flow shifted</dt>
          <dd>{money(amount * margin)}</dd>
        </div>
      </dl>
      <p>
        <b>
          {move ? 'Limited by' : 'Blocked by'} {limits(pair)}.
        </b>{' '}
        <Capacity pair={pair} result={result} />
      </p>
      {move ? (
        <>
          <p>{timingReason(move, rate)}</p>
          <p className="pair-equation">
            ΔNPV = {quantity(amount)} × ({quantity(margin, 2)}) × (1 / (1 + {percent(rate)})
            <sup>{pair.toYear}</sup> − 1 / (1 + {percent(rate)})<sup>{pair.fromYear}</sup>)
            <b>{money(move.deltaNpvUsd, true)}</b>
          </p>
          <p>
            Pre-tax NPV <b>{money(move.npvUsd)}</b>
          </p>
          {canApply(result, move) ? (
            <ApplyChoice {...props} move={move} />
          ) : (
            <p>
              {result.best.kind === 'unchanged'
                ? 'Keep A under the current assumptions.'
                : 'This transfer does not improve on A.'}
            </p>
          )}
        </>
      ) : (
        <p>No whole tonne can move. Keeping A gives ΔNPV {money(0)}.</p>
      )}
    </section>
  )
}

// Keep the destination column fixed when comparing different sources.
function navigateMatrix(event: KeyboardEvent<HTMLTableElement>) {
  if (event.key !== 'ArrowDown' && event.key !== 'ArrowUp') return navigateChoices(event)
  if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
  const button = event.target
  if (!(button instanceof HTMLButtonElement)) return
  const cell = button.closest('td')!
  const column = Array.from(
    event.currentTarget.querySelectorAll<HTMLButtonElement>(
      `td:nth-child(${cell.cellIndex + 1}) button`,
    ),
  )
  event.preventDefault()
  const step = event.key === 'ArrowDown' ? 1 : -1
  const next = column[(column.indexOf(button) + step + column.length) % column.length]
  next.focus()
  next.click()
}

export function TransferResults(props: Props) {
  const { result } = props
  const { ranked, blocked, baseline } = result
  const moves = ranked.filter((c): c is Move => c.kind === 'transfer')
  const pairs: Pair[] = [...moves, ...blocked]
  const [selected, setSelected] = useState(route(pairs[0]))
  const [list, setList] = useState(false)
  const current = pairs.find((p) => route(p) === selected)!
  const years = baseline.margins.map((r) => r.year)
  const detail = <PairDetail {...props} pair={current} />

  function pairButton(pair: Pair, matrix: boolean) {
    const label = status(pair, result)
    const rank = 'kind' in pair ? '#' + (ranked.indexOf(pair) + 1) : ''
    const active = selected === route(pair)
    return (
      <button
        aria-pressed={active}
        aria-description={
          matrix ? ('kind' in pair ? money(pair.deltaNpvUsd, true) : limits(pair)) : undefined
        }
        data-best={pair === result.best || undefined}
        data-blocked={!('kind' in pair) || undefined}
        onClick={(event) => {
          setSelected(route(pair))
          const button = event.currentTarget
          if (!matrix)
            requestAnimationFrame(() =>
              button.scrollIntoView({ block: 'start', behavior: 'instant' }),
            )
        }}
      >
        {matrix ? (
          <>
            {rank && <b>{rank}</b>}
            <span className="sr-only">{route(pair)} · </span>
            {label}
          </>
        ) : (
          <>
            <span>
              {rank} {route(pair)}
              <span className="sr-only"> · </span>
              <small>
                {label} · {'kind' in pair ? tonnes(pair.tonnes) : limits(pair)}
              </small>
            </span>
            <b>
              {'kind' in pair ? (
                <>
                  {usd(pair.deltaNpvUsd, true)}
                  <span className="sr-only"> USD</span>
                </>
              ) : (
                'Blocked'
              )}
            </b>
          </>
        )}
      </button>
    )
  }

  return (
    <div className="transfer-results">
      <Decision {...props} />
      <div className="pair-heading">
        <h3>Explore all {pairs.length} pairs</h3>
        <div role="group" aria-label="Pair view" onKeyDown={navigateChoices}>
          <button aria-pressed={!list} onClick={() => setList(false)}>
            Matrix
          </button>
          <button aria-pressed={list} onClick={() => setList(true)}>
            Ranked list
          </button>
        </div>
      </div>
      <p>
        {moves.length} within limits · {blocked.length} blocked. Select a pair to check its maximum
        transfer.
      </p>
      {!list && (
        <div className="pair-grid">
          <table onKeyDown={navigateMatrix}>
            <caption>
              Rows show source years. Columns show target years. Use arrow keys to compare.
            </caption>
            <thead>
              <tr>
                <th scope="col">
                  From ↓<br />
                  To →
                </th>
                {years.map((y) => (
                  <th scope="col" key={y}>
                    Y{y}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {years.map((from) => (
                <tr key={from}>
                  <th scope="row">Y{from}</th>
                  {years.map((to) => (
                    <td key={to}>
                      {from === to
                        ? 'Same year'
                        : pairButton(
                            pairs.find((p) => p.fromYear === from && p.toYear === to)!,
                            true,
                          )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {detail}
        </div>
      )}
      <div
        className="pair-list"
        data-open={list}
        onKeyDown={(event) => navigateChoices(event, true)}
      >
        <p>Source → target · Same-year moves excluded · ΔNPV vs A (USD)</p>
        {ranked.map((c, i) =>
          c.kind === 'unchanged' ? (
            <div className="keep-a" key="baseline">
              <b>
                #{i + 1} Keep A{c.tied && ' · Tied'}
              </b>
              {usd(c.deltaNpvUsd)}
            </div>
          ) : (
            <Fragment key={route(c)}>
              {pairButton(c, false)}
              {current === c && detail}
            </Fragment>
          ),
        )}
        {blocked.map((pair) => (
          <Fragment key={route(pair)}>
            {pairButton(pair, false)}
            {current === pair && detail}
          </Fragment>
        ))}
      </div>
      <p className="hint">
        The plant processes each tonne in the year it is mined. Ore keeps its source grade and uses
        one tonne of both mine and plant capacity. Its margin is recovered copper revenue less
        mining and processing costs. The change in NPV scales with tonnes, so only zero and the
        maximum need testing. Calculations and rankings use unrounded values. Options within USD{' '}
        {tieUsd} of the highest gain tie for first.
      </p>
    </div>
  )
}
