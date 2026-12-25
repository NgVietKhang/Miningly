import { ArrowDown, ArrowRight, ArrowUpRight, Menu, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { loadProject, isOriginal } from '../data/storage'
import { Brand, number, SampleLabel, Years, type ProjectView } from '../components/shared'
import { Method } from '../components/Method'
import { MaterialIcon } from '../components/MaterialIcon'
import { PitMap } from '../components/PitMap'
import './landing.css'

const metrics = [
  { key: 'ore_t', name: 'Quặng khai thác', unit: 'tấn', decimals: 0 },
  { key: 'waste_t', name: 'Đất đá bóc', unit: 'tấn', decimals: 0 },
  { key: 'cu_grade_pct', name: 'Hàm lượng Cu', unit: '%', decimals: 2 },
] as const

function Sample(props: ProjectView & { resume: boolean }) {
  const { project, selected } = props
  return (
    <section className="sample container" id="mo-mau" aria-labelledby="sample-name">
      <div className="sample-head">
        <div>
          <div className="eyebrow">Dự án mẫu</div>
          <div className="sample-name">
            <h2 id="sample-name">{project.name}</h2>
            <SampleLabel />
          </div>
        </div>
        <Years {...props} />
      </div>
      <div className="metrics" aria-live="polite" aria-atomic="true">
        <span className="sr-only">Năm {selected.year}</span>
        {metrics.map(({ key, name, unit, decimals }) => {
          const peak = Math.max(...project.schedule.map((plan) => plan[key]))
          return (
            <div className="metric" key={key}>
              <MaterialIcon metric={key} />
              <div>
                <h3>{name}</h3>
                <div className="reading" key={selected.year}>
                  {number(selected[key], decimals)}
                  {unit !== '%' && ' '}
                  <span>{unit}</span>
                </div>
              </div>
              <div className="spark" data-metric={key} aria-hidden="true">
                {project.schedule.map((plan) => (
                  <span
                    key={plan.year}
                    className={selected.year === plan.year ? 'selected' : ''}
                    style={{ height: `${(100 * plan[key]) / peak}%` }}
                  />
                ))}
              </div>
            </div>
          )
        })}
      </div>
      <div className="sample-foot">
        <p>
          {props.resume
            ? 'Trang này hiển thị mẫu An Sơn. Planner sẽ mở dự án đã lưu ở năm bạn chọn.'
            : 'Chọn năm rồi mở kế hoạch để xem dòng tiền và NPV toàn dự án.'}
        </p>
        <Link className="text-link" to={`/planner?year=${selected.year}`}>
          Xem kế hoạch 5 năm <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  )
}

export function Landing(props: ProjectView) {
  const [resume] = useState(() => !isOriginal(loadProject().current))
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const { selected } = props
  const planner = `/planner?year=${selected.year}`
  return (
    <>
      <title>Miningly · Lập kế hoạch khai thác mỏ</title>
      <header
        className="site-header"
        id="tong-quan"
        onKeyDown={(event) => {
          if (
            event.key === 'Escape' &&
            menuOpen &&
            event.target instanceof Element &&
            !event.target.closest('dialog')
          ) {
            setMenuOpen(false)
            menuButton.current?.focus()
          }
        }}
        onBlur={(event) => {
          if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget))
            setMenuOpen(false)
        }}
      >
        <div className="nav-inner container">
          <Brand year={selected.year} />
          <button
            ref={menuButton}
            className="menu-button"
            aria-expanded={menuOpen}
            aria-controls="main-nav"
            aria-label={menuOpen ? 'Đóng menu' : 'Mở menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
          <nav aria-label="Điều hướng chính" id="main-nav" className={menuOpen ? 'open' : ''}>
            <a href="#tong-quan" aria-current="page" onClick={() => setMenuOpen(false)}>
              Tổng quan
            </a>
            <a href="#mo-mau" onClick={() => setMenuOpen(false)}>
              Mỏ mẫu
            </a>
            <Method {...props} />
          </nav>
          <Link className="outline-button" to={planner}>
            Mở Planner <ArrowUpRight size={18} />
          </Link>
        </div>
      </header>
      <main>
        <section className="hero" aria-labelledby="headline">
          <div className="container hero-inner">
            <div className="hero-copy">
              <div className="eyebrow">Open-pit mine planning</div>
              <h1 id="headline">
                Lập kế hoạch
                <br />
                <em>khai thác mỏ.</em>
              </h1>
              <p>
                Nếu chuyển quặng từ năm 4 lên năm 1, dòng tiền sẽ thay đổi thế nào? Khám phá kế
                hoạch 5 năm của mỏ đồng An Sơn cùng Miningly.
              </p>
              <div className="hero-actions">
                <Link className="primary-button" to={planner}>
                  {resume ? 'Tiếp tục dự án' : 'Mở mỏ mẫu'} <ArrowRight size={21} />
                </Link>
                <a className="text-link" href="#mo-mau">
                  Xem dữ liệu <ArrowDown size={18} />
                </a>
              </div>
            </div>
            <PitMap />
          </div>
        </section>
        <Sample {...props} resume={resume} />
      </main>
      <footer className="site-footer">
        <div className="container">
          <Brand year={selected.year} />
          <span>Miningly giúp sinh viên và kỹ sư mỏ đọc kế hoạch khai thác theo năm.</span>
          <a href="#tong-quan" className="text-link">
            Đầu trang <ArrowDown size={16} />
          </a>
        </div>
      </footer>
    </>
  )
}
