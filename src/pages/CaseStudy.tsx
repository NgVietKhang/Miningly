import { ArrowRight } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Contours } from '../components/Contours'
import { millions, money, tonnes } from '../components/format'
import { Brand } from '../components/shared'
import { defaultTrial, planSearch, timingSample, type Trial } from '../data/timing'
import { compareProjects } from '../domain/production'
import './case-study.css'

function compareTrial(amount: Trial) {
  const sample = timingSample(amount)
  return compareProjects(sample.a.inputs, sample.b.schedule)
}

const { a, b, deltaNpvUsd } = compareTrial(defaultTrial)
const rejected = compareTrial(700_000)
const cashFlows = [0, 3].map((index) => ({
  year: a.schedule[index].year,
  values: [a.schedule[index].cashFlowUsd, b.schedule[index].cashFlowUsd],
}))
const peak = Math.max(...cashFlows.flatMap(({ values }) => values))

function CashFlowFigure() {
  return (
    <figure className="study-chart" aria-labelledby="flow-title">
      <h2 id="flow-title">Pre-tax cash flow</h2>
      <p>Million USD · 400,000 t transfer</p>
      {cashFlows.map(({ year, values }) => (
        <div className="flow-year" key={year}>
          <h3>Year {year}</h3>
          {values.map((value, index) => (
            <div className="flow-row" key={index}>
              <span>{index === 0 ? 'Baseline A' : 'Scenario B'}</span>
              <span aria-hidden="true">
                <span style={{ width: (100 * value) / peak + '%' }} />
              </span>
              <b>{millions(value)}</b>
            </div>
          ))}
        </div>
      ))}
      <figcaption>
        <strong>Figure 1.</strong> B gains USD 12.72 million in Year 1 and gives up the same amount
        in Year 4. Cash flow in every other year stays the same.
      </figcaption>
    </figure>
  )
}

export function CaseStudy({ home, year, trial }: { home: string; year: number; trial: Trial }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true })
  }, [])
  const planner = (amount: Trial) => '/planner' + planSearch(year, amount)
  return (
    <>
      <title>Ore timing case study | Miningly</title>
      <header className="site-header">
        <div className="container nav-inner">
          <Brand home={home} />
          <Link className="outline-button" to={planner(trial)}>
            Try {tonnes(trial)} <ArrowRight size={18} />
          </Link>
        </div>
      </header>
      <main className="study">
        <article>
          <header className="study-title">
            <Contours />
            <div className="container">
              <div className="eyebrow">An Son Copper Mine · Synthetic data</div>
              <h1 tabIndex={-1} ref={heading}>
                Why can moving the same ore earlier change a mine’s value?
              </h1>
            </div>
          </header>
          <div className="container study-body">
            <section>
              <h2>Follow the same ore</h2>
              <p>
                Each tonne of Year 4 ore contributes USD&nbsp;31.80 after mining and processing
                costs. What if the mine could earn that money in Year 1?
              </p>
              <p>
                Copy the five-year schedule, Baseline A. In{' '}
                <Link to={planner(defaultTrial)}>Scenario B</Link>, move 400,000 tonnes of ore from
                Year 4 to Year 1. The plant processes it immediately. Both plans mine 8,000,000 t of
                ore containing 50,900 t of copper and recover 45,810 t of copper.
              </p>
              <p>
                Net present value measures what a project’s receipts minus its costs are worth
                today. At a 10% annual discount rate, a dollar received sooner counts for more.
                Moving USD 12.72 million in cash flow forward three years changes pre-tax NPV by{' '}
                <strong>{money(deltaNpvUsd, true)}</strong>.
              </p>
              <p>
                Try <strong>0%</strong>. Every dollar counts equally regardless of timing. Both
                plans give USD&nbsp;59,480,000. The gain disappears.
              </p>
            </section>
            <CashFlowFigure />
            <section>
              <h2>Why reject a larger gain?</h2>
              <p>
                Moving <Link to={planner(700_000)}>700,000 t</Link> brings more cash forward. At
                10%, the change in NPV reaches {money(rejected.deltaNpvUsd, true)}.
                <strong> Reject this trial.</strong> The plant has room for another 100,000 t, but
                the mine must move both ore and waste.
              </p>
              <p>
                Year 1 requires moving 1.9 million tonnes of ore and 3.2 million tonnes of waste.
                That exceeds mine capacity by 100,000 t. Moving{' '}
                <Link to={planner(600_000)}>600,000 t</Link> reaches the 5,000,000&nbsp;t limit
                exactly.
              </p>
              <h2>What I would test next</h2>
              <p>
                The model keeps the waste stripping schedule fixed. Can crews remove enough rock
                above the ore to reach it in Year 1 while staying within mine capacity?
              </p>
            </section>
            <section className="study-about">
              <h2>About this project</h2>
              <p>
                Miningly uses a synthetic schedule and cost assumptions for teaching. Holding waste
                fixed isolates the effect of timing. The 700,000 t trial shows why a planner must
                check mine and plant capacity separately.
              </p>
              <p>
                Miningly runs on React and TypeScript. OpenAI Codex assisted with this page and its
                tests. Vitest checks the calculations. Playwright checks sample links and CSV
                downloads.
              </p>
              <p>Check the 400,000 t gain in today’s dollars.</p>
              <div className="study-formula">
                12,720,000 × (1/1.10 − 1/1.10⁴)
                <br />= {money(deltaNpvUsd)}
              </div>
              <a href="https://github.com/NgVietKhang/Miningly/blob/08bd5e102ceb438f6638f9e47783c2fde26690e7/src/domain/production.ts">
                View the valuation code on GitHub
              </a>
            </section>
          </div>
        </article>
      </main>
    </>
  )
}
