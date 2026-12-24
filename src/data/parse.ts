import { OPERATING_YEARS, type AnnualPlan, type EconomicAssumptions } from '../domain/project'

const scheduleHeader = 'year,ore_t,waste_t,cu_grade_pct'

// Numeric CSV as specified in docs/mo-hinh.md. No quotes or thousands separators.
export function parseSchedule(csv: string): AnnualPlan[] {
  const [header, ...rows] = csv.trim().split(/\r?\n/)
  if (header !== scheduleHeader) throw new Error(`Cần đúng tên cột và đơn vị ${scheduleHeader}`)
  if (rows.length !== OPERATING_YEARS) throw new Error('Cần đúng 5 dòng cho năm 1–5.')

  const seen = new Set<number>()
  return rows
    .map((row, index) => {
      const cells = row.split(',').map((cell) => cell.trim())
      const line = `Dòng ${index + 2}`
      if (cells.length !== 4) throw new Error(`${line} cần đúng 4 cột.`)

      function read(column: number) {
        const value = cells[column]
        if (!/^\d+(\.\d+)?$/.test(value) || !Number.isFinite(Number(value))) {
          throw new Error(`${line}, cột ${column + 1} cần số không âm, dùng dấu chấm thập phân.`)
        }
        if (column < 3 && (!Number.isSafeInteger(Number(value)) || value.includes('.'))) {
          throw new Error(`${line}, cột ${column + 1} cần số nguyên.`)
        }
        return Number(value)
      }

      const year = read(0)
      if (year < 1 || year > OPERATING_YEARS || seen.has(year)) {
        throw new Error(`${line} cần một năm từ 1–5, không trùng năm.`)
      }
      seen.add(year)
      const cu_grade_pct = read(3)
      if (cu_grade_pct > 100) throw new Error(`${line} cần hàm lượng Cu trong khoảng 0–100%.`)
      return { year, ore_t: read(1), waste_t: read(2), cu_grade_pct }
    })
    .sort((a, b) => a.year - b.year)
}

export function parseAssumptions(input: unknown): EconomicAssumptions {
  if (!input || typeof input !== 'object' || Array.isArray(input)) {
    throw new Error('Cần một đối tượng JSON chứa giả định kinh tế.')
  }
  function read(
    key: keyof EconomicAssumptions,
    range: 'capacity' | 'percent' | 'nonnegative' = 'nonnegative',
  ) {
    const value = (input as Record<string, unknown>)[key]
    if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
      throw new Error(`${key} cần số hữu hạn không âm. Kiểm tra tên trường và đơn vị.`)
    }
    if (range === 'capacity' && value === 0) throw new Error(`${key} phải lớn hơn 0 t/năm.`)
    if (range === 'percent' && value > 100) throw new Error(`${key} cần nằm trong khoảng 0–100%.`)
    return value
  }
  return {
    mining_capacity_t_per_year: read('mining_capacity_t_per_year', 'capacity'),
    plant_capacity_t_per_year: read('plant_capacity_t_per_year', 'capacity'),
    cu_recovery_pct: read('cu_recovery_pct', 'percent'),
    cu_price_usd_per_t: read('cu_price_usd_per_t'),
    mining_cost_usd_per_t_moved: read('mining_cost_usd_per_t_moved'),
    processing_cost_usd_per_t_ore: read('processing_cost_usd_per_t_ore'),
    fixed_cost_usd_per_year: read('fixed_cost_usd_per_year'),
    initial_capex_usd: read('initial_capex_usd'),
    closure_cost_usd: read('closure_cost_usd'),
    discount_rate_pct: read('discount_rate_pct'),
  }
}
