import { navigateChoices } from './choices'
import { useState } from 'react'
import type { ReviewCapacity } from './capacity'
import { CashFlowChart } from './CashFlowChart'
import { ProductionChart } from './ProductionChart'
import type { ProjectView } from './shared'

export function PlannerChart(props: ProjectView & { onReview: ReviewCapacity }) {
  const [showCash, setShowCash] = useState(false)

  return (
    <div className="chart-panel">
      <div className="chart-heading">
        <h2 id="chart-title">{showCash ? 'Pre-tax cash flow' : 'Mine production'}</h2>
        <div
          role="group"
          aria-label="Choose chart"
          className="years chart-switch"
          onKeyDown={navigateChoices}
        >
          <button aria-pressed={!showCash} onClick={() => setShowCash(false)}>
            Production
          </button>
          <button aria-pressed={showCash} onClick={() => setShowCash(true)}>
            Cash flow
          </button>
        </div>
      </div>
      {showCash ? <CashFlowChart {...props} /> : <ProductionChart {...props} />}
    </div>
  )
}
