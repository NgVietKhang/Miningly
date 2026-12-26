import type { EconomicAssumptions } from '../domain/project'

export const assumptionGroups: {
  title: string
  fields: [keyof EconomicAssumptions, string, string][]
}[] = [
  {
    title: 'Capacity and recovery',
    fields: [
      ['mining_capacity_t_per_year', 'Mine capacity', 't/year'],
      ['plant_capacity_t_per_year', 'Plant capacity', 't/year'],
      ['cu_recovery_pct', 'Recovery', '%'],
    ],
  },
  {
    title: 'Price and operating costs',
    fields: [
      ['cu_price_usd_per_t', 'Copper price', 'USD/t Cu'],
      ['mining_cost_usd_per_t_moved', 'Mining cost', 'USD/t moved'],
      ['processing_cost_usd_per_t_ore', 'Processing cost', 'USD/t ore'],
      ['fixed_cost_usd_per_year', 'Fixed cost', 'USD/year'],
    ],
  },
  {
    title: 'Capital, closure and discounting',
    fields: [
      ['initial_capex_usd', 'Initial capital expenditure (Year 0)', 'USD'],
      ['closure_cost_usd', 'Closure cost (end of Year 5)', 'USD'],
      ['discount_rate_pct', 'Real discount rate', '%/year'],
    ],
  },
]
