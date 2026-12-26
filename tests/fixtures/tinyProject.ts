import type { MineProject } from '../../src/domain/project'

export function tinyProject(mask: number, rate: number): MineProject {
  // Independently toggle the ore amount in each of five years (32 schedules).
  return {
    name: 'Synthetic five-year schedule',
    schedule: [0, 0.713456789, 0.09, 0.8, 0.55].map((cu_grade_pct, i) => ({
      year: i + 1,
      ore_t: mask & (1 << i) ? [5, 4, 3, 5, 4][i] : [1, 0, 2, 1, 0][i],
      waste_t: [1, 3, 2, 0, 2][i],
      cu_grade_pct,
    })),
    assumptions: {
      mining_capacity_t_per_year: 7.75,
      plant_capacity_t_per_year: 5.25,
      cu_recovery_pct: 87,
      cu_price_usd_per_t: 7500,
      mining_cost_usd_per_t_moved: 3,
      processing_cost_usd_per_t_ore: 12,
      fixed_cost_usd_per_year: 7,
      initial_capex_usd: 173,
      closure_cost_usd: 9,
      discount_rate_pct: rate,
    },
  }
}
