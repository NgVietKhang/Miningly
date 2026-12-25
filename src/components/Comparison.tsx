import { atCent } from '../data/discount'
import { DiscountExercise } from './DiscountExercise'
import { ArrowDownRight, TableProperties, TriangleAlert } from 'lucide-react'
import type { Comparison, Scenarios } from '../data/scenarios'
import type { PlanField } from '../data/draft'
import { reviewAction, reviewField, violationLabel } from './capacity'
import { Dialog, number, quantity } from './shared'

type Scenario = Scenarios['active']
type Metric = keyof Comparison['totals']
interface Props {
  comparison: Comparison
  year: number
  issues: string[]
  selectYear: (year: number) => void
  review: (scenario: Scenario, year: number, field: PlanField) => void
}

const labels = {
  cash: 'Dòng tiền trước thuế (CF)',
  pv: 'Giá trị hiện tại (PV)',
  ore: 'Quặng khai thác',
  waste: 'Đất đá bóc',
  copper: 'Đồng chứa',
}

function format(value: number, money: boolean, delta: boolean) {
  const sign = value < 0 ? '−' : delta && value > 0 ? '+' : ''
  const amount = Math.abs(value) / (money ? 1e6 : 1)
  if (amount && (amount < (money ? 0.005 : 1e-8) || amount >= 1e8))
    return sign + amount.toExponential(2).replace('.', ',').replace('e+', 'e')
  return sign + (money ? number(amount, 2) : quantity(amount))
}

