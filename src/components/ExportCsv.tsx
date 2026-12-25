import { useState } from 'react'
import { Download, TriangleAlert } from 'lucide-react'
import { projectCsv, sourceLabel, type Decimal, type Report } from '../data/export'
import { violationLabel } from './capacity'
import { Dialog, number, quantity } from './shared'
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
  const [decimal, setDecimal] = useState<Decimal>(',')
  const { a, comparison, imported } = report
  const filename = `miningly-${comparison ? 'ab' : 'a'}-5y-${decimal === ',' ? 'vi' : 'en'}.csv`
  const plans = [{ name: 'A', project: a, source: imported.A }]
  if (comparison) plans.push({ name: 'B', project: comparison.b, source: imported.B })
  const warnings = plans.flatMap(({ name, project }) =>
    project.capacityViolations.map((v) => name + ' · ' + violationLabel(v)),
  )
  return (
    <form
      method="dialog"
      className="export-form"
      onSubmit={() => download(report, decimal, filename)}
    >
      <p>
        Lịch 5 năm, 10 giả định và kết quả từ năm 0 đến năm 5. Tệp giữ số gốc theo tấn, % và USD.
      </p>
      <div className="export-summary">
        <div>
          <b>NPV trước thuế</b>
          <span>Chiết khấu {quantity(a.assumptions.discount_rate_pct)}%/năm</span>
        </div>
        {plans.map(({ name, project, source }) => (
          <div key={name}>
            <span>
              <b>{name}</b> · {sourceLabel(source)}
            </span>
            <strong>{number(project.npvUsd, 2)} USD</strong>
          </div>
        ))}
        {comparison && (
          <div className="export-delta">
            <b>B − A</b>
            <strong>
              {comparison.deltaNpvUsd >= 0.005 && '+'}
              {number(Math.abs(comparison.deltaNpvUsd) < 0.005 ? 0 : comparison.deltaNpvUsd, 2)} USD
            </strong>
          </div>
        )}
      </div>
      {warnings.length > 0 ? (
        <div className="export-warnings">
          <b>
            <TriangleAlert size={16} /> Vượt công suất · Chỉ để tham khảo
          </b>
          {warnings.map((w) => (
            <div key={w}>{w}</div>
          ))}
        </div>
      ) : (
        <p>Cả 5 năm đều đạt công suất mỏ và tuyển.</p>
      )}
      <label htmlFor="csv-decimal">Dấu thập phân trong Excel</label>
      <select
        id="csv-decimal"
        value={decimal}
        onChange={(event) => setDecimal(event.target.value === ',' ? ',' : '.')}
      >
        <option value=",">0,65 · Dấu chấm phẩy giữa các cột</option>
        <option value=".">0.65 · Dấu phẩy giữa các cột</option>
      </select>
      <p>
        Nếu Excel chỉ hiện một cột, chọn Dữ liệu → Từ văn bản/CSV rồi chọn UTF-8 và dấu tách cột ở
        trên.
      </p>
      <div className="export-actions">
        <code>{filename}</code>
        <button type="submit" className="primary-button">
          <Download size={17} />
          Tải CSV
        </button>
      </div>
    </form>
  )
}

export function ExportCsv({ report, issues }: { report: Report; issues: string[] }) {
  return (
    <Dialog
      lazy
      className="outline-button export-open"
      title={report.comparison ? 'Xuất CSV · A và B' : 'Xuất CSV · A'}
      trigger={
        <>
          <Download size={17} />
          Xuất CSV
        </>
      }
    >
      {issues.length ? (
        <>
          <p>
            Đóng ngăn và sửa lỗi ở các mục sau trước khi tải CSV. Kết quả hiện tại vẫn dùng số hợp
            lệ gần nhất.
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
