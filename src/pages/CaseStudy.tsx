import { ArrowRight } from 'lucide-react'
import { useLayoutEffect, useRef } from 'react'
import { Link } from 'react-router'
import { Contours } from '../components/Contours'
import { millions, money, tonnes } from '../components/format'
import { Brand } from '../components/shared'
import { sampleProject } from '../data/sample'
import { transferOre } from '../domain/transfer'
import { defaultTrial, planSearch, type Trial } from '../data/timing'
import { compareProjects } from '../domain/production'
import { StudyResults } from './StudyResults'
import schedule from '../../examples/miningly-cu-5y.csv?raw'
import assumptions from '../../examples/miningly-cu-assumptions.json?raw'
import './case-study.css'

const source =
  'https://github.com/NgVietKhang/Miningly/blob/5be1961cbc59b966b4b80f25dcbc02681729cceb/'

function compareTrial(amount: Trial, fromYear = 4) {
  const move = transferOre(sampleProject.schedule, { fromYear, toYear: 1, tonnes: amount })
  if (!move.ok) throw new Error(move.message)
  return compareProjects(sampleProject, move.schedule)
}

const { a, b, deltaNpvUsd } = compareTrial(defaultTrial)
const limit = compareTrial(600_000)
const richest = compareTrial(600_000, 2)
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
        <strong>Year 4 → Year 1.</strong> B gains USD 12.72 million in Year 1 and gives up the same
        amount in Year 4. Cash flow in every other year stays the same.
      </figcaption>
    </figure>
  )
}

