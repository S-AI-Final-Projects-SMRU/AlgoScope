import { describe, it, expect } from 'vitest'
import { generateLCSSteps } from '../dp/dpStepGenerators'

describe('R62-T008 generateLCSSteps regression', () => {
  it('handles smallest valid inputs ("", "" and "A", "A") with independently calculated outputs', () => {
    const empty = generateLCSSteps('', '')
    expect(empty.error).toBeUndefined()
    expect(empty.dp).toEqual([[0]])
    expect(empty.steps).toEqual([])
    expect(empty.strA).toBe('')
    expect(empty.strB).toBe('')

    const single = generateLCSSteps('A', 'A')
    expect(single.error).toBeUndefined()
    expect(single.dp).toEqual([
      [0, 0],
      [0, 1],
    ])
    expect(single.steps).toEqual([
      {
        table: [
          [0, 0],
          [0, 1],
        ],
        activeCell: [1, 1],
        match: true,
        phase: 'fill',
        i: 1,
        j: 1,
      },
      {
        table: [
          [0, 0],
          [0, 1],
        ],
        activeCell: [1, 1],
        phase: 'traceback',
        pathSoFar: [[1, 1]],
        i: 1,
        j: 1,
      },
    ])
  })

  it('computes exact dp table and traceback path for ordinary input ("ABC", "AC")', () => {
    const res = generateLCSSteps('ABC', 'AC')

    expect(res.error).toBeUndefined()
    expect(res.strA).toBe('ABC')
    expect(res.strB).toBe('AC')
    expect(res.dp).toEqual([
      [0, 0, 0],
      [0, 1, 1],
      [0, 1, 1],
      [0, 1, 2],
    ])
    // 3 * 2 = 6 fill steps + 2 traceback steps for LCS "AC"
    expect(res.steps).toHaveLength(8)
    expect(res.steps[res.steps.length - 1]).toEqual({
      table: [
        [0, 0, 0],
        [0, 1, 1],
        [0, 1, 1],
        [0, 1, 2],
      ],
      activeCell: [1, 1],
      phase: 'traceback',
      pathSoFar: [
        [3, 2],
        [1, 1],
      ],
      i: 1,
      j: 1,
    })
  })

  it('returns an explicit error state for unsupported inputs (preconditions: dpStepGenerators.js lines 3, 13-14 & 20; DPVisualizer.jsx line 331) and recovers on a subsequent valid run', () => {
    // Preconditions:
    // - src/algorithms/dp/dpStepGenerators.js line 3: guards typeof a === 'string' && typeof b === 'string'
    // - src/algorithms/dp/dpStepGenerators.js lines 13-14: reads a.length and b.length
    // - src/algorithms/dp/dpStepGenerators.js line 20: indexes a[i - 1] === b[j - 1]
    // - src/components/dynamicProgramming/DPVisualizer.jsx line 331: calls strB.split('')
    const invalidInputs = [
      [null, 'AC'],
      ['ABC', undefined],
      ['ABC', 123],
      [['A'], 'A'],
    ]

    for (const [badA, badB] of invalidInputs) {
      const errRes = generateLCSSteps(badA, badB)
      expect(typeof errRes.error).toBe('string')
      expect(errRes.error.length).toBeGreaterThan(0)
      expect(errRes.steps).toEqual([])
      expect(errRes.dp).toEqual([])
      expect(errRes.strA).toBe('')
      expect(errRes.strB).toBe('')
    }

    // Subsequent valid run still succeeds cleanly
    const validAfterError = generateLCSSteps('ABC', 'AC')
    expect(validAfterError.error).toBeUndefined()
    expect(validAfterError.dp[3][2]).toBe(2)
    expect(validAfterError.steps).toHaveLength(8)
  })
})
