import { OPERATING_YEARS, type AnnualPlan } from '../domain/project'
import { parseField } from './draft'

const columns = ['year', 'ore_t', 'waste_t', 'cu_grade_pct'] as const
const header = columns.join('\t')

export function parsePaste(text: string): { errors: string[]; schedule?: AnnualPlan[] } {
  // Never trim the whole table. A final tab represents an empty grade.
  const lines = text.replace(/(\r\n?|\n)$/, '').split(/\r\n?|\n/)
  const first = lines[0].split('\t').map((cell) => cell.trim())
  const hasHeader = first.some((cell) => columns.some((name) => name === cell))
  const rows = lines.slice(Number(hasHeader))
  const errors: string[] = []
  const schedule: AnnualPlan[] = []
  const seen = new Set<number>()

  if (hasHeader && first.join('\t') !== header) {
    const wrong = columns.findIndex((name, i) => first[i] !== name)
    errors.push(
      `Row 1, column ${wrong < 0 ? 5 : wrong + 1} · Invalid header. Use ${columns.join(', ')} or omit the header.`,
    )
  }
  if (rows.length > OPERATING_YEARS) {
    errors.push(
      `Row ${OPERATING_YEARS + 1 + Number(hasHeader)}, column 1 · Extra row. Paste only five operating years.`,
    )
  }
  for (const [index, row] of rows.slice(0, OPERATING_YEARS).entries()) {
    const line = index + 1 + Number(hasHeader)
    const cells = row.split('\t').map((cell) => cell.trim())
    if (cells.length !== columns.length) {
      errors.push(
        `Row ${line}, column ${Math.min(cells.length, 4) + 1} · Found ${cells.length} column${cells.length === 1 ? '' : 's'}. Paste exactly four tab-separated columns.`,
      )
    }
    function read(column: number) {
      const key = columns[column]
      const cell = cells[column] ?? ''
      const value = key === 'year' ? Number(cell) : parseField(key, cell)
      const location = `Row ${line}, column ${column + 1} (${key}) · `
      if (!cell) errors.push(location + 'Empty cell. Enter a value.')
      else if (typeof value === 'string') errors.push(location + value)
      else if (key !== 'year') return value
      else if (!/^\d+$/.test(cell) || value < 1 || value > OPERATING_YEARS)
        errors.push(location + 'Enter a whole year from 1 to 5.')
      else if (seen.has(value))
        errors.push(location + `Duplicate year ${value}. Replace it with the missing year.`)
      else {
        seen.add(value)
        return value
      }
    }
    const [year, ore_t, waste_t, cu_grade_pct] = columns.map((_, i) => read(i))
    if (year && ore_t !== undefined && waste_t !== undefined && cu_grade_pct !== undefined)
      schedule.push({ year, ore_t, waste_t, cu_grade_pct })
  }
  const missing = Array.from({ length: OPERATING_YEARS }, (_, i) => i + 1).filter(
    (year) => !seen.has(year),
  )
  if (missing.length)
    errors.push(
      `Column 1 (year) · Add the missing year${missing.length === 1 ? '' : 's'} (${missing.join(', ')}). Provide all five rows.`,
    )
  return errors.length ? { errors } : { errors, schedule: schedule.sort((a, b) => a.year - b.year) }
}