function MetricTable({
  comparison,
  year,
  metric,
}: Pick<Props, 'comparison' | 'year'> & { metric: Metric }) {
  const { years, yearZero, totals } = comparison
  const money = metric === 'cash' || metric === 'pv'
  function cells({ a, b, delta }: Comparison['totals'][Metric]) {
    // Match the NPV strip at cent precision, including roundoff from blending.
    const change = money ? atCent(delta) : delta
    return (
      <>
        <td>{format(a, money, false)}</td>
        <td>{format(b, money, false)}</td>
        <td className={change ? 'difference' : undefined}>{format(change, money, true)}</td>
      </>
    )
  }
  return (
    <table>
      <caption>
        {labels[metric]} <small>{money ? 'triệu USD' : metric === 'copper' ? 't Cu' : 't'}</small>
      </caption>
      <thead>
        <tr>
          <th scope="col">Năm</th>
          <th scope="col">A</th>
          <th scope="col">B</th>
          <th scope="col">B − A</th>
        </tr>
      </thead>
      <tbody>
        {money && (
          <tr>
            <th scope="row">0 · Vốn</th>
            {cells(yearZero[metric])}
          </tr>
        )}
        {years.map((row) => (
          <tr key={row.year} aria-current={row.year === year || undefined}>
            <th scope="row">{row.year}</th>
            {cells(row[metric])}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">{metric === 'pv' ? 'NPV' : 'Tổng'}</th>
          {cells(totals[metric])}
        </tr>
      </tfoot>
    </table>
  )
}

function explanation({ totals, years, a }: Comparison) {
  const changes = (['ore', 'waste', 'copper'] as const)
    .filter((key) => totals[key].delta)
    .map(
      (key) =>
        labels[key] +
        ' ' +
        format(totals[key].delta, false, true) +
        (key === 'copper' ? ' t Cu' : ' t'),
    )
  if (changes.length)
    return (
      changes.join(' · ') +
      '. Tổng khối lượng đã đổi. Cần xét cả thay đổi này khi giải thích chênh lệch NPV.'
    )
  if (years.every((row) => row.ore.delta === 0 && row.waste.delta === 0 && row.copper.delta === 0))
    return 'Hai lịch có cùng lượng quặng, đất đá và đồng chứa từng năm.'
  if (a.assumptions.discount_rate_pct === 0)
    return 'Ở 0%, PV bằng dòng tiền từng năm. Đổi thời điểm thu tiền mà giữ nguyên tổng dòng tiền thì NPV không đổi.'
  const changed = years.filter((row) => atCent(row.cash.delta) !== 0)
  if (
    changed.length === 2 &&
    changed[0].cash.delta * changed[1].cash.delta < 0 &&
    Math.abs(totals.cash.delta) < 0.005
  ) {
    const [gain, loss] = changed[0].cash.delta > 0 ? changed : [changed[1], changed[0]]
    const earlier = gain.year < loss.year
    const gap = Math.abs(gain.year - loss.year)
    return `Tổng dòng tiền không đổi. B nhận ${format(gain.cash.delta, true, false)} triệu USD ${earlier ? 'sớm' : 'muộn'} hơn ${gap} năm nên khoản này chịu chiết khấu ${earlier ? 'ít' : 'nhiều'} hơn. Quy về năm 0, giá trị hiện tại tăng ${number(gain.pv.delta, 2)} USD ở năm ${gain.year} và giảm ${number(-loss.pv.delta, 2)} USD ở năm ${loss.year}.`
  }
  if (!changed.length) return 'Sản lượng phân bổ khác nhau nhưng dòng tiền từng năm không đổi.'
  return 'Tổng quặng, đất đá và đồng chứa không đổi. Chênh lệch NPV đến từ thời điểm phát sinh dòng tiền. Cùng một khoản thu, nhận càng sớm thì PV càng cao.'
}

export function ComparisonDialog({ comparison, year, selectYear, review, issues }: Props) {
  const { a, b, deltaNpvUsd, years } = comparison
  const selected = years.find((row) => row.year === year)!
  const delta = atCent(deltaNpvUsd)
  const warnings = (['A', 'B'] as const).flatMap((scenario) =>
    (scenario === 'A' ? a : b).capacityViolations.map((v) => ({ scenario, v })),
  )
  const table = (metric: Metric) => (
    <MetricTable comparison={comparison} year={year} metric={metric} />
  )
  return (
    <Dialog
      lazy
      className="compare-open"
      title="So sánh A/B theo năm"
      trigger={
        <>
          <TableProperties size={17} /> So sánh theo năm
        </>
      }
    >
      <div className="compare-summary">
        <div>
          <span>NPV trước thuế · B − A</span>
          <b>
            {delta > 0 && '+'}
            {number(delta, 2)} USD
          </b>
        </div>
        <div>
          Chiết khấu {quantity(a.assumptions.discount_rate_pct)}%/năm. {explanation(comparison)}
        </div>
      </div>
      {issues.length > 0 && (
        <p className="field-error">So sánh dùng giá trị hợp lệ gần nhất của ô có lỗi.</p>
      )}
      {warnings.length > 0 && (
        <div className="capacity-notice">
          <strong>
            <TriangleAlert size={16} /> Vượt công suất · Kết quả chỉ để tham khảo
          </strong>
          <ul>
            {warnings.map(({ scenario, v }) => (
              <li key={scenario + v.year + v.type}>
                <button
                  aria-label={scenario + ' · ' + violationLabel(v) + '. ' + reviewAction(v)}
                  onClick={(event) => {
                    event.currentTarget.closest('dialog')?.close()
                    review(scenario, v.year, reviewField(v))
                  }}
                >
                  {scenario} · {violationLabel(v)} <ArrowDownRight size={16} />
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
      <DiscountExercise a={a} comparison={comparison} issues={issues} />
      <div className="compare-review">
        <select
          aria-label="Năm đối chiếu"
          value={year}
          onChange={(event) => selectYear(Number(event.target.value))}
        >
          {years.map((row) => (
            <option key={row.year} value={row.year}>
              Năm {row.year}
            </option>
          ))}
        </select>
        {(['A', 'B'] as const).map((scenario) => (
          <button
            key={scenario}
            aria-label={`Xem ${scenario} năm ${year}`}
            onClick={(event) => {
              event.currentTarget.closest('dialog')?.close()
              review(scenario, year, 'ore_t')
            }}
          >
            Xem {scenario} <ArrowDownRight size={15} />
          </button>
        ))}
      </div>
      <div className="compare-equation">
        <b>Năm {year} · B − A</b> là phần tăng (+) hoặc giảm (−) so với A. Dòng tiền chênh lệch{' '}
        {format(atCent(selected.cash.delta), true, true)} triệu USD. Chia cho (1 +{' '}
        {quantity(a.assumptions.discount_rate_pct)}%)<sup>{year}</sup> được chênh lệch PV{' '}
        {format(atCent(selected.pv.delta), true, true)} triệu USD.
      </div>
      <div className="compare-tables">
        {table('cash')}
        {table('pv')}
      </div>
      <p className="compare-note">
        <b>
          NPV A {number(a.npvUsd, 2)} USD · NPV B {number(b.npvUsd, 2)} USD
        </b>{' '}
        <span>Chênh lệch NPV bằng tổng chênh lệch PV năm 0–5, tính trước khi làm tròn.</span>
      </p>
      <div className="compare-tables materials">
        {table('ore')}
        {table('waste')}
        {table('copper')}
      </div>
    </Dialog>
  )
}
