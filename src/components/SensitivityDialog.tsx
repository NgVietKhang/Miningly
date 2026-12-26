import { ChartLine } from 'lucide-react'
import { useState } from 'react'
import { sourceLabel } from '../data/export'
import { sensitivity, type TrialRow } from '../data/sensitivity'
import { tieUsd, type TransferCandidate } from '../domain/bestTransfer'
import type { MineProject } from '../domain/project'
import { navigateChoices } from './choices'
import { money, number, percent, quantity, tonnes, usd } from './format'
import { Dialog } from './shared'
import './sensitivity.css'

type Props = { project: MineProject; imported: boolean }

function choice(c: TransferCandidate) {
  return c.kind === 'unchanged' ? 'Keep A' : `Y${c.fromYear} → Y${c.toYear}`
}

function gap(row: TrialRow) {
  return row.fixed[0].deltaNpvUsd - row.fixed[1].deltaNpvUsd
}

export function SensitivityChart({
  rows,
  price,
  crossing,
  selected,
}: {
  rows: TrialRow[]
  price: boolean
  selected?: TrialRow
  crossing?: TrialRow
}) {
  const moves = rows[0].fixed
  if (!moves.length) return <p>No pair can move a whole tonne. Only A is available.</p>
  const value = (row: TrialRow) => (price ? row.price : row.rate)
  const first = value(rows[0])
  const end = rows.at(-1)!
  const x = (row: TrialRow) => 46 + (292 * (value(row) - first)) / (value(end) - first)
  const ticks = rows.filter((row) => price || row.rate % 5 === 0)
  const changes = rows.flatMap((row) => row.fixed.map((c) => c.deltaNpvUsd))
  const min = Math.min(0, ...changes)
  const max = Math.max(0, ...changes)
  const magnitude = Math.max(-min, max)
  const units = [
    [1e12, 'trillion '],
    [1e9, 'billion '],
    [1e6, 'million '],
    [1000, 'thousand '],
  ] as const
  const [scale, unit] = units.find(([size]) => magnitude >= size) ?? [1, '']
  const interval = (max - min) / scale / 3
  const step = interval > 10 ? Math.ceil(interval) : Math.ceil(interval * 10) / 10 || 1
  const low = Math.floor(min / scale / step)
  const high = Math.ceil(max / scale / step) || (low === 0 ? 1 : 0)
  const y = (gain: number) => 192 - (162 * (gain / scale / step - low)) / (high - low)
  const labels = end.fixed.map((move) => y(move.deltaNpvUsd))
  if (labels.length === 2 && Math.abs(labels[0] - labels[1]) < 32) {
    const upper = labels[0] <= labels[1] ? 0 : 1
    const middle = (labels[0] + labels[1]) / 2
    labels[upper] = middle - 16
    labels[1 - upper] = middle + 16
  }
  return (
    <figure className="sensitivity-chart">
      <figcaption>
        Fixed transfers · ΔNPV vs A ({unit}USD)
        <small>
          {moves.map((move) => choice(move) + ' · ' + tonnes(move.tonnes)).join('  /  ')}
        </small>
      </figcaption>
      <svg viewBox="0 0 438 236" aria-hidden="true">
        {Array.from({ length: high - low + 1 }, (_, i) => {
          const tick = (low + i) * step
          const height = y(tick * scale)
          return (
            <g key={i}>
              <path d={`M46 ${height}H338`} stroke={tick ? 'var(--line)' : 'var(--muted)'} />
              <text
                x="40"
                fontSize={Math.abs(tick) >= 1000 ? 11 : 14}
                y={height + 5}
                textAnchor="end"
              >
                {quantity(tick, 0, 1)}
              </text>
            </g>
          )
        })}
        {ticks.map((row) => (
          <g key={value(row)}>
            <path d={`M${x(row)} 30V192`} stroke="var(--line)" strokeDasharray="3 4" />
            <text x={x(row)} y="222" textAnchor="middle">
              {price ? number(row.price) : percent(row.rate)}
            </text>
          </g>
        ))}
        {moves.map((move, i) => {
          const color = i ? 'var(--copper-dark)' : 'var(--forest)'
          return (
            <g key={i} stroke={color}>
              <polyline
                points={rows.map((row) => x(row) + ',' + y(row.fixed[i].deltaNpvUsd)).join(' ')}
                fill="none"
                strokeWidth={i ? 3 : 4}
                strokeDasharray={i ? '7 5' : undefined}
              />
              <path
                d={`M338 ${y(end.fixed[i].deltaNpvUsd)}L354 ${labels[i]}h8`}
                fill="none"
                strokeWidth="2"
              />
              <text x="368" y={labels[i] + 5} stroke="none" fill={color} fontWeight="700">
                {choice(move)}
              </text>
            </g>
          )
        })}
        {selected && (
          <g className="selected-rate">
            <path d={`M${x(selected) - 15} 230h30`} stroke="var(--forest)" strokeWidth="2" />
            <circle
              cx={x(selected)}
              cy={y(selected.fixed[0].deltaNpvUsd)}
              r="6"
              fill="var(--paper)"
              stroke="var(--forest)"
              strokeWidth="3"
            />
            <circle
              cx={x(selected)}
              cy={y(selected.fixed[1].deltaNpvUsd)}
              r="3"
              fill="var(--copper-dark)"
            />
          </g>
        )}
        {crossing && (
          <g>
            <text x="136" y="75" textAnchor="end" fill="var(--copper-dark)" fontWeight="700">
              Y5 leads
            </text>
            <path
              d={`M131 80L${x(ticks[1])} ${y(ticks[1].fixed[1].deltaNpvUsd) - 5}`}
              stroke="var(--copper-dark)"
            />
            <text x="249" y="43" textAnchor="end" fontWeight="700">
              Y4 leads
            </text>
            <path
              d={`M236 48L${x(ticks[2])} ${y(ticks[2].fixed[0].deltaNpvUsd) - 5}`}
              stroke="var(--ink)"
            />
            <path
              d={`M${x(crossing)} 192V${y(crossing.fixed[0].deltaNpvUsd)}`}
              stroke="var(--muted)"
              strokeDasharray="4 3"
            />
            <circle
              cx={x(crossing)}
              cy={y(crossing.fixed[0].deltaNpvUsd)}
              r="5"
              fill="var(--paper)"
              stroke="var(--ink)"
              strokeWidth="2"
            />
            <text x={x(crossing) + 10} y={y(crossing.fixed[0].deltaNpvUsd) + 22}>
              ≈ {number(crossing.rate, 4)}%
            </text>
          </g>
        )}
      </svg>
    </figure>
  )
}

