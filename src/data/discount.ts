import { calculateProject, type CalculatedProject } from '../domain/production'
import type { Comparison } from './scenarios'

// Match the comparison and CSV dialogs when judging differences below half a cent.
export function atCent(value: number) {
  return Math.abs(value) < 0.005 ? 0 : value
}

export function discountTrial(a: CalculatedProject, comparison?: Comparison) {
  const rate = a.assumptions.discount_rate_pct
  const referenceRate = rate || 10
  function reference(project: CalculatedProject) {
    if (rate) return project
    return calculateProject({
      ...project,
      assumptions: { ...project.assumptions, discount_rate_pct: referenceRate },
    })
  }

  // At zero discount every PV is the original cash flow, including year zero.
  const base = reference(a)
  const alternative = comparison && reference(comparison.b)
  const before = alternative ? alternative.npvUsd - base.npvUsd : base.npvUsd
  const zero = comparison ? comparison.totals.cash.delta : a.totalCashFlowUsd
  const answer = Math.sign(atCent(comparison ? zero : zero - before))
  return { referenceRate, base, alternative, before, zero, answer }
}

export type Trial = ReturnType<typeof discountTrial>
