import { useLayoutEffect, useRef, useState } from 'react'
import { Link } from 'react-router'
import { Contours } from '../components/Contours'
import { money, number, percent, tonnes, usd } from '../components/format'
import { Brand } from '../components/shared'
import { sequencingLab } from '../data/sequencing'
import { study2 } from '../data/study2'
import { studyYears } from '../domain/study2'
import { StartSection } from './MineSection'
import './access-study.css'

type Lab = ReturnType<typeof sequencingLab>
const source =
  'https://github.com/NgVietKhang/Miningly/blob/b88ea58fd47457fca218d6e51a7f7990c9f92159/'
const rate = percent(study2.discount_rate_pct)
const yearTwo = (first: string) => '/sequencing-lab/?year=2&first=' + first + '&package=H'

function AccessFigure({ plans }: Pick<Lab, 'plans'>) {
  return (
    <figure className="study-chart access-figure" aria-labelledby="section-title">
      <h2 id="section-title">Can the crew reach H in Year 2?</h2>
      <p>Section A–A′ · Start of Year 2 · Schematic, not to scale</p>
      <div className="access-pair">
        {plans.map(({ first, years }) => (
          <div key={first}>
            <strong>{first} first</strong>
            <StartSection row={years[1]} />
            <Link to={yearTwo(first)}>Lab · H {years[1].highGrade.start.toLowerCase()}</Link>
          </div>
        ))}
      </div>
      <figcaption>
        Dashed outlines mark packages removed in Year 1. On the left, waste WH still covers H. On
        the right, the crew can mine H while stripping WM above M.
      </figcaption>
    </figure>
  )
}

