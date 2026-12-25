import { useCallback, useRef, useState, type SetStateAction } from 'react'
import type { History } from './history'
import { sampleProject } from './sample'
import { startPlanning } from './scenarios'
import { isOriginal, loadProject, saveProject, serialize } from './storage'

export function usePlanner() {
  const [initial] = useState(loadProject)
  const [history, renderHistory] = useState<History>({ current: initial.current })
  const [warning, setWarning] = useState(initial.warning)
  const [failure, setFailure] = useState<string>()
  // Blur and the next edit can occur before React renders. Keep the latest
  // history for those events and keep storage writes outside React updaters.
  const latest = useRef(history)
  const setHistory = useCallback(
    (update: SetStateAction<History>) => {
      const previous = latest.current
      const next = typeof update === 'function' ? update(previous) : update
      if (
        !warning &&
        next.current !== previous.current &&
        serialize(next.current) !== serialize(previous.current)
      ) {
        setFailure(saveProject(isOriginal(next.current) ? null : serialize(next.current)))
      }
      latest.current = next
      renderHistory(next)
    },
    [warning],
  )

  function reset() {
    setWarning(undefined)
    setFailure(saveProject(null))
    latest.current = { current: startPlanning(sampleProject) }
    renderHistory(latest.current)
  }

  return { history, setHistory, reset, original: isOriginal(history.current), warning, failure }
}
