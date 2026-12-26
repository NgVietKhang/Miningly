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
  { key: 'ore_t', name: 'Ore mined', unit: 'tonnes', decimals: 0 },
  { key: 'waste_t', name: 'Waste stripped', unit: 'tonnes', decimals: 0 },
  { key: 'cu_grade_pct', name: 'Copper grade', unit: '%', decimals: 2 },
] as const

function Sample(props: ProjectView & { resume: boolean }) {
  const { project, selected } = props
  return (
    <section className="sample container" id="mo-mau" aria-labelledby="sample-name">
      <div className="sample-head">
        <div>
          <div className="eyebrow">Sample project</div>
          <div className="sample-name">
            <h2 id="sample-name">{project.name}</h2>
            <SampleLabel />
          </div>
        </div>
        <Years {...props} />
      </div>
      <div className="metrics" aria-live="polite" aria-atomic="true">
        <span className="sr-only">Year {selected.year}</span>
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
            ? 'This page shows the An Son sample. Planner will open your saved project at the selected year.'
            : 'Choose a year and open the plan to see annual cash flow and project NPV.'}
        </p>
        <Link className="text-link" to={`/planner?year=${selected.year}`}>
          View five-year plan <ArrowRight size={18} />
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
      <title>Miningly · Mine planning</title>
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
            aria-label={menuOpen ? 'Close menu' : 'Open menu'}
            onClick={() => setMenuOpen(!menuOpen)}
          >
            {menuOpen ? <X /> : <Menu />}
          </button>
          <nav aria-label="Main navigation" id="main-nav" className={menuOpen ? 'open' : ''}>
            <a href="#tong-quan" aria-current="page" onClick={() => setMenuOpen(false)}>
              Overview
            </a>
            <a href="#mo-mau" onClick={() => setMenuOpen(false)}>
              Sample mine
            </a>
            <Method {...props} />
          </nav>
          <Link className="outline-button" to={planner}>
            Open Planner <ArrowUpRight size={18} />
          </Link>
        </div>
      </header>
      <main>
        <section className="hero" aria-labelledby="headline">
          <div className="container hero-inner">
            <div className="hero-copy">
              <div className="eyebrow">Open-pit mine planning</div>
              <h1 id="headline">
                Plan your
                <br />
                <em>open-pit mine.</em>
              </h1>
              <p>
                How would moving ore from Year 4 to Year 1 change cash flow? Explore the five-year
                plan for An Son Copper Mine using synthetic data.
              </p>
              <div className="hero-actions">
                <Link className="primary-button" to={planner}>
                  {resume ? 'Resume my plan' : 'Open sample mine'} <ArrowRight size={21} />
                </Link>
                <a className="text-link" href="#mo-mau">
                  View data <ArrowDown size={18} />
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
          <span>Miningly helps students and mining engineers read annual mine plans.</span>
          <a href="#tong-quan" className="text-link">
            Back to top <ArrowDown size={16} />
          </a>
        </div>
      </footer>
    </>
  )
}
