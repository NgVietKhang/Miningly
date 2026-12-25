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
        <h2 id="chart-title">{showCash ? 'Dòng tiền trước thuế' : 'Sản lượng khai thác'}</h2>
        <div
          role="group"
          aria-label="Chọn biểu đồ"
          className="years chart-switch"
          onKeyDown={navigateChoices}
        >
          <button aria-pressed={!showCash} onClick={() => setShowCash(false)}>
            Sản lượng
          </button>
          <button aria-pressed={showCash} onClick={() => setShowCash(true)}>
            Dòng tiền
          </button>
        </div>
      </div>
      {showCash ? <CashFlowChart {...props} /> : <ProductionChart {...props} />}
    </div>
  )
}
