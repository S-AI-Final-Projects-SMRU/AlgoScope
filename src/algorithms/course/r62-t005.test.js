import { describe, it, expect, vi, afterEach } from 'vitest'
import {
  generateSeededMatrix,
  generateMatrixSpiralSteps,
  spiralOrder,
  scheduleSpiralReplay,
} from './matrix-spiral-traversal'

afterEach(() => {
  vi.useRealTimers()
})

describe('R62-T005 matrix spiral traversal regression', () => {
  it('traverses [[1,2,3],[4,5,6]] into [1,2,3,6,5,4]', () => {
    const matrix = [
      [1, 2, 3],
      [4, 5, 6],
    ]
    expect(spiralOrder(matrix)).toEqual([1, 2, 3, 6, 5, 4])
  })

  it('covers one-row, one-column, 1x1, and empty matrices', () => {
    expect(spiralOrder([[1, 2, 3, 4]])).toEqual([1, 2, 3, 4])
    expect(spiralOrder([[1], [2], [3], [4]])).toEqual([1, 2, 3, 4])
    expect(spiralOrder([[42]])).toEqual([42])
    expect(spiralOrder([])).toEqual([])
    expect(spiralOrder([[]])).toEqual([])
  })

  it('produces identical replay traces from the same input and seed', () => {
    const matrixA = generateSeededMatrix({ rows: 3, cols: 4, seed: 2026 })
    const matrixB = generateSeededMatrix({ rows: 3, cols: 4, seed: 2026 })
    const matrixOther = generateSeededMatrix({ rows: 3, cols: 4, seed: 99 })

    expect(matrixA).toEqual(matrixB)
    expect(matrixA).not.toEqual(matrixOther)

    const traceA = generateMatrixSpiralSteps(matrixA, { seed: 2026 })
    const traceB = generateMatrixSpiralSteps(matrixB, { seed: 2026 })
    expect(traceA).toEqual(traceB)
  })

  it('controls animation timing deterministically with fake timers and speed', () => {
    vi.useFakeTimers()

    const steps = generateMatrixSpiralSteps(
      [
        [1, 2, 3],
        [4, 5, 6],
      ],
      { seed: 7, stepDuration: 400 }
    )
    const seen = []
    let finishedResult = null

    const stop = scheduleSpiralReplay({
      steps,
      speed: 2, // calculateStepDelay(400, 2, 120) === 200ms
      onStep: (step) => seen.push(step.type),
      onComplete: (res) => {
        finishedResult = res
      },
    })

    expect(seen).toEqual(['start'])

    vi.advanceTimersByTime(199)
    expect(seen).toEqual(['start'])

    vi.advanceTimersByTime(1)
    expect(seen).toEqual(['start', 'visit'])

    vi.runAllTimers()
    expect(finishedResult).toEqual([1, 2, 3, 6, 5, 4])
    expect(seen).toHaveLength(steps.length)
    stop()
  })

  it('stops pending scheduled replay steps when cancelled', () => {
    vi.useFakeTimers()

    const steps = generateMatrixSpiralSteps([[1, 2]], { stepDuration: 400 })
    const seen = []
    const stop = scheduleSpiralReplay({
      steps,
      speed: 1,
      onStep: (step) => seen.push(step.type),
    })

    expect(seen).toEqual(['start'])
    stop()
    vi.runAllTimers()
    expect(seen).toEqual(['start'])
  })
})
