import { ArrowDown, ArrowRight, ArrowUpRight, BookOpen, Menu, TriangleAlert, X } from 'lucide-react'
import { useRef, useState } from 'react'
import { Link } from 'react-router'
import { loadProject } from '../data/storage'
import { planSearch, timingSample, trials, type Trial } from '../data/timing'
import { capacityUsage, compareProjects } from '../domain/production'
import { excessLabel } from '../components/capacity'
import { money, percent, tonnes } from '../components/format'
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

type TrialProps = { trial: Trial; onTrial: (trial: Trial) => void }

function TimingTrial({ trial, onTrial }: TrialProps) {
  const sample = timingSample(trial)
  const { b, deltaNpvUsd } = compareProjects(sample.a.inputs, sample.b.schedule)
  const limits = capacityUsage(b.schedule[0], b.assumptions)
  const [violation] = b.capacityViolations

  return (
    <>
      <fieldset className="trial-options">
        <legend>Move ore from Year 4 to Year 1</legend>
        {trials.map((amount) => (
          <label key={amount}>
            <input
              type="radio"
              name="transfer"
              value={amount}
              checked={trial === amount}
              onChange={() => onTrial(amount)}
            />
            {tonnes(amount)}
          </label>
        ))}
      </fieldset>
      <div className="trial-result" role="status" aria-atomic="true">
        <span>
          Change in pre-tax net present value (ΔNPV) at {percent(b.assumptions.discount_rate_pct)}
        </span>
        <strong>{money(deltaNpvUsd, true)}</strong>
        <dl>
          {limits.map(({ type, usedT, limitT, usedPct }) => (
            <div key={type}>
              <dt>{type === 'mining' ? 'Mine capacity · Ore + waste' : 'Plant capacity · Ore'}</dt>
              <dd>
                {number(usedT)} / {tonnes(limitT)}
              </dd>
              <dd aria-hidden="true" className="trial-track">
                <span style={{ width: usedPct + '%' }} />
              </dd>
            </div>
          ))}
        </dl>
        {violation ? (
          <p className="trial-warning">
            <TriangleAlert size={17} />
            <span>
              <b>
                {excessLabel(violation)} in Year {violation.year}.
              </b>{' '}
              Reject this trial. NPV is for reference only.
            </span>
          </p>
        ) : (
          <p>
            <b>
              {limits[0].marginT === 0
                ? 'Mine at capacity in Year 1.'
                : 'Within both limits in Year 1.'}
            </b>{' '}
            {trial === 0
              ? 'No ore moves. This is the baseline.'
              : 'Earlier cash flow raises value. Ore access still needs checking.'}
          </p>
        )}
      </div>
    </>
  )
}

function Sample(props: ProjectView & { planner: string }) {
  const { project, selected } = props
  return (
    <section className="sample container" id="mo-mau" aria-labelledby="sample-name">
      <div className="sample-head">
        <div>
          <div className="eyebrow">Baseline A</div>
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
          Waste stays fixed in the trial. Meeting both limits does not prove the ore is accessible.
        </p>
        <Link className="text-link" to={props.planner}>
          View five-year plan <ArrowRight size={18} />
        </Link>
      </div>
    </section>
  )
}

export function Landing(props: ProjectView & TrialProps & { home: string }) {
  const [resume] = useState(() => loadProject().saved === true)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuButton = useRef<HTMLButtonElement>(null)
  const { selected } = props
  const planner = '/planner' + planSearch(selected.year, props.trial)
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
          <Brand home={props.home} />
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
            <Link to="/sequencing-lab/">Sequencing lab</Link>
          </nav>
          <Link className="outline-button" to={'/planner' + planSearch(selected.year)}>
            {resume ? 'Resume my plan' : 'Open Planner'} <ArrowUpRight size={18} />
          </Link>
        </div>
      </header>
      <main>
        <section className="hero" aria-labelledby="headline">
          <div className="container hero-inner">
            <div className="hero-copy">
              <div className="eyebrow">An Son Copper Mine · Synthetic data</div>
              <h1 id="headline">
                How much ore
                <br />
                <em>can we mine early?</em>
              </h1>
              <TimingTrial trial={props.trial} onTrial={props.onTrial} />
              <div className="hero-actions">
                <Link className="primary-button" to={planner}>
                  Try the sample <ArrowRight size={21} />
                </Link>
                <a className="text-link" href="#mo-mau">
                  View data <ArrowDown size={18} />
                </a>
              </div>
              <Link className="text-link study-link" to={'/case-study' + props.home}>
                <BookOpen size={18} /> Read the case study
              </Link>
            </div>
            <PitMap />
          </div>
        </section>
        <Sample {...props} planner={planner} />
        <nav className="container study-index" aria-label="Case studies">
          <Link to={'/case-study' + props.home}>
            <span className="eyebrow">Study 1 · Timing</span>
            <strong>
              Should we mine higher-grade ore first? <ArrowRight size={18} />
            </strong>
          </Link>
          <Link to="/access-study/">
            <span className="eyebrow">Study 2 · Access</span>
            <strong>
              Why strip more waste in Year 1? <ArrowRight size={18} />
            </strong>
          </Link>
        </nav>
      </main>
      <footer className="site-footer">
        <div className="container">
          <Brand home={props.home} />
          <span>Miningly helps students and mining engineers read annual mine plans.</span>
          <a href="#tong-quan" className="text-link">
            Back to top <ArrowDown size={16} />
          </a>
        </div>
      </footer>
    </>
  )
}
