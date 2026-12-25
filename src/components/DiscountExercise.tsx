import { useId, useState } from 'react'
import { ChevronDown, RotateCcw } from 'lucide-react'
import { atCent, discountTrial, type Trial } from '../data/discount'
import type { Comparison } from '../data/scenarios'
import type { CalculatedProject } from '../domain/production'
import { violationLabel } from './capacity'
import { number, quantity } from './shared'
import './discount.css'

export interface ExerciseProps {
  a: CalculatedProject
  comparison?: Comparison
  issues: string[]
}

const usd = (value: number, signed = false) =>
  (signed && value >= 0.005 ? '+' : '') + number(atCent(value), 2)

function Result({ trial, comparison }: { trial: Trial; comparison?: Comparison }) {
  const { referenceRate, base, alternative, zero } = trial
  if (!comparison || !alternative)
    return (
      <div>
        Ở 0%, mỗi dòng tiền (CF) giữ nguyên giá trị khi quy về năm 0 (PV). Cộng cả vốn năm 0, NPV
        của A bằng tổng CF là <b>{usd(zero)} USD</b>.
      </div>
    )

  const { years, totals } = comparison
  const changed = years.filter((row) => atCent(row.cash.delta))
  const [first, last] = changed
  const timing = changed.length === 2 && !atCent(zero) && first.cash.delta * last.cash.delta < 0
  const wasteOnly =
    atCent(zero) !== 0 && totals.waste.delta !== 0 && !totals.ore.delta && !totals.copper.delta
  const deltaPV = (year: number) => {
    const pv = (plan: CalculatedProject) =>
      plan.schedule.find((row) => row.year === year)!.presentValueUsd
    return usd(pv(alternative) - pv(base), true)
  }
  return (
    <>
      <div>
        Ở 0%, PV từng năm bằng dòng tiền (CF). <b>ΔNPV = tổng CF của B − tổng CF của A.</b>{' '}
        {atCent(zero)
          ? 'Hai tổng khác nhau nên chênh lệch vẫn còn.'
          : 'Hai tổng bằng nhau đến cent nên hai NPV bằng nhau ở mức này.'}
      </div>
      {timing && (
        <div>
          Dòng tiền của B tăng {usd(Math.abs(first.cash.delta))} USD ở năm{' '}
          {first.cash.delta > 0 ? first.year : last.year} và giảm đúng khoản đó ở năm{' '}
          {first.cash.delta < 0 ? first.year : last.year}. Ở {quantity(referenceRate)}%/năm, chênh
          lệch PV năm {first.year} và {last.year} lần lượt là {deltaPV(first.year)} và{' '}
          {deltaPV(last.year)} USD. Khoản thu sớm có giá trị hiện tại cao hơn.
        </div>
      )}
      {wasteOnly && (
        <div>
          Tổng quặng và Cu chứa giữ nguyên. B bóc {totals.waste.delta < 0 ? 'ít' : 'nhiều'} hơn{' '}
          {quantity(Math.abs(totals.waste.delta))} t đất đá. Với giá khai thác{' '}
          {quantity(base.assumptions.mining_cost_usd_per_t_moved)} USD/t, chi phí khai thác{' '}
          {totals.waste.delta < 0 ? 'giảm' : 'tăng'} {usd(Math.abs(zero))} USD.
        </div>
      )}
      <small>
        Giữ nguyên hoặc giảm lượng bóc chưa chắc đủ để tiếp cận quặng. Cần kiểm tra trình tự khai
        thác.
      </small>
    </>
  )
}