function ResultsTable({ rows, price }: { rows: TrialRow[]; price: boolean }) {
  const fixed = rows[0].fixed
  const axis = price ? 'USD/t Cu' : 'Rate'
  return (
    <table className="sensitivity-table">
      <caption>Pre-tax values in USD · ΔNPV compares each move with A in the same row.</caption>
      <thead>
        <tr>
          <th scope="col">{axis}</th>
          <th scope="col">A · NPV</th>
          {fixed.map((move) => (
            <th scope="col" key={choice(move)}>
              {choice(move)}
              <small>ΔNPV · {tonnes(move.tonnes)}</small>
            </th>
          ))}
          <th scope="col">
            New search<small>Best decision</small>
          </th>
          <th scope="col">
            Best · ΔNPV<small>Project NPV</small>
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ rate, price: copper, baseline, fixed, best }) => (
          <tr key={price ? copper : rate} tabIndex={0}>
            <th scope="row">
              {price ? number(copper) : percent(rate)}
              <span aria-hidden="true">{price ? ' USD/t Cu' : ' discount rate'}</span>
            </th>
            <td>
              <span aria-hidden="true">A · NPV</span>
              {usd(baseline.npvUsd)}
            </td>
            {fixed.map((move) => (
              <td key={choice(move)}>
                <span aria-hidden="true">{choice(move)} · ΔNPV</span>
                {usd(move.deltaNpvUsd, true)}
              </td>
            ))}
            <td>
              <span aria-hidden="true">New search</span>
              <b>
                {choice(best)}
                {best.tied && ' · Tie'}
              </b>
              {best.kind === 'transfer' && <small> {tonnes(best.tonnes)}</small>}
            </td>
            <td>
              <span aria-hidden="true">Best · ΔNPV</span>
              <b>{usd(best.deltaNpvUsd, true)}</b>
              <small className={best.npvUsd < 0 ? 'negative' : undefined}>
                <span aria-hidden="true">Project NPV</span>
                {usd(best.npvUsd)}
              </small>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}

