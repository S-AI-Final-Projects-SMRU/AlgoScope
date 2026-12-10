import vm from 'node:vm'
import { describe, it, expect } from 'vitest'
import {
  BIT_WIDTH,
  MAX_UINT8,
  generateBitOpSteps,
  generatePopcountSteps,
} from '../mathTheory/mathTheorySteps.jsx'
import { bitManipSources } from '../mathTheory/mathTheorySources.jsx'

const countOnes = (bits) => bits.reduce((sum, b) => sum + b, 0)
const bitsToInt = (bits) =>
  bits.reduce((acc, b, idx) => acc + b * 2 ** (bits.length - 1 - idx), 0)

function assertPopcountTrace(n, expectedCount) {
  const steps = generatePopcountSteps(n)
  const initialSnapshot = structuredClone(steps[0])

  expect(steps.length).toBe(expectedCount + 2)
  expect(steps[0].type).toBe('start')
  expect(steps[steps.length - 1].type).toBe('complete')
  expect(steps[steps.length - 1].variables.count).toBe(expectedCount)
  expect(steps[steps.length - 1].variables.value).toBe(0)

  for (const step of steps) {
    expect(step.array).toHaveLength(BIT_WIDTH)
    expect(step.array.every((b) => b === 0 || b === 1)).toBe(true)
    expect(bitsToInt(step.array)).toBe(step.variables.value)
    expect(countOnes(step.array) + step.variables.count).toBe(expectedCount)
  }

  // Earlier snapshots keep distinct references and are not mutated by later steps
  expect(new Set(steps.map((s) => s.array)).size).toBe(steps.length)
  expect(new Set(steps.map((s) => s.variables)).size).toBe(steps.length)
  expect(steps[0]).toEqual(initialSnapshot)
}

describe('R62-T004 bit-manipulation regression', () => {
  it('computes population count 2 for 12 (binary 1100) with invariant checks', () => {
    assertPopcountTrace(12, 2)
  })

  it('computes population count 0 for 0 with invariant checks', () => {
    assertPopcountTrace(0, 0)
  })

  it('enforces the declared 8-bit unsigned integer-width policy [0, 255]', () => {
    assertPopcountTrace(MAX_UINT8, 8)
    expect(() => generatePopcountSteps(-1)).toThrow(RangeError)
    expect(() => generatePopcountSteps(MAX_UINT8 + 1)).toThrow(RangeError)
    expect(() => generatePopcountSteps(1.5)).toThrow(RangeError)
  })

  it('keeps earlier snapshots unmutated in existing generateBitOpSteps', () => {
    const steps = generateBitOpSteps(12, 10, 'AND')
    expect(steps[0].array).toEqual([0, 0, 0, 0, 1, 1, 0, 0])
    expect(steps[steps.length - 1].array).toEqual([0, 0, 0, 0, 1, 0, 0, 0])
    expect(new Set(steps.map((s) => s.array)).size).toBe(steps.length)
    expect(new Set(steps.map((s) => s.variables)).size).toBe(steps.length)
  })

  it('executes bitManipSources.javascript.code in an isolated vm context', () => {
    const logs = []
    const sandbox = { console: { log: (v) => logs.push(v) } }
    vm.runInNewContext(bitManipSources.javascript.code, sandbox)

    expect(logs).toEqual([10, 47, 37, 213, 84, 21])
  })
})
