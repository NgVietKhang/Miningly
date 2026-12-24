import {
  OPERATING_YEARS,
  type AnnualPlan,
  type EconomicAssumptions,
  type MineProject,
} from './project'

export function containedCopper(plan: Readonly<AnnualPlan>) {
  return (plan.ore_t * plan.cu_grade_pct) / 100
}

export function production(plan: Readonly<AnnualPlan>, assumptions: Readonly<EconomicAssumptions>) {
  const movedT = plan.ore_t + plan.waste_t
  const strippingRatio = plan.ore_t === 0 ? null : plan.waste_t / plan.ore_t
  const containedCuT = containedCopper(plan)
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

export interface CapacityViolation {
  year: number
  type: 'mining' | 'plant'
  excessT: number
}

type CapacityInput = Pick<AnnualResult, 'year' | 'movedT' | 'ore_t'>

export function capacityUsage(
  { movedT, ore_t }: CapacityInput,
  assumptions: Readonly<EconomicAssumptions>,
) {
  function usage(type: CapacityViolation['type'], usedT: number, limitT: number) {
    return { type, usedT, limitT, usedPct: (usedT / limitT) * 100, marginT: limitT - usedT }
  }
  return [
    usage('mining', movedT, assumptions.mining_capacity_t_per_year),
    usage('plant', ore_t, assumptions.plant_capacity_t_per_year),
  ]
}

export function checkCapacity(
  plan: CapacityInput,
  assumptions: Readonly<EconomicAssumptions>,
): CapacityViolation[] {
  return capacityUsage(plan, assumptions).flatMap(({ type, marginT }) =>
    marginT < 0 ? [{ year: plan.year, type, excessT: -marginT }] : [],
  )
}

interface CashFlow {
  year: number
  cashFlowUsd: number
  presentValueUsd: number
}

export interface AnnualResult extends AnnualPlan, ReturnType<typeof production>, CashFlow {
  closureCostUsd: number
}

export interface CalculatedProject extends MineProject {
  schedule: readonly AnnualResult[]
  yearZero: CashFlow
  totalCashFlowUsd: number
  npvUsd: number
  capacityViolations: readonly CapacityViolation[]
}

export function calculateProject(project: MineProject): CalculatedProject {
  const { assumptions } = project
  const initial = -assumptions.initial_capex_usd
  const rate = assumptions.discount_rate_pct / 100
  const schedule = project.schedule.map((plan) => {
    const result = production(plan, assumptions)
    const closureCostUsd = plan.year === OPERATING_YEARS ? assumptions.closure_cost_usd : 0
    const cashFlowUsd = result.revenueUsd - result.operatingCostUsd - closureCostUsd
    return {
      ...plan,
      ...result,
      closureCostUsd,
      cashFlowUsd,
      presentValueUsd: cashFlowUsd / (1 + rate) ** plan.year,
    }
  })

  // Year 0 has no production or operating costs and is not a selectable mining year.
  return {
    name: project.name,
    assumptions: { ...assumptions },
    schedule,
    yearZero: { year: 0, cashFlowUsd: initial, presentValueUsd: initial },
    totalCashFlowUsd: schedule.reduce((sum, row) => sum + row.cashFlowUsd, initial),
    npvUsd: schedule.reduce((sum, row) => sum + row.presentValueUsd, initial),
    capacityViolations: schedule.flatMap((row) => checkCapacity(row, assumptions)),
  }
}

export function compareProjects(base: MineProject, alternative: readonly AnnualPlan[]) {
  const a = calculateProject(base)
  const b = calculateProject({ ...base, schedule: alternative })
  return { a, b, deltaNpvUsd: b.npvUsd - a.npvUsd }
}
