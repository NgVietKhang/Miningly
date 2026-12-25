import type { CalculatedProject, CapacityViolation } from '../domain/production'
import { number, quantity } from './shared'

export type ReviewCapacity = (violation: CapacityViolation) => void

export function reviewField({ type }: CapacityViolation) {
  return type === 'mining' ? 'waste_t' : 'ore_t'
}

export function violationLabel({ year, type, excessT }: CapacityViolation) {
  return `Năm ${year} · ${type === 'mining' ? 'Mỏ' : 'Nhà máy tuyển'} vượt ${quantity(excessT)} t`
}

export function yearWarning(project: CalculatedProject, year: number) {
  return project.capacityViolations
    .filter((violation) => violation.year === year)
    .map(violationLabel)
    .join('. ')
}

export function reviewAction(violation: CapacityViolation) {
  const field = reviewField(violation) === 'waste_t' ? 'đất đá bóc' : 'quặng khai thác'
  return `Sửa ${field} năm ${violation.year}`
}

export function utilization(percent: number) {
  const rounded = number(percent, 1)
  if (rounded === '0,0' && percent > 0) return '<0,1%'
  if (rounded === '100,0' && percent !== 100) return percent < 100 ? '<100%' : '>100%'
  return `${rounded.replace(/,0$/, '')}%`
}
