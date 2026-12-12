import vm from 'node:vm'
import { describe, it, expect } from 'vitest'
import {
  shellSortSources,
  getShellSortSource,
  generateShellSortSteps,
} from '../sorting/shellSortSteps'

const countOps = (steps) => ({
  totalSteps: steps.length,
  compares: steps.filter((s) => s.type === 'compare').length,
  swaps: steps.filter((s) => s.type === 'swap').length,
})

describe('R62-T009 shellSortSteps regression', () => {
  it('sorts [3, 1, 2], [2, 2, 1], [1, 2, 3], [3, 2, 1] ascending without mutating input', () => {
    const cases = [
      { input: [3, 1, 2], expected: [1, 2, 3] },
      { input: [2, 2, 1], expected: [1, 2, 2] },
      { input: [1, 2, 3], expected: [1, 2, 3] },
      { input: [3, 2, 1], expected: [1, 2, 3] },
    ]

    for (const { input, expected } of cases) {
      const snapshot = [...input]
      const steps = generateShellSortSteps(input)
      const last = steps[steps.length - 1]

      expect(last.type).toBe('complete')
      expect(last.array).toEqual(expected)
      expect(input).toEqual(snapshot)
    }
  })

  it('handles smallest supported collections ([] and [1]) cleanly', () => {
    const emptySteps = generateShellSortSteps([])
    expect(emptySteps[emptySteps.length - 1].array).toEqual([])
    expect(countOps(emptySteps)).toEqual({
      totalSteps: 2,
      compares: 0,
      swaps: 0,
    })

    const singleSteps = generateShellSortSteps([1])
    expect(singleSteps[singleSteps.length - 1].array).toEqual([1])
    expect(countOps(singleSteps)).toEqual({
      totalSteps: 2,
      compares: 0,
      swaps: 0,
    })
  })

  it('records deterministic operation/step counts across three bounded sizes (n = 1, 3, 6)', () => {
    const size1 = countOps(generateShellSortSteps([1]))
    const ordered3 = countOps(generateShellSortSteps([1, 2, 3]))
    const reversed3 = countOps(generateShellSortSteps([3, 2, 1]))
    const reversed6Steps = generateShellSortSteps([6, 5, 4, 3, 2, 1])
    const reversed6 = countOps(reversed6Steps)

    expect(size1).toEqual({ totalSteps: 2, compares: 0, swaps: 0 })
    expect(ordered3).toEqual({ totalSteps: 9, compares: 2, swaps: 0 })
    expect(reversed3).toEqual({ totalSteps: 13, compares: 3, swaps: 3 })
    expect(reversed6Steps[reversed6Steps.length - 1].array).toEqual([
      1, 2, 3, 4, 5, 6,
    ])
    expect(reversed6.compares).toBeGreaterThan(reversed3.compares)
    expect(reversed6.swaps).toBeGreaterThan(reversed3.swaps)
    expect(reversed6.totalSteps).toBeGreaterThan(reversed3.totalSteps)
    expect(reversed3.swaps).toBeGreaterThan(ordered3.swaps)
  })

  it('validates shellSortSources.javascript lineMap and executes snippet in isolated vm', () => {
    const { code, lineMap } = getShellSortSource('javascript')
    const lines = code.split('\n')

    for (const lineNum of Object.values(lineMap)) {
      expect(lineNum).toBeGreaterThanOrEqual(1)
      expect(lineNum).toBeLessThanOrEqual(lines.length)
    }

    expect(shellSortSources.javascript.code).toBe(code)

    const sandbox = {}
    vm.runInNewContext(`${code}\nthis.shellSort = shellSort;`, sandbox)

    const cases = [
      { input: [3, 1, 2], expected: [1, 2, 3] },
      { input: [2, 2, 1], expected: [1, 2, 2] },
      { input: [1, 2, 3], expected: [1, 2, 3] },
      { input: [3, 2, 1], expected: [1, 2, 3] },
      { input: [], expected: [] },
    ]

    for (const { input, expected } of cases) {
      const arr = [...input]
      sandbox.shellSort(arr)
      expect(arr).toEqual(expected)
    }
  })
})
