import { describe, it, expect } from 'vitest'
import {
  generateTernarySearchSteps,
  ternarySearch,
} from '../searching/ternarySearchSteps'

describe('R62-T001 ternary search regression', () => {
  it('finds target 7 in sorted [1, 3, 5, 7, 9] at index 3', () => {
    const input = [1, 3, 5, 7, 9]
    const index = ternarySearch(input, 7)
    const steps = generateTernarySearchSteps(input, 7)
    const lastStep = steps[steps.length - 1]

    expect(index).toBe(3)
    expect(lastStep.type).toBe('found')
    expect(lastStep.foundIndex).toBe(3)
    expect(input).toEqual([1, 3, 5, 7, 9])
  })

  it('returns -1 and a not-found step when target 4 is missing from [1, 3, 5, 7, 9]', () => {
    const steps = generateTernarySearchSteps([1, 3, 5, 7, 9], 4)
    const lastStep = steps[steps.length - 1]

    expect(ternarySearch([1, 3, 5, 7, 9], 4)).toBe(-1)
    expect(lastStep.type).toBe('not-found')
    expect(lastStep.foundIndex).toBeNull()
  })

  it('handles empty input [] according to the not-found contract', () => {
    const steps = generateTernarySearchSteps([], 7)
    const lastStep = steps[steps.length - 1]

    expect(ternarySearch([], 7)).toBe(-1)
    expect(lastStep.type).toBe('not-found')
    expect(lastStep.foundIndex).toBeNull()
    expect(lastStep.array).toEqual([])
  })
})
