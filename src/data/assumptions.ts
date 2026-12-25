import type { EconomicAssumptions } from '../domain/project'

export const assumptionGroups: {
  title: string
  fields: [keyof EconomicAssumptions, string, string][]
}[] = [
  {
    title: 'Công suất và thu hồi',
    fields: [
      ['mining_capacity_t_per_year', 'Công suất mỏ', 't/năm'],
      ['plant_capacity_t_per_year', 'Công suất tuyển', 't/năm'],
      ['cu_recovery_pct', 'Thực thu Cu', '%'],
    ],
  },
  {
    title: 'Giá và chi phí vận hành',
    fields: [
      ['cu_price_usd_per_t', 'Giá đồng', 'USD/t Cu'],
      ['mining_cost_usd_per_t_moved', 'Khai thác', 'USD/t vật liệu'],
      ['processing_cost_usd_per_t_ore', 'Tuyển quặng', 'USD/t quặng'],
      ['fixed_cost_usd_per_year', 'Chi phí cố định', 'USD/năm'],
    ],
  },
  {
    title: 'Vốn, đóng mỏ và chiết khấu',
    fields: [
      ['initial_capex_usd', 'Vốn đầu tư năm 0', 'USD'],
      ['closure_cost_usd', 'Đóng mỏ cuối năm 5', 'USD'],
      ['discount_rate_pct', 'Chiết khấu thực', '%/năm'],
    ],
  },
]
