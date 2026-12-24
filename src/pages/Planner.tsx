import { ArrowLeft, ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react'
import { Link } from 'react-router'
import {
  Brand,
  formatStrippingRatio,
  number,
  SampleLabel,
  type ProjectView,
} from '../components/shared'
import { Contours } from '../components/Contours'
import { Method } from '../components/Method'
import { Schedule } from '../components/Schedule'
import { ProductionChart } from '../components/ProductionChart'
import { Assumptions } from '../components/Assumptions'
import './planner.css'

const millionUsd = (usd: number) => `${number(usd / 1e6, 2)} triệu USD`

function YearSummary({ project, selected, selectYear }: ProjectView) {
  const { schedule } = project

  function step(direction: -1 | 1) {
    const index = (schedule.indexOf(selected) + direction + schedule.length) % schedule.length
    selectYear(schedule[index].year)
  }
  return (
    <section
      className="year-summary"
      aria-label="Chi tiết năm"
      aria-live="polite"
      aria-atomic="true"
    >
      <div className="summary-heading">
        <h2>Năm {selected.year}</h2>
        <div className="year-arrows">
          <button aria-label="Năm trước" onClick={() => step(-1)}>
            <ChevronLeft size={19} />
          </button>
          <button aria-label="Năm tiếp theo" onClick={() => step(1)}>
            <ChevronRight size={19} />
          </button>
        </div>
      </div>
      <div className="output" key={selected.year}>
        <div className="yield">
          <span>Đồng thu hồi</span>
          <strong>
            {number(selected.recoveredCuT)} <small>t Cu</small>
          </strong>
        </div>
        <dl>
          <div>
            <dt>Quặng khai thác</dt>
            <dd>{number(selected.ore_t)} t</dd>
          </div>
          <div>
            <dt>Đất đá bóc</dt>
            <dd>{number(selected.waste_t)} t</dd>
          </div>
          <div>
            <dt>Tổng khai thác</dt>
            <dd>{number(selected.movedT)} t</dd>
          </div>
          <div>
            <dt>Hệ số bóc</dt>
            <dd>{formatStrippingRatio(selected.strippingRatio)}</dd>
          </div>
          <div>
            <dt>Hàm lượng Cu</dt>
            <dd>{number(selected.cu_grade_pct, 2)}%</dd>
          </div>
          <div>
            <dt>Đồng trong quặng</dt>
            <dd>{number(selected.containedCuT)} t Cu</dd>
          </div>
        </dl>
      </div>
      <div className="economics">
        <div className="amount">
          <span>Doanh thu</span>
          <strong>{millionUsd(selected.revenueUsd)}</strong>
        </div>
        <details>
          <summary className="amount">
            <span>
              Chi phí vận hành <ChevronDown size={16} />
            </span>
            <strong>{millionUsd(selected.operatingCostUsd)}</strong>
          </summary>
          <dl>
            <div>
              <dt>Khai thác</dt>
              <dd>{millionUsd(selected.miningCostUsd)}</dd>
            </div>
            <div>
              <dt>Tuyển quặng</dt>
              <dd>{millionUsd(selected.processingCostUsd)}</dd>
            </div>
            <div>
              <dt>Cố định</dt>
              <dd>{millionUsd(selected.fixedCostUsd)}</dd>
            </div>
          </dl>
        </details>
      </div>
    </section>
  )
}

export function Planner(props: ProjectView) {
  const { project, selected } = props
  return (
    <div className="planner">
      <title>{`Planner · ${project.name} | Miningly`}</title>
      <header className="planner-header">
        <Contours />
        <div className="container">
          <div className="planner-nav">
            <Brand year={selected.year} />
            <span className="planner-tag">Planner</span>
            <Method {...props} />
            <Assumptions data={project.assumptions} />
          </div>
          <div className="project-title">
            <h1>{project.name}</h1>
            <SampleLabel />
          </div>
          <p className="project-subtitle">
            Mỏ lộ thiên <span>·</span> 5 năm <span>·</span> Phương án gốc A
          </p>
        </div>
      </header>
      <main className="container">
        <div className="overview">
          <YearSummary {...props} />
          <ProductionChart {...props} />
        </div>
        <Schedule {...props} />
      </main>
      <footer className="container">
        <Link className="text-link" to={`/?year=${selected.year}`}>
          <ArrowLeft size={17} />
          Về trang chủ
        </Link>
        <span>Số liệu giả lập chỉ dùng cho mục đích học tập.</span>
      </footer>
    </div>
  )
}
