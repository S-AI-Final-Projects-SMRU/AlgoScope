import { describe, it, expect } from 'vitest'
import {
  computeInterpolationProbe,
  interpolationSearch,
  generateInterpolationSearchSteps,
} from './interpolation-search'

describe('R62-T006 interpolation search regression', () => {
  it('finds target 30 in sorted [10, 20, 30, 40] at index 2', () => {
    const input = [10, 20, 30, 40]
    const index = interpolationSearch(input, 30)
    const steps = generateInterpolationSearchSteps(input, 30)
    const lastStep = steps[steps.length - 1]

    expect(index).toBe(2)
    expect(lastStep.type).toBe('found')
    expect(lastStep.foundIndex).toBe(2)
    expect(input).toEqual([10, 20, 30, 40])
  })

  it('handles all-equal arrays without dividing by zero', () => {
    const allEqual = [5, 5, 5, 5]

    expect(computeInterpolationProbe(allEqual, 0, 3, 5)).toBe(0)
    expect(Number.isFinite(computeInterpolationProbe(allEqual, 0, 3, 5))).toBe(
      true
    )

    expect(interpolationSearch(allEqual, 5)).toBe(0)
    expect(interpolationSearch(allEqual, 3)).toBe(-1)
    expect(interpolationSearch(allEqual, 9)).toBe(-1)

    const hitSteps = generateInterpolationSearchSteps(allEqual, 5)
    expect(hitSteps[hitSteps.length - 1].type).toBe('found')
    expect(hitSteps[hitSteps.length - 1].foundIndex).toBe(0)

    const missSteps = generateInterpolationSearchSteps(allEqual, 9)
    expect(missSteps[missSteps.length - 1].type).toBe('not-found')
    expect(missSteps[missSteps.length - 1].foundIndex).toBeNull()
  })

  it('handles single-element, missing, and empty inputs cleanly', () => {
    expect(interpolationSearch([30], 30)).toBe(0)
    expect(interpolationSearch([30], 10)).toBe(-1)
    expect(interpolationSearch([10, 20, 30, 40], 25)).toBe(-1)
    expect(interpolationSearch([], 30)).toBe(-1)

    const emptySteps = generateInterpolationSearchSteps([], 30)
    expect(emptySteps[emptySteps.length - 1].type).toBe('not-found')
    expect(emptySteps[emptySteps.length - 1].array).toEqual([])
  })
})
