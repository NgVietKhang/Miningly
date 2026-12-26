import { useLayoutEffect, useRef, useState } from 'react'
import { Link, useSearchParams } from 'react-router'
import { navigateChoices } from '../components/choices'
import { money, percent, tonnes, usd } from '../components/format'
import { Brand, Dialog } from '../components/shared'
import { labSelection, sequencingLab, type LabPackage, type LabYear } from '../data/sequencing'
import { study2 } from '../data/study2'
import { studyYears, type PackageId } from '../domain/study2'
import { BlockedSection, MineSection, material, type SectionProps } from './MineSection'
import './sequencing.css'

type Lab = ReturnType<typeof sequencingLab>
const rate = percent(study2.discount_rate_pct)

function explain(p: LabPackage) {
  if (p.start === 'Previously mined') return `${p.id} was removed in Year ${p.minedYear}.`
  if (p.start === 'Covered' && p.strippedYear !== null)
    return `Strip ${p.predecessor} first. Removing it in Year ${p.strippedYear} exposes ${p.id} for Year ${p.strippedYear + 1}.`
  if (p.predecessor)
    return `${p.predecessor} was stripped in Year ${p.strippedYear}. ${p.id} can now go to the plant.`
  if (p.material === 'waste') {
    const ore = study2.packages.find((item) => item.predecessor === p.id)
    return `Stripping ${p.id} in Year ${p.minedYear} exposes ${ore?.id} for Year ${p.minedYear + 1}.`
  }
  return `${p.id} is exposed at the surface. No stripping is needed.`
}

