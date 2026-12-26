import { sampleProject } from './sample'
import { copyA, moveOre, startPlanning } from './scenarios'

export const trials = [0, 400_000, 600_000, 700_000] as const
export type Trial = (typeof trials)[number]
export const defaultTrial = 400_000

// A malformed sample link must never fall through to the personal Planner.
export function readTrial(params: URLSearchParams): Trial | null | undefined {
  const names = params.getAll('demo')
  const amounts = params.getAll('tonnes')
  if (!names.length && !amounts.length) return undefined
  if (names.length !== 1 || names[0] !== 'timing' || amounts.length > 1) return null
  if (!amounts.length) return defaultTrial
  return trials.find((value) => String(value) === amounts[0]) ?? null
}

export function planSearch(year: number, trial?: Trial) {
  return trial === undefined ? '?year=' + year : `?demo=timing&tonnes=${trial}&year=${year}`
}

// Use the same pre-transfer schedule and whole-tonne calculation as manual edits.
export function timingSample(tonnes: Trial) {
  const state = copyA(startPlanning(sampleProject))
  const b = moveOre(state.b, String(tonnes))
  if (b.error) throw new Error(b.error)
  return { ...state, b }
}
