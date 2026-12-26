import { Link, Route, Routes, useLocation, useSearchParams } from 'react-router'
import { useLayoutEffect } from 'react'
import { sampleProject } from './data/sample'
import { calculateProject } from './domain/production'
import { Landing } from './pages/Landing'
import { Planner } from './pages/Planner'

const project = calculateProject(sampleProject)

export function App() {
  const [params, setParams] = useSearchParams()
  const { pathname } = useLocation()
  const { schedule } = project
  const selected = schedule.find((plan) => String(plan.year) === params.get('year')) ?? schedule[0]

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })
  }, [pathname])

  function selectYear(year: number) {
    setParams({ year: String(year) }, { replace: true })
  }

  const props = { project, selected, selectYear }
  return (
    <Routes>
      <Route path="/" element={<Landing {...props} />} />
      <Route path="/planner" element={<Planner year={selected.year} selectYear={selectYear} />} />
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