function Comparison({ lab, year, first }: { lab: Lab; year: number; first: string }) {
  const rows = lab.plans.map((plan) => plan.years[year - 1])
  const metrics: [string, (row: LabYear) => string][] = [
    ['H at start', (row) => row.highGrade.start],
    ['Mined this year', (row) => row.mined],
    ['Ore processed', (row) => tonnes(row.processedT)],
    ['Waste stripped', (row) => tonnes(row.movedT - row.processedT)],
    ['Total moved', (row) => tonnes(row.movedT)],
    ['Mine left', (row) => tonnes(row.mineLeft)],
    ['Plant left', (row) => tonnes(row.plantLeft)],
    ['Year PV (USD)', (row) => usd(row.pvUsd)],
    ['H mined', (row) => 'Year ' + row.highGrade.minedYear],
  ]
  return (
    <section className="lab-compare">
      <h2>Year {year} comparison</h2>
      <table aria-label={`Year ${year} comparison`}>
        <thead>
          <tr>
            <th scope="col">Measure</th>
            {lab.plans.map((plan) => (
              <th key={plan.first} scope="col" aria-current={first === plan.first}>
                {plan.first} first
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {metrics.map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              {rows.map((row, i) => (
                <td key={lab.plans[i].first}>{value(row)}</td>
              ))}
            </tr>
          ))}
          <tr>
            <th scope="row">3-year PV (USD)</th>
            {lab.plans.map((plan) => (
              <td key={plan.first}>{usd(plan.pv)}</td>
            ))}
          </tr>
        </tbody>
      </table>
      <p>
        Stripping WH first brings H forward one year and adds <strong>{money(lab.gap)}</strong> in
        PV of operating contribution at {rate}.
      </p>
    </section>
  )
}

function AccessComparison({ lab }: { lab: Lab }) {
  const {
    plans: [rule, best],
    bound,
  } = lab
  const comparisons = [
    {
      ...rule,
      status: 'Feasible',
      reason: 'WM is lighter, so the rule strips it first. H waits until Year 3.',
    },
    {
      ...best,
      status: 'Feasible',
      reason: `Stripping WH first brings H into Year 2. Better sequencing adds ${money(lab.gap)} over the rule.`,
    },
    {
      ...bound,
      name: 'Upper bound without access constraints',
      status: 'Infeasible',
      reason: `Ignoring access overstates the best feasible PV by ${money(bound.gap)}. Both H and M are still covered when scheduled.`,
    },
  ]
  return (
    <section className="lab-bottom lab-access" aria-labelledby="access-title">
      <div className="eyebrow">Three-year PV at {rate}</div>
      <h2 id="access-title">What if we ignore ore access?</h2>
      <div className="lab-grid">
        <div>
          <p>PV of operating contribution · Years 1 / 2 / 3</p>
          <dl>
            {comparisons.map(({ name, pv, years, status, reason }) => (
              <div key={name}>
                <dt>{name}</dt>
                <dd>{money(pv)}</dd>
                <dd>{years.map((y) => y.mined).join(' / ')}</dd>
                <dd>
                  <strong>{status}</strong> · {reason}
                </dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h3>Where does the upper bound fail?</h3>
          <p>
            We checked all {lab.checked} assignments again, dropping only the requirement to strip
            waste in an earlier year. {bound.withinLimits} meet both capacity limits. The highest PV
            fails both access checks.
          </p>
          <div className="lab-inspect">
            {bound.violations.map(({ id, year, predecessor, predecessorYear }) => {
              const row = bound.years[year - 1]
              const waste = row.packages.find((p) => p.id === predecessor)!
              const ore = row.packages.find((p) => p.id === id)!
              return (
                <Dialog
                  lazy
                  key={id}
                  className="lab-review"
                  title={`Year ${year} · ${id} is blocked`}
                  trigger={
                    <>
                      <span>
                        Inspect Year {year} · {id} under {predecessor}
                      </span>
                      <span>
                        {predecessor} stripped in Year {predecessorYear}
                      </span>
                    </>
                  }
                >
                  <BlockedSection row={row} ore={id} cover={predecessor} />
                  <p>
                    <strong>Upper bound only · Infeasible</strong>
                  </p>
                  <p>
                    At the start of Year {year}, {tonnes(waste.tonnes)} of waste {predecessor} still
                    covers {tonnes(ore.tonnes)} of ore {id}.
                  </p>
                  <p>
                    The schedule puts {predecessor} in Year {predecessorYear}.{' '}
                    {predecessorYear === year
                      ? 'Stripping in the same year is too late.'
                      : 'That is too late for the scheduled ore.'}{' '}
                    {id} would be accessible in Year {predecessorYear + 1}
                    {predecessorYear === studyYears.length ? ', beyond this three-year study' : ''}.
                  </p>
                </Dialog>
              )
            })}
          </div>
          <p>
            <strong>At 0%, all three tie at {money(lab.undiscounted)}.</strong> Every package
            contributes exactly once. Both gaps are zero, but the access violations remain.
          </p>
          <p>
            Stripping order is a simplified test of access. This model does not assess bench
            geometry or slope stability.
          </p>
        </div>
      </div>
    </section>
  )
}

function PackageTable({ row, item, select }: SectionProps) {
  return (
    <section className="lab-packages">
      <h2>Packages in Year {row.year}</h2>
      <table aria-label={`Package access in Year ${row.year}`}>
        <thead>
          <tr>
            <th scope="col">ID</th>
            <th scope="col">
              Material
              <br />
              Mass
            </th>
            <th scope="col">
              At start
              <br />
              During year
            </th>
            <th scope="col">
              Strip first
              <br />
              Mined in
            </th>
          </tr>
        </thead>
        <tbody>
          {row.packages.map((p) => (
            <tr key={p.id} className={p.id === item.id ? 'lab-current' : ''}>
              <th scope="row">
                <button aria-pressed={p.id === item.id} onClick={() => select(p.id)}>
                  {p.id}
                </button>
              </th>
              <td>
                {material(p)}
                <br />
                {tonnes(p.tonnes)}
              </td>
              <td>
                {p.start}
                <br />
                {p.active ? 'Mined this year' : '—'}
              </td>
              <td>
                {p.predecessor ?? 'None'}
                <br />
                Year {p.minedYear}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        <strong>{item.id}</strong> · {explain(item)}
      </p>
    </section>
  )
}

export function SequencingLab() {
  const [lab] = useState(sequencingLab)
  const [params, setParams] = useSearchParams()
  const { year, first, selected } = labSelection(params)
  const plan = lab.plans.find((plan) => plan.first === first)!
  const row = plan.years[year - 1]
  const item = row.packages.find((p) => p.id === selected)!
  const heading = useRef<HTMLHeadingElement>(null)
  useLayoutEffect(() => heading.current?.focus({ preventScroll: true }), [])
  function choose(changes: Record<string, string>) {
    setParams({ year: String(year), first, package: selected, ...changes }, { replace: true })
  }
  const select = (id: PackageId) => choose({ package: id })
  const selection = { row, item, select }
  return (
    <>
      <title>Sequencing lab | Miningly</title>
      <header className="site-header">
        <div className="container nav-inner">
          <Brand home="/" />
          <Link to="/case-study/" className="outline-button">
            Case study
          </Link>
        </div>
      </header>
      <main className="container lab">
        <div className="eyebrow">Study 2 · Synthetic data</div>
        <h1 tabIndex={-1} ref={heading}>
          Sequencing lab
        </h1>
        <p>Can you reach ore H in Year 2? Choose which waste package to strip in Year 1.</p>
        <div className="lab-controls">
          <div
            className="years"
            role="group"
            aria-label="Choose lab year"
            onKeyDown={navigateChoices}
          >
            {studyYears.map((y) => (
              <button key={y} aria-pressed={year === y} onClick={() => choose({ year: String(y) })}>
                Year {y}
              </button>
            ))}
          </div>
          <div
            className="years"
            role="group"
            aria-label="Choose stripping strategy"
            onKeyDown={navigateChoices}
          >
            {lab.plans.map((p) => (
              <button
                key={p.first}
                aria-pressed={first === p.first}
                onClick={() => choose({ first: p.first })}
              >
                {p.first} first
              </button>
            ))}
          </div>
        </div>
        <div className="lab-grid">
          <div>
            <MineSection {...selection} />
            <div className="lab-detail" role="status" aria-atomic="true">
              <span className="sr-only">
                {first} first, Year {year}.{' '}
              </span>
              <strong>
                {item.id} · {material(item)} · {tonnes(item.tonnes)}
              </strong>
              <p>
                {item.start} at the start of Year {year}. {item.active && 'Mined this year. '}
                {explain(item)}
              </p>
            </div>
          </div>
          <Comparison lab={lab} first={first} year={year} />
        </div>
        <AccessComparison lab={lab} />
        <div className="lab-grid lab-bottom">
          <PackageTable {...selection} />
          <section>
            <h2>
              {first} first · {plan.name}
            </h2>
            <table aria-label={first + ' first schedule'}>
              <thead>
                <tr>
                  <th scope="col">Year</th>
                  <th scope="col">Packages</th>
                  <th scope="col">Moved</th>
                  <th scope="col">PV (USD)</th>
                </tr>
              </thead>
              <tbody>
                {plan.years.map((y) => (
                  <tr key={y.year} className={year === y.year ? 'lab-current' : ''}>
                    <th scope="row" aria-current={year === y.year}>
                      {y.year}
                    </th>
                    <td>{y.mined}</td>
                    <td>{tonnes(y.movedT)}</td>
                    <td>{usd(y.pvUsd)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            <p>
              Each year the mine can move {tonnes(study2.mining_capacity_t_per_year)} and the plant
              can process {tonnes(study2.plant_capacity_t_per_year)}. All ore goes straight to the
              plant. Packages stay whole. Strip WH before H and WM before M, always in an earlier
              year.
            </p>
            <p>
              Only {lab.feasible} of {lab.checked} schedules meet all constraints. We discount the
              operating contribution at each year’s end at {rate} to find its present value (PV).
              The total excludes capital, fixed overhead and closure. This example is separate from
              the five-year Planner.
            </p>
            <Link className="text-link" to="/access-study/">
              Read Study 2 · Why strip more waste in Year 1?
            </Link>
          </section>
        </div>
      </main>
    </>
  )
}