function Contributions({ plans }: Pick<Lab, 'plans'>) {
  return (
    <table>
      <caption>Feasible schedules · Operating contribution (USD)</caption>
      <thead>
        <tr>
          <th scope="col">Year</th>
          {plans.map(({ first }) => (
            <th scope="col" key={first}>
              {first} first
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {studyYears.map((year) => (
          <tr key={year}>
            <th scope="row">{year}</th>
            {plans.map(({ first, years }) => {
              const row = years[year - 1]
              return (
                <td key={first}>
                  <b>{row.mined}</b>
                  <br />
                  {number(row.contributionUsd)}
                </td>
              )
            })}
          </tr>
        ))}
      </tbody>
      <tfoot>
        <tr>
          <th scope="row">PV at {rate}</th>
          {plans.map(({ first, pv }) => (
            <td key={first}>{usd(pv)}</td>
          ))}
        </tr>
      </tfoot>
    </table>
  )
}

function Inputs() {
  return (
    <section>
      <h3>Assign each whole package once</h3>
      <table>
        <caption>Synthetic data · Three years</caption>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">Material</th>
            <th scope="col">Mass (t)</th>
            <th scope="col">Cu grade</th>
            <th scope="col">Strip earlier</th>
          </tr>
        </thead>
        <tbody>
          {study2.packages.map((p) => (
            <tr key={p.id}>
              <th scope="row">{p.id}</th>
              <td>{p.material}</td>
              <td>{number(p.tonnes)}</td>
              <td>{p.material === 'ore' ? number(p.cu_grade_pct, 2) + '%' : '—'}</td>
              <td>{p.predecessor ?? 'None'}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        The mine moves up to {tonnes(study2.mining_capacity_t_per_year)} of ore and waste per year.
        The plant processes all ore immediately, up to {tonnes(study2.plant_capacity_t_per_year)}{' '}
        per year. Strip WH in an earlier year than H and WM in an earlier year than M.
      </p>
      <a
        download="miningly-study-2.json"
        href={
          'data:application/json;charset=utf-8,' +
          encodeURIComponent(JSON.stringify(study2, null, 2))
        }
      >
        Download Study 2 inputs (JSON)
      </a>
    </section>
  )
}

export default function AccessStudy() {
  const [lab] = useState(sequencingLab)
  const { plans, bound } = lab
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => {
    heading.current?.focus({ preventScroll: true })
    const description = document.querySelector<HTMLMetaElement>('meta[name="description"]')
    if (!description) return
    const original = description.content
    description.content =
      'Compare two stripping schedules in a synthetic three-year copper mine. See how earlier access to ore changes the present value of operating contribution.'
    return () => {
      description.content = original
    }
  }, [])
  return (
    <>
      <title>Why strip more waste in Year 1? | Miningly</title>
      <header className="site-header">
        <div className="container nav-inner">
          <Brand home="/" />
          <Link className="outline-button" to="/case-study/">
            Study 1 · Timing
          </Link>
        </div>
      </header>
      <main className="study access-study">
        <article>
          <header className="study-title">
            <Contours />
            <div className="container">
              <div className="eyebrow">Study 2 · Ore access · Synthetic data</div>
              <h1 ref={heading} tabIndex={-1}>
                Why strip more waste in Year 1?
              </h1>
            </div>
          </header>
          <div className="container study-body">
            <section>
              <h2>Spend USD 300,000 more now?</h2>
              <p>
                The crew can strip 200,000 tonnes of waste (WM) to expose medium-grade ore M, or
                300,000 tonnes (WH) to expose higher-grade ore H. Only one fits alongside the
                exposed ore L in Year 1. Which ore should feed the plant next year?
              </p>
              <p>
                <strong>Strip WH first.</strong> At USD 3 per tonne, the extra 100,000 t costs USD
                300,000 in Year 1. It brings H forward from Year 3 to Year 2. At {rate}, that choice
                adds <strong>{money(lab.gap)}</strong> in present value (PV) of operating
                contribution over stripping WM first.
              </p>
              <p>
                Both schedules move the same ore and waste over three years. The crew pays for the
                heavier stripping job a year earlier to reach 0.90% copper ore before the 0.60% ore.
              </p>
            </section>
            <AccessFigure plans={plans} />
            <Contributions plans={plans} />
            <section>
              <h2>Where does the gain come from?</h2>
              <p>
                <strong>{plans[0].name}.</strong> Mine the highest-grade accessible ore that fits,
                then strip the smallest waste package that fits. WM wins in Year 1. That leaves M
                for Year 2, when the crew must also strip WH.
              </p>
              <p>
                <strong>{plans[1].name}.</strong> With WH gone, Year 2 ore earns USD 6,480,000 more
                and stripping WM costs USD 300,000 less. Year 3 gives up USD 6,480,000 because M
                replaces H. The earlier gain carries more weight at {rate}.
              </p>
              <div className="study-formula">
                −300,000 / 1.10 + 6,780,000 / 1.10² − 6,480,000 / 1.10³ = {money(lab.gap, true)}
              </div>
            </section>
            <section>
              <h2>What did Study 1 leave open?</h2>
              <p>
                <Link to="/case-study/">Study 1</Link> compares one ore transfer across 20 year
                pairs with keeping a five-year plan unchanged. It holds stripping fixed. Even if the
                tonnes fit, can the crew reach the ore in time?
              </p>
              <p>
                Study 1 measures pre-tax project net present value (NPV). Study 2 excludes capital,
                fixed costs and closure. Compare values only within each study.
              </p>
            </section>
            <section className="study-about">
              <h2>What would a real pit need?</h2>
              <p>
                The search maximizes PV only for these five whole packages over three years. Two
                ordering rules cannot establish safe bench geometry or slope stability. Engineers
                would need site-specific rock strength and groundwater data, a slope design and
                workable haul roads before relying on this sequence.
              </p>
            </section>
            <section className="study-method">
              <h2>Reproduce the two schedules</h2>
              <div className="study-columns">
                <Inputs />
                <section>
                  <h3>
                    Why only {lab.feasible} of {lab.checked} assignments work
                  </h3>
                  <p>
                    Try all three years for each package (3⁵ assignments). Check each schedule
                    against both limits and both access rules, then rank feasible schedules by
                    unrounded PV. Each ore package fills the plant for one year. Only L is exposed
                    in Year 1. After mining L, the crew must strip one waste package to feed the
                    plant next year. Both together would exceed mine capacity. Year 2 must take the
                    exposed ore and strip the remaining waste for Year 3.
                  </p>
                  <p>
                    Open the{' '}
                    <Link to="/sequencing-lab/?year=1&first=WM&package=H">
                      Sequencing lab in Year 1
                    </Link>
                    . Follow WM first through Year 3, then repeat with WH first. Check H at the
                    start of Year 2 and match each year’s packages to the table.
                  </p>
                  <h3>Value the ore and the waste</h3>
                  <p>
                    H yields 300,000 t × 0.90% Cu × 90% recovery = 2,430 t of recovered copper. At
                    USD 8,000/t Cu, less USD 3/t moved and USD 12/t ore processed, H contributes USD
                    14,940,000. Waste costs only USD 3/t moved. To discount each year-end
                    contribution to Year 0, divide by 1.10 raised to the year number. Sum and
                    subtract before rounding to cents.
                  </p>
                </section>
                <section>
                  <h3>Upper bound without access constraints</h3>
                  <p>
                    Drop only the two earlier-year rules. Every feasible schedule remains a
                    candidate, so the maximum cannot fall. Now {bound.withinLimits} of {lab.checked}{' '}
                    assignments meet both limits. At {rate}, the highest PV is {money(bound.pv)} for{' '}
                    <b>{bound.years.map((row) => row.mined).join(' / ')}</b> in Years 1 / 2 / 3.
                    This overstates the best feasible PV by <strong>{money(bound.gap)}</strong>.
                  </p>
                  <p>
                    <strong>Reject this schedule.</strong> In the lab, choose <b>Inspect Year 1</b>.
                    WH covers H in Year 1 and stays in place until the crew strips it in Year 3.
                    Choose <b>Inspect Year 2</b>. WM still covers M when the year starts. Stripping
                    it that same year is too late.
                  </p>
                  <p>
                    At 0%, all {bound.withinLimits} tie at USD {number(lab.undiscounted)} because
                    every package contributes once. Both gaps vanish. Only {lab.feasible} schedules
                    still pass the full check.
                  </p>
                </section>
                <section>
                  <h3>Check the search</h3>
                  <p>
                    Use Node.js 24 with{' '}
                    <a href="https://github.com/NgVietKhang/Miningly">
                      github.com/NgVietKhang/Miningly
                    </a>{' '}
                    and the{' '}
                    <a href={source + 'src/domain/study2Search.test.ts'}>
                      tests at revision b88ea58
                    </a>
                    . Run these commands at the repository root to check the two schedules, all
                    assignments, the upper bound and the 0% ties.
                  </p>
                  <div className="study-formula">
                    <code>
                      npm ci
                      <br />
                      npm test -- study2 sequencing
                    </code>
                  </div>
                  <p>
                    Review the <a href={source + 'src/data/study2.ts'}>inputs</a>,{' '}
                    <a href={source + 'src/domain/study2.ts'}>schedule checker</a>,{' '}
                    <a href={source + 'src/domain/study2Search.ts'}>exhaustive search</a> and{' '}
                    <a href={source + 'docs/roadmap/EXPERIMENT.md#compare-the-two-strategies'}>
                      feasible schedules and rejection counts
                    </a>
                    .
                  </p>
                  <p>OpenAI Codex assisted with this article and its tests.</p>
                </section>
              </div>
            </section>
          </div>
        </article>
      </main>
    </>
  )
}
