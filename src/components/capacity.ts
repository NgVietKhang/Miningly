import type { CalculatedProject, CapacityViolation } from '../domain/production'
import { quantity } from './shared'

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