function Crossover({ rows }: { rows: TrialRow[] }) {
  const [below, root, above, rounded] = rows
  return (
    <div className="crossing">
      <h3>Y5 leads at 5%. Y4 leads at 10%.</h3>
      <p>
        Y5 ore grades 0.55% Cu against 0.65% for Y4. Moving cash forward four years instead of three
        gives Y5 the edge at 5%. At 10%, Y4’s higher margin wins (31.80 vs 24.60 USD/t).
      </p>
      <p>
        <b>Y4 minus Y5 · ΔNPV</b>
      </p>
      <dl>
        {[below, above].map((row) => (
          <div key={row.rate}>
            <dt>{percent(row.rate)}</dt>
            <dd>{money(gap(row), true)}</dd>
          </div>
        ))}
      </dl>
      <details>
        <summary>Check the crossover at about {number(root.rate, 4)}%</summary>
        <p>
          With q = 1 + r and r as a fraction, remove the separate tie at 0% by dividing by q − 1.
          The positive crossing solves q³ + q² + q = 24.6 / 7.2.
        </p>
        <p>
          At the unrounded root (about {number(root.rate, 8)}%), both moves tie. Y4 wins the tie by
          earlier source year. Entering {percent(rounded.rate)} rounds the rate up slightly and
          gives Y4 a {money(gap(rounded))} lead.
        </p>
      </details>
    </div>
  )
}

function Sensitivity({ project, imported }: Props) {
  const [study] = useState(() => sensitivity(project, imported))
  const [price, setPrice] = useState(false)
  if (!study.ok)
    return (
      <p role="alert">
        Cannot compare these trials.{' '}
        {'message' in study ? study.message : 'Check the schedule and assumptions in A.'}
      </p>
    )
  const rows = price ? study.prices : study.rates
  const fixed = rows[0].fixed
  return (
    <div className="sensitivity">
      <div className="pair-heading">
        <div role="group" aria-label="Sensitivity variable" onKeyDown={navigateChoices}>
          <button aria-pressed={!price} onClick={() => setPrice(false)}>
            Discount rate
          </button>
          <button aria-pressed={price} onClick={() => setPrice(true)}>
            Copper price
          </button>
        </div>
        <b>
          {price
            ? 'Discount rate held at 10%'
            : 'Copper price held at ' + quantity(rows[0].price) + ' USD/t Cu'}
        </b>
      </div>
      <p>
        A · {sourceLabel(imported)} · What-if only. Your plans, assumptions and CSV stay unchanged.
      </p>
      <div className="sensitivity-plot">
        <SensitivityChart
          rows={price ? rows : study.curve}
          price={price}
          crossing={!price ? study.crossing?.[1] : undefined}
        />
        {study.crossing && !price ? (
          <Crossover rows={study.crossing} />
        ) : (
          <div>
            {price && study.crossing && (
              <>
                <h3>Y5 takes the lead at 9,500 USD/t Cu.</h3>
                <p>
                  At 7,200 USD/t Cu, moving ore from Y4 adds {money(rows[0].best.deltaNpvUsd)}. The
                  project still has a <b>negative NPV of {money(rows[0].best.npvUsd)}</b>.
                </p>
              </>
            )}
            {!study.crossing && fixed.length > 0 && (
              <>
                <h3>Fixed transfers at their annual limits</h3>
                <p>
                  We selected the{' '}
                  {fixed.length === 1 ? 'only feasible transfer' : 'two highest-ranked transfers'}{' '}
                  at 10% and {quantity(project.assumptions.cu_price_usd_per_t)} USD/t Cu. Their
                  routes and tonnages stay fixed across trials.
                </p>
              </>
            )}
            {price && (
              <p>
                A gain measures improvement over A. A negative NPV means discounted receipts still
                fall short of costs, including initial capital. A gain alone cannot justify
                investment.
              </p>
            )}
          </div>
        )}
      </div>
      <p>
        <b>New search</b> · Each row recalculates A and checks all 20 pairs plus keeping A.{' '}
        {price ? '' : 'At 0%, timing has no value. Keep A.'}
      </p>
      <ResultsTable rows={rows} price={price} />
      <p className="hint">
        Options within USD {tieUsd} of the highest unrounded gain tie. Prefer A, then fewer tonnes,
        earlier source and earlier target. Waste stays fixed. Check ore access separately.
      </p>
    </div>
  )
}

export function SensitivityDialog(props: Props) {
  return (
    <Dialog
      lazy
      title="When does the preferred source year change?"
      className="sensitivity-open"
      trigger={
        <>
          <ChartLine size={18} /> Test sensitivity
        </>
      }
    >
      <Sensitivity {...props} />
    </Dialog>
  )
}
