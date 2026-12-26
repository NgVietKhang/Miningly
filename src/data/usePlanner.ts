import { useCallback, useRef, useState, type SetStateAction } from 'react'
import type { History } from './history'
import { sampleProject } from './sample'
import { timingSample, type Trial } from './timing'
import { startPlanning } from './scenarios'
import { isOriginal, loadProject, saveProject, serialize } from './storage'

export function usePlanner(trial?: Trial) {
  const personal = trial === undefined
  const [initial] = useState(() =>
    personal ? loadProject() : { current: timingSample(trial), warning: undefined },
  )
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
        personal &&
        !warning &&
        next.current !== previous.current &&
        serialize(next.current) !== serialize(previous.current)
      ) {
        setFailure(saveProject(isOriginal(next.current) ? null : serialize(next.current)))
      }
      latest.current = next
      renderHistory(next)
    },
    [personal, warning],
  )

  function reset() {
    setWarning(undefined)
    if (personal) setFailure(saveProject(null))
    latest.current = { current: startPlanning(sampleProject) }
    renderHistory(latest.current)
  }

  return { history, setHistory, reset, original: isOriginal(history.current), warning, failure }
}
