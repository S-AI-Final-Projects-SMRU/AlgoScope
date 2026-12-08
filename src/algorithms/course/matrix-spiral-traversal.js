import { calculateStepDelay, createStep } from '../../lib/utils'

export function createSeededRng(seed = 1) {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function generateSeededMatrix({
  rows = 3,
  cols = 3,
  seed = 1,
  min = 1,
  max = 99,
} = {}) {
  const nextRand = createSeededRng(seed)
  const span = max - min + 1
  return Array.from({ length: rows }, () =>
    Array.from({ length: cols }, () => min + Math.floor(nextRand() * span))
  )
}

export function generateMatrixSpiralSteps(inputMatrix = [], options = {}) {
  const { seed = 1, stepDuration = 500 } = options
  const matrix = Array.isArray(inputMatrix)
    ? inputMatrix.map((row) => (Array.isArray(row) ? [...row] : []))
    : []

  const rows = matrix.length
  const cols = rows > 0 ? matrix[0].length : 0
  const result = []
  const steps = [
    createStep({
      lineKey: 'start',
      type: 'start',
      array: [],
      message: `Start spiral traversal (${rows}x${cols}).`,
      variables: { rows, cols, seed },
      duration: stepDuration,
    }),
  ]

  if (rows === 0 || cols === 0) {
    steps.push(
      createStep({
        lineKey: 'complete',
        type: 'complete',
        array: [],
        message: 'Empty matrix: traversal complete.',
        variables: { result: [], seed },
        duration: stepDuration,
      })
    )
    return steps
  }

  let top = 0
  let bottom = rows - 1
  let left = 0
  let right = cols - 1

  const visitCell = (row, col, direction) => {
    const value = matrix[row][col]
    result.push(value)
    steps.push(
      createStep({
        lineKey: direction,
        type: 'visit',
        array: [...result],
        indices: [row, col],
        message: `Visit (${row}, ${col}) = ${value} moving ${direction}.`,
        variables: {
          row,
          col,
          value,
          direction,
          top,
          bottom,
          left,
          right,
          seed,
        },
        duration: stepDuration,
      })
    )
  }

  while (top <= bottom && left <= right) {
    for (let c = left; c <= right; c++) visitCell(top, c, 'right')
    top += 1

    for (let r = top; r <= bottom; r++) visitCell(r, right, 'down')
    right -= 1

    if (top <= bottom) {
      for (let c = right; c >= left; c--) visitCell(bottom, c, 'left')
      bottom -= 1
    }

    if (left <= right) {
      for (let r = bottom; r >= top; r--) visitCell(r, left, 'up')
      left += 1
    }
  }

  steps.push(
    createStep({
      lineKey: 'complete',
      type: 'complete',
      array: [...result],
      message: `Traversal complete: [${result.join(', ')}].`,
      variables: { result: [...result], seed },
      duration: stepDuration,
    })
  )

  return steps
}

export function spiralOrder(inputMatrix = [], options = {}) {
  const steps = generateMatrixSpiralSteps(inputMatrix, options)
  return steps[steps.length - 1].array
}

export function scheduleSpiralReplay({
  steps = [],
  speed = 1,
  minDelay = 120,
  onStep,
  onComplete,
} = {}) {
  if (steps.length === 0) {
    onComplete?.([])
    return () => {}
  }

  let index = 0
  let timerId = null
  let cancelled = false

  const emitAndScheduleNext = () => {
    if (cancelled) return
    const current = steps[index]
    onStep?.(current, index)

    if (index >= steps.length - 1) {
      onComplete?.(current.array)
      return
    }

    const delay = calculateStepDelay(current.duration, speed, minDelay)
    timerId = setTimeout(() => {
      index += 1
      emitAndScheduleNext()
    }, delay)
  }

  emitAndScheduleNext()

  return () => {
    cancelled = true
    if (timerId !== null) clearTimeout(timerId)
  }
}
