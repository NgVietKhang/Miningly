import { Link, Route, Routes, useLocation, useSearchParams } from 'react-router'
import { lazy, Suspense, useLayoutEffect } from 'react'
import { sampleProject } from './data/sample'
import { defaultTrial, planSearch, readTrial, type Trial } from './data/timing'
import { calculateProject } from './domain/production'
import { CaseStudy } from './pages/CaseStudy'
import { Landing } from './pages/Landing'
import { Planner } from './pages/Planner'

function loadFailure() {
  return {
    default: function StudyUnavailable() {
      return (
        <main className="container missing">
          <title>Load failed | Miningly</title>
          <h1>Study 2 could not load</h1>
          <p role="alert">
            Check your connection or restart the offline demo server, then try again.
          </p>
          <button type="button" className="primary-button" onClick={() => window.location.reload()}>
            Reload page
          </button>
          <Link to="/">Back to home</Link>
        </main>
      )
    },
  }
}

const AccessStudy = lazy(() => import('./pages/AccessStudy').catch(loadFailure))
const SequencingLab = lazy(() => import('./pages/SequencingLab').catch(loadFailure))
const loading = <p role="status">Loading Study 2…</p>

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
    // On a direct visit the browser can look for the fragment before React mounts Home.
    if (pathname === '/' && window.location.hash === '#mo-mau') {
      document.getElementById('mo-mau')?.scrollIntoView({ behavior: 'instant' })
      return
    }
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
      <Route
        path="/access-study"
        element={
          <Suspense fallback={loading}>
            <AccessStudy />
          </Suspense>
        }
      />
      <Route
        path="/sequencing-lab"
        element={
          <Suspense fallback={loading}>
            <SequencingLab />
          </Suspense>
        }
      />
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