export function CaseStudy({ home, year, trial }: { home: string; year: number; trial: Trial }) {
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    const hash = window.location.hash
    if (hash === '#method' || hash === '#inputs') {
      const target = document.getElementById(hash.slice(1))
      target?.focus({ preventScroll: true })
      // App resets scroll on a route change. Restore the deep link after that reset.
      const frame = requestAnimationFrame(() => target?.scrollIntoView({ behavior: 'instant' }))
      return () => cancelAnimationFrame(frame)
    } else heading.current?.focus({ preventScroll: true })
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
                Should we mine higher-grade ore first?
              </h1>
            </div>
          </header>
          <div className="container study-body">
            <section className="study-lead">
              <h2>Grade alone can’t decide.</h2>
              <p>
                Baseline A prices recovered copper at USD 8,000 per tonne. At a 10% discount rate,
                moving 400,000 tonnes of Year 4 ore to Year 1 adds USD 2.88 million to pre-tax net
                present value (NPV), the project’s worth today. Moving 600,000 tonnes adds USD 4.31
                million and fills Year 1 mine capacity. At 700,000 tonnes, the mine exceeds its
                limit even though the plant has room.
              </p>
              <p>
                Year 4 ore contains more copper per tonne than Year 5 ore. Year 4 wins at 10%. At
                5%, Year 5 wins because its cash arrives four years earlier instead of three.
              </p>
              <nav aria-label="Case study">
                <Link
                  to={planner(600_000)}
                  aria-description="Open 600,000 t from Year 4 to Year 1 at 10%"
                >
                  Try this case <ArrowRight size={17} />
                </Link>
                <a href="#method">Read the method</a>
                <a href="#inputs">Download the inputs</a>
                <a href={source + 'src/domain/bestTransfer.ts'}>View source</a>
              </nav>
            </section>
            <StudyResults />
            <section>
              <h2>What changes when the ore moves?</h2>
              <p>
                Start with the five-year schedule, Baseline A. In{' '}
                <Link to={planner(defaultTrial)}>Scenario B</Link>, move 400,000 t from Year 4 to
                Year 1. The plant processes the ore immediately. Each tonne contributes USD 31.80
                after mining and processing costs.
              </p>
              <p>
                A positive discount rate gives more weight to cash received sooner. At 10%, moving
                this parcel raises NPV from {money(a.npvUsd)} to {money(b.npvUsd)}. The gain (ΔNPV)
                is <strong>{money(deltaNpvUsd, true)}</strong>.
              </p>
              <p>
                At 0%, timing makes no difference. Each plan yields USD 59,480,000. All eight
                possible transfers tie with A, so keep A.
              </p>
            </section>
            <CashFlowFigure />
            <section>
              <h2>Which limit binds first?</h2>
              <p>
                Year 1 starts with 1.2 million tonnes of ore and 3.2 million tonnes of waste. The
                mine can move 5 million tonnes a year. The plant can process 2 million tonnes of
                ore. Moving <Link to={planner(600_000)}>600,000 t</Link> fills the mine and leaves
                200,000 t of plant capacity. At 10%, shifting USD 19.08 million forward three years
                brings project NPV to {money(limit.b.npvUsd)}.
              </p>
              <p>
                Try <Link to={planner(700_000)}>700,000 t</Link>. Year 1 now requires 5.1 million
                tonnes of movement. That exceeds mine capacity by 100,000 t.
                <strong> Reject this trial.</strong> Its gain of {money(rejected.deltaNpvUsd, true)}{' '}
                is for reference only. Returning to 600,000 t gives up{' '}
                {money(rejected.b.npvUsd - limit.b.npvUsd)} and restores compliance with both
                limits.
              </p>
            </section>
            <section>
              <h2>Why does the lead change?</h2>
              <p>
                Compare two 600,000 t transfers to Year 1 at USD 8,000 per tonne of recovered
                copper. Year 4 ore grades 0.65% Cu and contributes USD 31.80/t. Year 5 ore grades
                0.55% Cu and contributes USD 24.60/t.
              </p>
              <p>
                At 5%, the extra year gives Year 5 a USD 18,031.29 lead. As rates rise, that extra
                year contributes a smaller share of the timing gain. At 10%, Year 4’s larger margin
                wins by USD 60,174.73.
              </p>
              <p>
                Year 2 has the richest ore (0.70% Cu). Moving 600,000 t one year earlier adds only{' '}
                {money(richest.deltaNpvUsd)} at 10%.
              </p>
              <p>
                <strong>Best single transfer under annual capacity limits.</strong> Each rate
                triggers a fresh search over A and all 20 year pairs. Check ore access separately.
              </p>
            </section>
            <section className="study-method">
              <h2 id="method" tabIndex={-1}>
                How to reproduce it
              </h2>
              <div className="study-columns">
                <section>
                  <h3 id="inputs" tabIndex={-1}>
                    Download the inputs
                  </h3>
                  <div className="study-files">
                    <a
                      download="miningly-cu-5y.csv"
                      href={'data:text/csv;charset=utf-8,' + encodeURIComponent(schedule)}
                    >
                      Schedule CSV
                    </a>
                    <a
                      download="miningly-cu-assumptions.json"
                      href={
                        'data:application/json;charset=utf-8,' + encodeURIComponent(assumptions)
                      }
                    >
                      Assumptions JSON
                    </a>
                  </div>
                  <p>
                    Move ore at its source year’s average grade. Blend by adding contained copper
                    and dividing by the new ore mass. Both plans mine 8,000,000 t of ore containing
                    50,900 t of copper and recover 45,810 t at 90% recovery.
                  </p>
                  <p>
                    In constant USD, mining costs 3/t moved and processing costs 12/t ore. Deduct 4
                    million per operating year, 120 million at Year 0 and 8 million for closure in
                    Year 5. Discount each year-end cash flow to Year 0 and sum all six values before
                    rounding.
                  </p>
                  <h3>What if copper prices change?</h3>
                  <p>
                    In Planner, choose <b>Find best transfer → Test sensitivity → Copper price</b>.
                    At 10% and USD 7,200/t Cu, Year 4 adds USD 3,678,732.33. Project NPV remains
                    negative at −USD 6,455,201.40. At USD 9,500/t Cu, Year 5 wins and project NPV
                    reaches USD 75,748,539.59.
                  </p>
                </section>
                <section>
                  <h3>Why two endpoints suffice</h3>
                  <p>
                    From a schedule within both limits, test earlier and later transfers. Only Years
                    1 and 5 can receive ore, leaving 8 pairs with room and 12 blocked. For source s
                    and target t, removing ore frees capacity. Each tonne added uses one tonne of
                    both target limits. Round the smallest bound down to whole tonnes.
                  </p>
                  <div className="study-formula">
                    U = floor(min(source ore, unused mine capacity, unused plant capacity))
                  </div>
                  <p>
                    For x tonnes from 0 to U, let d(y) = (1 + r)<sup>−y</sup> with the real rate r
                    as a fraction. Margin m equals source grade times recovery (both as fractions)
                    times price, less mining and processing costs per tonne.
                  </p>
                  <div className="study-formula">
                    ΔNPV = x × m × (d(t) − d(s))
                    <br />
                    600,000 × 31.80 × (1/1.10 − 1/1.10⁴)
                    <br />= {money(limit.deltaNpvUsd, true)}
                  </div>
                  <p>
                    Fixed costs, waste, capital and closure cancel. Each extra tonne has the same
                    effect. Choose U for a gain, zero for a loss. If the effect is zero, every
                    amount ties. Compare zero once as A. Changes in recovery with blended grade or
                    stepped costs could make an intermediate amount better.
                  </p>
                </section>
                <section>
                  <h3>Check the crossover</h3>
                  <p>
                    At USD 8,000/t Cu, subtract Year 5’s gain from Year 4’s. The difference goes
                    from −USD 70.32 at 6.64% to +USD 65.88 at 6.65%. Bisecting the difference
                    between the two full project NPVs gives a positive root near 6.645165624488%.
                    Entering 6.6452% gives Year 4 a USD 0.47 lead. This threshold belongs to this
                    sample alone.
                  </p>
                  <p>
                    Gains within USD 0.005 of the highest unrounded gain tie. Prefer A, then fewer
                    tonnes, earlier source and earlier target. At the positive root the two
                    transfers tie, so choose Year 4.
                  </p>
                </section>
                <section>
                  <h3>Run the independent check</h3>
                  <p>
                    Follow the <a href={source + 'docs/verify-transfer.md'}>verification guide</a>.
                    With Node.js 24, Python 3.10+ and Chromium, run these commands at the repository
                    root.
                  </p>
                  <div className="study-formula">
                    <code>
                      npm ci
                      <br />
                      python3 scripts/verify_transfer.py
                    </code>
                  </div>
                  <p>
                    Python uses 50-digit decimal arithmetic to move ore and copper directly and
                    revalue each year. The check covers 37 searches, 96 small cases with exhaustive
                    tests and 62 browser CSV downloads for{' '}
                    <a href={source + 'docs/study1-reference.csv'}>31 trials</a>. Study amounts must
                    match to the cent and within USD 0.000001 before rounding. Adding one cent to
                    J45 in a test copy triggers a failure.
                  </p>
                </section>
              </div>
            </section>
            <section>
              <h2>What I would test next</h2>
              <p>
                The model keeps the waste stripping schedule fixed. Can crews remove enough rock
                above the ore to reach it in Year 1? Check which benches must be mined first, then
                test slope, haulage and fleet constraints. This single move leaves stockpiles, taxes
                and price forecasts outside the analysis.
              </p>
            </section>
            <section className="study-about">
              <h2>About this project</h2>
              <p>
                Miningly is an educational model built with React and TypeScript. Holding waste
                fixed isolates the effect of timing. The checks verify arithmetic on synthetic data.
                A real mine would need geological and operating evidence. OpenAI Codex assisted with
                this article and its tests.
              </p>
              <a href={source + 'src/domain/production.ts'}>View the valuation code on GitHub</a>
            </section>
          </div>
        </article>
      </main>
    </>
  )
}
