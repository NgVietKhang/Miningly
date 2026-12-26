import type { Study2 } from '../domain/study2'

// Synthetic three-year access example. Prices are in constant USD per metric tonne.
// Every ore package is processed when mined. Waste has no copper grade or processing cost.
export const study2: Study2 = {
  mining_capacity_t_per_year: 600_000,
  plant_capacity_t_per_year: 300_000,
  cu_recovery_pct: 90,
  cu_price_usd_per_t: 8_000,
  mining_cost_usd_per_t_moved: 3,
  processing_cost_usd_per_t_ore: 12,
  discount_rate_pct: 10,
  packages: [
    { id: 'L', material: 'ore', tonnes: 300_000, cu_grade_pct: 0.45, predecessor: null },
    { id: 'WH', material: 'waste', tonnes: 300_000, cu_grade_pct: null, predecessor: null },
    { id: 'WM', material: 'waste', tonnes: 200_000, cu_grade_pct: null, predecessor: null },
    { id: 'H', material: 'ore', tonnes: 300_000, cu_grade_pct: 0.9, predecessor: 'WH' },
    { id: 'M', material: 'ore', tonnes: 300_000, cu_grade_pct: 0.6, predecessor: 'WM' },
  ],
}
