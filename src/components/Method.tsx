import { capacityUsage } from '../domain/production'
import { tonnes } from './format'
import { utilization } from './capacity'
import { BookOpen } from 'lucide-react'
import { Dialog, formatStrippingRatio, number, quantity, type ProjectView } from './shared'

export function Method({
  project,
  selected,
  scenario,
  hasError,
}: Pick<ProjectView, 'selected' | 'project'> & { scenario?: string; hasError?: boolean }) {
  const { assumptions } = project
  const ore = quantity(selected.ore_t)
  const waste = quantity(selected.waste_t)
  const grade = quantity(selected.cu_grade_pct, 2)
  const moved = quantity(selected.movedT)
  const recovered = quantity(selected.recoveredCuT)
  const recovery = quantity(assumptions.cu_recovery_pct)
  const price = quantity(assumptions.cu_price_usd_per_t)
  const miningRate = quantity(assumptions.mining_cost_usd_per_t_moved)
  const processingRate = quantity(assumptions.processing_cost_usd_per_t_ore)
  const mining = quantity(selected.miningCostUsd)
  const processing = quantity(selected.processingCostUsd)
  const fixed = quantity(selected.fixedCostUsd)
  const revenue = quantity(selected.revenueUsd)
  const operating = quantity(selected.operatingCostUsd)

  return (
    <Dialog
      className="method-link"
      title={`Calculations · Year ${selected.year}`}
      trigger={
        <>
          <BookOpen size={17} />
          Calculations
        </>
      }
    >
      <p>
        {project.name}
        {scenario ? ' · Scenario ' + scenario : ' · Synthetic data'} · Metric tonnes (t) and USD.
      </p>
      {hasError && <p className="field-error">Invalid fields use their last valid values.</p>}
      {project.capacityViolations.length > 0 && (
        <p className="limit-note">Capacity exceeded. Financial results are for reference only.</p>
      )}
      <div className="method-columns">
        <div>
          <h3>Total material moved</h3>
          <p>Add ore mined and waste stripped. Only ore goes to the plant.</p>
          <p className="formula">
            {ore} + {waste} = <b>{moved} t</b>
          </p>
          <h3>Stripping ratio</h3>
          <p>Tonnes of waste stripped per tonne of ore mined.</p>
          <p className="formula">
            {selected.strippingRatio === null ? (
              <>
                <b>—</b> Undefined because no ore is mined this year.
              </>
            ) : (
              <>
                {waste} ÷ {ore} ≈ <b>{formatStrippingRatio(selected.strippingRatio)}</b>
              </>
            )}
          </p>
          <h3>Contained and recovered copper</h3>
          <p>
            Copper grade is the percentage of copper in the ore by mass. Multiply contained copper
            by the recovery rate of {recovery}% to find how much copper the plant recovers.
          </p>
          <p className="formula">
            {ore} × {grade}% = <b>{quantity(selected.containedCuT)} t Cu</b>
            <br />
            {ore} × {grade}% × {recovery}% = <b>{recovered} t Cu</b>
          </p>
          <h3>Revenue</h3>
          <p>
            All recovered copper sells for <span>{price} USD/t Cu</span>.
          </p>
          <p className="formula">
            {recovered} × {price} = <b>{revenue} USD</b>
          </p>
        </div>
        <div>
          <h3>Mine capacity and plant capacity</h3>
          <p>
            Mine capacity covers ore and waste. Plant capacity covers ore alone. Divide each annual
            tonnage by its limit (t/year) to find capacity use. Exactly 100% is within the limit.
          </p>
          {capacityUsage(selected, assumptions).map(({ type, usedT, limitT, usedPct, marginT }) => (
            <p className="formula" key={type}>
              <b>{type === 'mining' ? 'Mine' : 'Plant'}</b> ·{' '}
              {marginT === 0
                ? 'At capacity'
                : (marginT < 0 ? 'Over by ' : 'Remaining ') + tonnes(Math.abs(marginT))}
              <br />
              {quantity(usedT)} ÷ {quantity(limitT, 0, 20)} → <b>{utilization(usedPct)}</b>
            </p>
          ))}

          <h3>Operating cost</h3>
          <p>
            Add mining, processing and fixed costs. Fixed costs still apply in years with no ore.
          </p>
          <div className="cost-formulas">
            <p>
              Mining cost · {miningRate} USD/t moved
              <br />
              {moved} × {miningRate} = <b>{mining} USD</b>
            </p>
            <p>
              Processing cost · {processingRate} USD/t ore
              <br />
              {ore} × {processingRate} = <b>{processing} USD</b>
            </p>
            <p>
              Fixed cost · <b>{fixed} USD/year</b>
            </p>
            <p className="formula">
              {mining} + {processing} + {fixed} = <b>{operating} USD</b>
            </p>
          </div>
        </div>
        <div>
          <h3>Pre-tax cash flow · Year {selected.year}</h3>
          <p>
            Subtract operating cost from revenue to get cash flow (CF).
            {selected.closureCostUsd > 0 && ' Also deduct closure cost at the end of this year.'}
          </p>
          <p className="formula">
            {revenue} − {operating}
            {selected.closureCostUsd > 0 && ` − ${quantity(selected.closureCostUsd)}`} ={' '}
            <b>{quantity(selected.cashFlowUsd)} USD</b>
          </p>
          <h3>Present value (PV)</h3>
          <p>What is the cash flow at the end of Year {selected.year} worth in Year 0?</p>
          <p className="formula">
            {quantity(selected.cashFlowUsd)} ÷ (1 + {quantity(assumptions.discount_rate_pct)}%)
            <sup>{selected.year}</sup> ≈ <b>{number(selected.presentValueUsd, 2)} USD</b>
          </p>
        </div>
        <div>
          <h3>Pre-tax net present value (NPV)</h3>
          <p>
            Discount cash flows to Year 0 at {quantity(assumptions.discount_rate_pct)}%/year. Add
            the PVs for Years 1–5 and subtract the initial capital expenditure of{' '}
            {quantity(assumptions.initial_capex_usd)} USD.
          </p>
          <p className="formula">
            Pre-tax NPV ≈ <b>{number(project.npvUsd, 2)} USD</b>
          </p>
        </div>
      </div>
      <p className="hint">
        Calculations use unrounded values. Operating cost excludes initial capital expenditure and
        closure cost. An Son uses synthetic data. Meeting capacity limits does not guarantee that
        the stripping schedule gives access to the ore.
      </p>
    </Dialog>
  )
}
