import type { AnnualPlan, EconomicAssumptions } from './project'

export function production(plan: AnnualPlan, assumptions: EconomicAssumptions) {
  const movedT = plan.ore_t + plan.waste_t
  const containedCuT = plan.ore_t * (plan.cu_grade_pct / 100)
  const recoveredCuT = containedCuT * (assumptions.cu_recovery_pct / 100)
  return { movedT, recoveredCuT }
}
