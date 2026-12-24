import { describe, expect, it } from 'vitest'
import { calculateProject, capacityUsage } from '../domain/production'
import { createDraft, editDraft } from './draft'
import { sampleProject } from './sample'

const ore = { year: 1, field: 'ore_t' } as const
const waste = { year: 1, field: 'waste_t' } as const
const mine = { field: 'mining_capacity_t_per_year' } as const
const plant = { field: 'plant_capacity_t_per_year' } as const

describe('Công suất trên bản nháp từ A', () => {
  it('tách vật liệu và quặng, chạm ngưỡng vẫn đạt ở năm 2, 3 và 4', () => {
    const project = calculateProject(createDraft(sampleProject).inputs)
    expect(project.capacityViolations).toEqual([])
    const usage = project.schedule.map((plan) => capacityUsage(plan, project.assumptions))
    expect(usage[0]).toEqual([
      { type: 'mining', usedT: 4_400_000, limitT: 5_000_000, usedPct: 88, marginT: 600_000 },
      { type: 'plant', usedT: 1_200_000, limitT: 2_000_000, usedPct: 60, marginT: 800_000 },
    ])
    expect(usage[1][0]).toMatchObject({ usedT: 5_000_000, usedPct: 100, marginT: 0 })
    for (const year of [3, 4]) {
      expect(usage[year - 1][1]).toMatchObject({ usedT: 2_000_000, usedPct: 100, marginT: 0 })
    }
  })

  it.each([
    [1_900_000, 3_200_000, 46_820_000, [{ year: 1, type: 'mining', excessT: 100_000 }]],
    [2_100_000, 2_400_000, 55_580_000, [{ year: 1, type: 'plant', excessT: 100_000 }]],
    [
      2_100_000,
      3_200_000,
      53_180_000,
      [
        { year: 1, type: 'mining', excessT: 300_000 },
        { year: 1, type: 'plant', excessT: 100_000 },
      ],
    ],
  ] as const)(
    'năm 1 nhập %i t quặng và %i t đất đá, giữ nguyên sản lượng',
    (oreT, wasteT, cashFlowUsd, expected) => {
      const draft = editDraft(createDraft(sampleProject), ore, String(oreT))
      const project = calculateProject(editDraft(draft, waste, String(wasteT)).inputs)
      expect(project.capacityViolations).toEqual(expected)
      expect(project.schedule[0]).toMatchObject({ ore_t: oreT, waste_t: wasteT, cashFlowUsd })
      expect(project.schedule[3].ore_t).toBe(2_000_000)
    },
  )

  it('hạ hai công suất, giữ số hợp lệ khi nhập sai, sửa và khôi phục', () => {
    const draft = editDraft(
      editDraft(createDraft(sampleProject), mine, '4800000'),
      plant,
      '1700000',
    )
    const invalid = editDraft(editDraft(draft, mine, '0'), plant, '')
    const project = calculateProject(invalid.inputs)
    expect(project.capacityViolations).toEqual([
      { year: 2, type: 'mining', excessT: 200_000 },
      { year: 2, type: 'plant', excessT: 100_000 },
      { year: 3, type: 'plant', excessT: 300_000 },
      { year: 4, type: 'plant', excessT: 300_000 },
    ])
    expect(project.npvUsd).toBeCloseTo(17_812_255.75)
    const fixed = editDraft(invalid, plant, '2000000')
    expect(calculateProject(fixed.inputs).capacityViolations).toEqual([
      project.capacityViolations[0],
    ])
    expect(calculateProject(createDraft(sampleProject).inputs).capacityViolations).toEqual([])
  })

  it('phân biệt chênh lệch nhỏ hơn một tấn dù phần trăm làm tròn là 100%', () => {
    const draft = editDraft(createDraft(sampleProject), plant, '1999999,75')
    const project = calculateProject(draft.inputs)
    expect(project.capacityViolations).toEqual([
      { year: 3, type: 'plant', excessT: 0.25 },
      { year: 4, type: 'plant', excessT: 0.25 },
    ])
  })

  it('hai ngưỡng trùng nhau, một năm không khai thác', () => {
    const draft = editDraft(editDraft(createDraft(sampleProject), ore, '0'), waste, '0')
    const project = calculateProject(editDraft(draft, plant, '5000000').inputs)
    expect(project.capacityViolations).toEqual([])
    expect(capacityUsage(project.schedule[0], project.assumptions)).toMatchObject([
      { type: 'mining', usedPct: 0, marginT: 5_000_000 },
      { type: 'plant', usedPct: 0, marginT: 5_000_000 },
    ])
  })
})
