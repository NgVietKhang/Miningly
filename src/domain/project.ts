export const OPERATING_YEARS = 5

// Store tonnes, USD and percentages (0.65 means 0.65%), matching the file headers.
export interface AnnualPlan {
  year: number
  ore_t: number
  waste_t: number
  cu_grade_pct: number
}

export interface EconomicAssumptions {
  mining_capacity_t_per_year: number
  plant_capacity_t_per_year: number
  cu_recovery_pct: number
  cu_price_usd_per_t: number
  mining_cost_usd_per_t_moved: number
  processing_cost_usd_per_t_ore: number
  fixed_cost_usd_per_year: number
  initial_capex_usd: number
  closure_cost_usd: number
  discount_rate_pct: number
}

export interface MineProject {
  name: string
  schedule: readonly AnnualPlan[]
  assumptions: EconomicAssumptions
}
