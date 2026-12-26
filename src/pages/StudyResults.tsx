import { useState } from 'react'
import { navigateChoices } from '../components/choices'
import { money, percent, usd } from '../components/format'
import { SensitivityChart } from '../components/SensitivityDialog'
import { sampleProject } from '../data/sample'
import { sensitivity, type TrialRow } from '../data/sensitivity'

function Decision({ row }: { row: TrialRow }) {
  const { fixed, best, rate } = row
  const gap = fixed[0].deltaNpvUsd - fixed[1].deltaNpvUsd
  return (
    <div className="study-readout" role="status" aria-atomic="true">
      {fixed.map((move) => (
        <div key={move.fromYear}>
          Y{move.fromYear} → Y1 · Gain over A<strong>{money(move.deltaNpvUsd, true)}</strong>
        </div>
      ))}
      <div>
        {best.kind === 'unchanged' ? 'All choices tie' : `Y${best.fromYear} leads by`}
        <strong>{money(Math.abs(gap))}</strong>
      </div>
      <div>
        {best.kind === 'unchanged' ? 'Keep A' : `Choose Y${best.fromYear}`} · NPV at {percent(rate)}
        <strong>{money(best.npvUsd)}</strong>
      </div>
    </div>
  )
}

export function StudyResults() {
  const [study] = useState(() => sensitivity(sampleProject, false))
  const [rate, setRate] = useState(10)
  if (!study.ok || !study.crossing) return <p role="alert">Sample comparison unavailable.</p>
  const selected = study.rates.find((row) => row.rate === rate)!
  return (
    <>
      <SensitivityChart
        rows={study.curve}
        price={false}
        crossing={study.crossing[1]}
        selected={selected}
      />
      <section className="study-rates" aria-label="Compare discount rates">
        <div className="rate-controls">
          <h2>Real discount rate</h2>
          <div
            className="years"
            role="group"
            aria-label="Real discount rate"
            onKeyDown={navigateChoices}
          >
            {study.rates.map((row) => (
              <button
                key={row.rate}
                aria-pressed={rate === row.rate}
                onClick={() => setRate(row.rate)}
              >
                {percent(row.rate)}
              </button>
            ))}
          </div>
          <span>Chart only · Sample links open at 10%.</span>
        </div>
        <Decision row={selected} />
        <table>
          <caption>
            600,000 t to Year 1 · Pre-tax gains over A and project NPV in USD at 8,000 USD/t Cu
          </caption>
          <thead>
            <tr>
              {['Rate', 'Y4 gain', 'Y5 gain', 'Y4 minus Y5', 'Choice', 'Project NPV'].map(
                (label) => (
                  <th key={label} scope="col">
                    {label}
                  </th>
                ),
              )}
            </tr>
          </thead>
          <tbody>
            {study.rates.map(({ rate, fixed, best }) => (
              <tr key={rate}>
                <th scope="row">{percent(rate)}</th>
                {fixed.map((move) => (
                  <td key={move.fromYear}>{usd(move.deltaNpvUsd)}</td>
                ))}
                <td>{usd(fixed[0].deltaNpvUsd - fixed[1].deltaNpvUsd, true)}</td>
                <td>{best.kind === 'unchanged' ? 'Keep A' : 'Y' + best.fromYear}</td>
                <td>{usd(best.npvUsd)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  )
}