function Exercise({ a, comparison, issues }: ExerciseProps) {
  const [prediction, setPrediction] = useState<number>()
  const [revealed, setRevealed] = useState(false)
  const group = useId()
  const trial = discountTrial(a, comparison)
  const { referenceRate, base, alternative, before, zero, answer } = trial
  const rate = quantity(referenceRate) + '%'
  const choices = comparison
    ? ['B thấp hơn', 'Bằng nhau', 'B cao hơn']
    : ['Giảm', 'Không đổi', 'Tăng']
  const warnings = [
    ...a.capacityViolations.map((v) => 'A · ' + violationLabel(v)),
    ...(alternative?.capacityViolations.map((v) => 'B · ' + violationLabel(v)) ?? []),
  ]
  return (
    <div className="discount-trial">
      <div>
        Bài tập giữ nguyên dự án và CSV ở mức {quantity(a.assumptions.discount_rate_pct)}%/năm.
        {!a.assumptions.discount_rate_pct && ' Dùng 10% làm mốc minh họa.'}
      </div>
      {issues.length > 0 && (
        <div className="field-error">
          Dùng giá trị hợp lệ gần nhất của ô có lỗi · {issues.join(', ')}.
        </div>
      )}
      {warnings.length > 0 && (
        <div className="limit-note">Vượt công suất · Chỉ để tham khảo. {warnings.join('. ')}.</div>
      )}
      <table>
        <caption>NPV trước thuế · USD</caption>
        <thead>
          <tr>
            <th scope="col">Lịch</th>
            <th scope="col">{rate}/năm</th>
            <th scope="col">0%/năm</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <th scope="row">A</th>
            <td>{usd(base.npvUsd)}</td>
            <td>{revealed ? usd(base.totalCashFlowUsd) : '?'}</td>
          </tr>
          {alternative && (
            <tr>
              <th scope="row">B</th>
              <td>{usd(alternative.npvUsd)}</td>
              <td>{revealed ? usd(alternative.totalCashFlowUsd) : '?'}</td>
            </tr>
          )}
        </tbody>
        {comparison && (
          <tfoot>
            <tr>
              <th scope="row">B − A</th>
              <td>{usd(before, true)}</td>
              <td>{revealed ? usd(zero, true) : '?'}</td>
            </tr>
          </tfoot>
        )}
      </table>
      <fieldset disabled={revealed}>
        <legend>
          {comparison
            ? 'Ở 0%, NPV của B so với A thế nào?'
            : 'Ở 0%, NPV của A thay đổi thế nào so với mức ' + rate + '?'}
        </legend>
        <div>
          {choices.map((label, index) => (
            <label key={label}>
              <input
                type="radio"
                name={group}
                checked={prediction === index - 1}
                onChange={() => setPrediction(index - 1)}
              />
              {label}
            </label>
          ))}
        </div>
      </fieldset>
      <button
        className="trial-action"
        disabled={prediction === undefined}
        onClick={() => setRevealed(!revealed)}
      >
        {revealed ? (
          <>
            <RotateCcw size={16} />
            {a.assumptions.discount_rate_pct ? 'Quay lại mức ' + rate : 'Thử lại'}
          </>
        ) : (
          'Thử chiết khấu 0%'
        )}
      </button>
      <div role="status">
        {revealed && (
          <>
            <b>
              {prediction === answer ? 'Bạn đoán đúng.' : 'Kết quả khác dự đoán.'}{' '}
              {comparison ? 'B − A' : 'NPV A'} ở 0% là {usd(zero, !!comparison)} USD.
            </b>
            <Result trial={trial} comparison={comparison} />
          </>
        )}
      </div>
      {!comparison && (
        <small>
          Để so sánh hai lịch, đóng ngăn, chọn <b>Tạo B từ A</b> rồi thử chuyển quặng. Với mẫu An
          Sơn, chuyển 400.000 tấn từ năm 4 lên năm 1.
        </small>
      )}
    </div>
  )
}

export function DiscountExercise(props: ExerciseProps) {
  const [open, setOpen] = useState(false)
  return (
    <div className="discount">
      <button className="trial-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        Bài tập · Chiết khấu 0% <ChevronDown size={18} />
      </button>
      {open && <Exercise {...props} />}
    </div>
  )
}
