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
          <label htmlFor="paste-data">Lịch 5 năm</label>
          <button type="button" onClick={() => setText(example)}>
            Thử mẫu An Sơn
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
          placeholder="Dán 4 cột từ Excel…"
          value={text}
          onChange={(event) => setText(event.target.value)}
        />
        <p id="paste-guide">
          Dán 5 dòng cách cột bằng Tab, có thể kèm tiêu đề{' '}
          <code>year, ore_t, waste_t, cu_grade_pct</code>. Nhập tấn nguyên liền chữ số. 0,65 hoặc
          0.65 nghĩa là 0,65% Cu.
        </p>
      </div>
      <div className="paste-preview">
        <h3>Xem trước · Phương án {scenario}</h3>
        <div id="paste-feedback" aria-live="polite">
          {errors.length > 0 && (
            <ul className="paste-errors">
              {errors.map((error) => (
                <li key={error}>{error}</li>
              ))}
            </ul>
          )}
          {!text && <p>Năm · Quặng (t) · Đất đá (t) · Hàm lượng Cu (%)</p>}
          {schedule && preview && warnings && (
            <>
              <table aria-label={`Lịch mới của phương án ${scenario}`}>
                <thead>
                  <tr>
                    <th scope="col">Năm</th>
                    <th scope="col">Quặng (t)</th>
                    <th scope="col">Đất đá (t)</th>
                    <th scope="col">Cu (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {schedule.map((row) => (
                    <tr key={row.year}>
                      <th scope="row">{row.year}</th>
                      <td>{number(row.ore_t)}</td>
                      <td>{number(row.waste_t)}</td>
                      <td>
                        {row.cu_grade_pct.toLocaleString('vi-VN', {
                          minimumFractionDigits: 2,
                          maximumFractionDigits: 20,
                        })}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              <div className="paste-result">
                NPV trước thuế <b>{number(preview.npvUsd, 2)} USD</b>
              </div>
              {warnings.length ? (
                <div className="paste-warnings">
                  <b>
                    <TriangleAlert size={16} /> Vượt công suất · Chỉ để tham khảo
                  </b>
                  {warnings.map((w) => (
                    <div key={w.year + w.type}>{violationLabel(w)}</div>
                  ))}
                </div>
              ) : (
                <p>Cả 5 năm đều đạt công suất mỏ và tuyển.</p>
              )}
            </>
          )}
        </div>
      </div>
      <div className="paste-actions">
        <p>
          Chỉ thay lịch {scenario}, giữ giả định chung.{' '}
          {scenario === 'B' && 'Đặt lại lần chuyển về 0 tấn. '}Có thể hoàn tác một lần.
        </p>
        <button type="submit">Hủy</button>
        <button
          type="submit"
          className="primary-button"
          disabled={!schedule}
          onClick={() => schedule && apply(schedule)}
        >
          Áp dụng cho {scenario}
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
      title={`Dán từ Excel · ${props.scenario}`}
      trigger={
        <>
          <ClipboardPaste size={17} />
          Dán từ Excel
        </>
      }
    >
      <PasteForm {...props} />
    </Dialog>
  )
}
