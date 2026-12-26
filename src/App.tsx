import { Link, Route, Routes, useLocation, useSearchParams } from 'react-router'
import { useLayoutEffect } from 'react'
import { sampleProject } from './data/sample'
import { defaultTrial, planSearch, readTrial, type Trial } from './data/timing'
import { calculateProject } from './domain/production'
import { AccessStudy } from './pages/AccessStudy'
import { CaseStudy } from './pages/CaseStudy'
import { Landing } from './pages/Landing'
import { Planner } from './pages/Planner'
import { SequencingLab } from './pages/SequencingLab'

const project = calculateProject(sampleProject)

export function App() {
  const [params, setParams] = useSearchParams()
  const { pathname } = useLocation()
  const { schedule } = project
  const years = params.getAll('year')
  const year =
    years.length === 1 ? (schedule.find((plan) => String(plan.year) === years[0])?.year ?? 1) : 1
  const trial = readTrial(params)

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  function select(year: number, amount?: Trial) {
    setParams(planSearch(year, amount), { replace: true })
  }

  const props = {
    project,
    selected: schedule[year - 1],
    selectYear: (year: number) => select(year, trial ?? undefined),
  }
  const home = '/' + planSearch(year, trial ?? undefined)
  return (
    <Routes>
      <Route path="/access-study" element={<AccessStudy />} />
      <Route path="/sequencing-lab" element={<SequencingLab />} />
      <Route
        path="/"
        element={
          <Landing
            {...props}
            home={home}
            trial={trial ?? defaultTrial}
            onTrial={(amount) => select(year, amount)}
          />
        }
      />
      <Route
        path="/case-study"
        element={<CaseStudy home={home} year={year} trial={trial ?? defaultTrial} />}
      />
      <Route
        path="/planner"
        element={
          trial === null ? (
            <main className="container missing">
              <title>Invalid sample link | Miningly</title>
              <h1>Invalid sample link</h1>
              <p>Choose a transfer on the home page. Your personal plan is untouched.</p>
              <Link to={home}>Back to home</Link>
            </main>
          ) : (
            <Planner
              key={trial ?? 'personal'}
              year={year}
              trial={trial}
              home={home}
              selectYear={props.selectYear}
            />
          )
        }
      />
      <Route
        path="*"
        element={
          <main className="container missing">
            <title>Page not found | Miningly</title>
            <h1>Page not found</h1>
            <Link to="/">Back to home</Link>
          </main>
        }
      />
    </Routes>
  )
}
