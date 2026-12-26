import scheduleCsv from '../../examples/miningly-cu-5y.csv?raw'
import assumptions from '../../examples/miningly-cu-assumptions.json'
import type { MineProject } from '../domain/project'
import { parseAssumptions, parseSchedule } from './parse'

export const sampleProject: MineProject = {
  name: 'An Son Copper Mine',
  schedule: parseSchedule(scheduleCsv),
  assumptions: parseAssumptions(assumptions),
}
