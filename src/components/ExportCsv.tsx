import { useState } from 'react'
import { Download, TriangleAlert } from 'lucide-react'
import { projectCsv, sourceLabel, type Decimal, type Report } from '../data/export'
import { money, percent, tonnes } from './format'
import { Dialog } from './shared'
import './export.css'

function download(report: Report, decimal: Decimal, filename: string) {
  const blob = new Blob([projectCsv(report, decimal)], { type: 'text/csv;charset=utf-8' })
  const link = document.createElement('a')
  link.href = URL.createObjectURL(blob)
  link.download = filename
  link.click()
  // Give the browser time to start reading the blob after the click.
  window.setTimeout(() => URL.revokeObjectURL(link.href), 30_000)
}

function ExportForm({ report }: { report: Report }) {
  const [decimal, setDecimal] = useState<Decimal>('.')
  const { a, comparison, imported } = report
  const filename = `miningly-${comparison ? 'ab' : 'a'}-5y-decimal-${decimal === ',' ? 'comma' : 'point'}.csv`
  const plans = [{ name: 'A', project: a, source: imported.A }]
  if (comparison) plans.push({ name: 'B', project: comparison.b, source: imported.B })
  const warnings = plans.flatMap(({ name, project }) =>
    project.capacityViolations.map(
      ({ year, type, excessT }) =>
        `${name} · Year ${year} · ${type === 'mining' ? 'Mine' : 'Plant'} capacity exceeded by ${tonnes(excessT)}`,
    ),
  )
  return (
    <form
      method="dialog"
      className="export-form"
      onSubmit={() => download(report, decimal, filename)}
    >
      <p>
        This educational model exports 10 assumptions and results for Years 0–5. The CSV keeps
        unrounded values in tonnes, percentages and USD.
      </p>
      <div className="export-summary">
        <div>
          <b>Pre-tax NPV</b>
          <span>Real discount rate {percent(a.assumptions.discount_rate_pct)} per year</span>
        </div>
        {plans.map(({ name, project, source }) => (
          <div key={name}>
            <span>
              <b>{name}</b> · {sourceLabel(source)}
            </span>
            <strong>{money(project.npvUsd)}</strong>
          </div>
        ))}
        {comparison && (
          <div className="export-delta">
            <b>Change in NPV (B − A)</b>
            <strong>{money(comparison.deltaNpvUsd, true)}</strong>
          </div>
        )}
      </div>
      {warnings.length > 0 ? (
        <div className="export-warnings">
          <b>
            <TriangleAlert size={16} /> Capacity exceeded · For reference only
          </b>
          {warnings.map((w) => (
            <div key={w}>{w}</div>
          ))}
        </div>
      ) : (
        <p>Within annual capacity limits. Ore access still needs checking.</p>
      )}
      <label htmlFor="csv-decimal">Excel number format</label>
      <select
        id="csv-decimal"
        value={decimal}
        onChange={(event) => setDecimal(event.target.value === ',' ? ',' : '.')}
      >
        <option value=".">0.65 · Comma between columns</option>
        <option value=",">0,65 · Semicolon between columns</option>
      </select>
      <p>
        If Excel shows one column, go to Data → From Text/CSV. Select UTF-8 and the delimiter shown
        above.
      </p>
      <div className="export-actions">
        <code>{filename}</code>
        <button type="submit" className="primary-button">
          <Download size={17} />
          Download CSV
        </button>
      </div>
    </form>
  )
}

export function ExportCsv({ report, issues }: { report: Report; issues: string[] }) {
  return (
    <Dialog
      lazy
      lang="en"
      closeLabel="Close"
      className="outline-button export-open"
      title={report.comparison ? 'Export CSV · A and B' : 'Export CSV · A'}
      trigger={
        <>
          <Download size={17} />
          Export CSV
        </>
      }
    >
      {issues.length ? (
        <>
          <p>
            Close this dialog and correct the following entries before downloading. Results still
            use the last valid values.
          </p>
          <ul className="export-warnings">
            {issues.map((issue) => (
              <li key={issue}>{issue}</li>
            ))}
          </ul>
        </>
      ) : (
        <ExportForm report={report} />
      )}
    </Dialog>
  )
}
