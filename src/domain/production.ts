import type { AnnualPlan, EconomicAssumptions, MineProject } from './project'

export function production(plan: Readonly<AnnualPlan>, assumptions: Readonly<EconomicAssumptions>) {
  const movedT = plan.ore_t + plan.waste_t
  const strippingRatio = plan.ore_t === 0 ? null : plan.waste_t / plan.ore_t
  const containedCuT = plan.ore_t * (plan.cu_grade_pct / 100)
  const recoveredCuT = containedCuT * (assumptions.cu_recovery_pct / 100)

  // All ore is processed in the year it is mined. Waste only incurs mining costs.
  const revenueUsd = recoveredCuT * assumptions.cu_price_usd_per_t
  const miningCostUsd = movedT * assumptions.mining_cost_usd_per_t_moved
  const processingCostUsd = plan.ore_t * assumptions.processing_cost_usd_per_t_ore
  const fixedCostUsd = assumptions.fixed_cost_usd_per_year
  const operatingCostUsd = miningCostUsd + processingCostUsd + fixedCostUsd

  return {
    movedT,
    strippingRatio,
    containedCuT,
    recoveredCuT,
    revenueUsd,
    miningCostUsd,
    processingCostUsd,
    fixedCostUsd,
    operatingCostUsd,
  }
}

export type AnnualResult = AnnualPlan & ReturnType<typeof production>

export interface CalculatedProject extends MineProject {
  schedule: readonly AnnualResult[]
}

export function calculateProject(project: MineProject): CalculatedProject {
  return {
    ...project,
    schedule: project.schedule.map((plan) => ({
      ...plan,
      ...production(plan, project.assumptions),
    })),
  }
}
