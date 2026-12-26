import type { Scenarios } from './scenarios'

export interface History {
  current: Scenarios
  last?: { before: Scenarios; label: string; restoreActive?: boolean }
  editing?: string
}

// Inputs update the live model on every keystroke or movement. Keep just the
// immutable snapshot from before the first change in this interaction.
export function record(
  history: History,
  current: Scenarios,
  label: string,
  editing?: string,
): History {
  const last =
    editing && editing === history.editing ? history.last : { before: history.current, label }
  return { current, last, editing }
}

export function finish(history: History): History {
  return history.editing ? { ...history, editing: undefined } : history
}

export function undo(history: History): History {
  if (!history.last) return history
  const { before, restoreActive } = history.last
  if (restoreActive || !before.b) return { current: before }
  return { current: { ...before, active: history.current.active } }
}
