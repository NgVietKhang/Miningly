import { fieldText } from './format'
import { useState } from 'react'
import { ClipboardPaste, TriangleAlert } from 'lucide-react'
import csv from '../../examples/miningly-cu-5y.csv?raw'
import { parsePaste } from '../data/paste'
import { calculateProject } from '../domain/production'
import type { AnnualPlan, MineProject } from '../domain/project'
import { violationLabel } from './capacity'
import { Dialog, number } from './shared'
import './paste.css'

const example = csv.trim().replaceAll(',', '\t')

interface Props {
  scenario: 'A' | 'B'
  inputs: MineProject
  apply: (schedule: AnnualPlan[]) => void
}

function PasteForm({ scenario, inputs, apply }: Props) {
  const [text, setText] = useState('')
  const { schedule, errors } = text ? parsePaste(text) : { errors: [] }
  const preview = schedule && calculateProject({ ...inputs, schedule })
  const warnings = preview?.capacityViolations
  return (
    <form method="dialog" className="paste-form">
      <div className="paste-entry">
        <div className="paste-label">
          <label htmlFor="paste-data">Five-year schedule</label>
          <button type="button" onClick={() => setText(example)}>
            Try the An Son sample
          </button>
        </div>
        <textarea
          id="paste-data"
          autoFocus
          autoComplete="off"
          spellCheck={false}
          wrap="off"
          aria-describedby="paste-guide paste-feedback"
          aria-invalid={errors.length > 0}
          placeholder="Paste four columns from Excel…"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <p id="paste-guide">
          Paste five tab-separated rows. You can include the header{' '}
          <code>year, ore_t, waste_t, cu_grade_pct</code>. Enter whole tonnes using digits only.
          Both 0.65 and 0,65 mean 0.65% Cu.
        </p>
      </div>
      <div className="paste-preview">
        <h3>Preview · Scenario {scenario}</h3>
        <div id="paste-feedback" aria-live="polite">
          {errors.length > 0 && (
            <ul className="paste-errors">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}
          {!text && <p>Year · Ore mined (t) · Waste stripped (t) · Copper grade (% Cu)</p>}
          {schedule && preview && warnings && (
            <>
              <table aria-label={`New schedule for Scenario ${scenario}`}>
                <thead>
                  <tr>
                    <th scope="col">Year</th>
                    <th scope="col">Ore (t)</th>
                    <th scope="col">Waste (t)</th>
                    <th scope="col">Cu (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((row) => (
                    <tr key={row.year}>
                      <th scope="row">{row.year}</th>
                      <td>{number(row.ore_t)}</td>
                      <td>{number(row.waste_t)}</td>
                      <td>{fieldText(row.cu_grade_pct, false, undefined, 2)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="paste-result">
                Pre-tax NPV <b>{number(preview.npvUsd, 2)} USD</b>
              </div>
              {warnings.length ? (
                <div className="paste-warnings">
                  <b>
                    <TriangleAlert size={16} /> Capacity exceeded · For reference only
                  </b>
                  {warnings.map((w) => (
                    <div key={w.year + w.type}>{violationLabel(w)}</div>
                  ))}
                </div>
              ) : (
                <p>Within annual capacity limits for all five years.</p>
              )}
            </>
          )}
        </div>
      </div>
      <div className="paste-actions">
        <p>
          Replace only schedule {scenario} and keep the shared assumptions.{' '}
          {scenario === 'B' && 'Reset the transfer to 0 t. '}You can undo this once.
        </p>
        <button type="submit">Cancel</button>
        <button
          type="submit"
          className="primary-button"
          disabled={!schedule}
          onClick={() => schedule && apply(schedule)}
        >
          Apply to {scenario}
        </button>
      </div>
    </form>
  )
}

export function PasteSchedule(props: Props) {
  return (
    <Dialog
      lazy
      className="outline-button paste-open"
      title={`Paste from Excel · ${props.scenario}`}
      trigger={
        <>
          <ClipboardPaste size={17} />
          Paste from Excel
        </>
      }
    >
      <PasteForm {...props} />
    </Dialog>
  )
}
