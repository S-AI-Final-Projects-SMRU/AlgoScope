import { createStep } from '../../lib/utils'

export function computeInterpolationProbe(arr, low, high, target) {
  if (arr[low] === arr[high]) {
    return low
  }
  return (
    low +
    Math.floor(((target - arr[low]) * (high - low)) / (arr[high] - arr[low]))
  )
}

function executeInterpolationSearch(inputArray = [], target, onEvent) {
  const arr = Array.isArray(inputArray) ? [...inputArray] : []
  let low = 0
  let high = arr.length - 1

  onEvent?.({ kind: 'start', arr, low, high, target })

  while (low <= high && target >= arr[low] && target <= arr[high]) {
    const pos = computeInterpolationProbe(arr, low, high, target)
    const value = arr[pos]
    onEvent?.({ kind: 'probe', arr, low, high, pos, value, target })

    if (value === target) {
      onEvent?.({ kind: 'found', arr, low, high, pos, value, target })
      return pos
    }

    if (arr[low] === arr[high]) {
      break
    }

    if (value < target) {
      low = pos + 1
    } else {
      high = pos - 1
    }

    onEvent?.({ kind: 'bounds', arr, low, high, pos, value, target })
  }

  onEvent?.({ kind: 'not-found', arr, low, high, target })
  return -1
}

export function interpolationSearch(inputArray = [], target) {
  return executeInterpolationSearch(inputArray, target)
}

export function generateInterpolationSearchSteps(inputArray = [], target) {
  const steps = []

  executeInterpolationSearch(inputArray, target, (event) => {
    if (event.kind === 'start') {
      steps.push(
        createStep({
          lineKey: 'setup',
          type: 'start',
          array: event.arr,
          indices: [-1, event.low, event.high],
          foundIndex: null,
          message: `Interpolation Search starts for target ${event.target}.`,
          variables: {
            low: event.low,
            high: event.high,
            target: event.target,
          },
          duration: 650,
        })
      )
    } else if (event.kind === 'probe') {
      steps.push(
        createStep({
          lineKey: 'probe',
          type: 'compare',
          array: event.arr,
          indices: [event.pos, event.low, event.high],
          foundIndex: null,
          message: `Probe index ${event.pos} (value ${event.value}) in [${event.low}, ${event.high}].`,
          variables: {
            low: event.low,
            high: event.high,
            pos: event.pos,
            value: event.value,
            target: event.target,
          },
          duration: 750,
        })
      )
    } else if (event.kind === 'found') {
      steps.push(
        createStep({
          lineKey: 'found',
          type: 'found',
          array: event.arr,
          indices: [event.pos, event.low, event.high],
          foundIndex: event.pos,
          message: `Target ${event.target} found at index ${event.pos}!`,
          variables: {
            low: event.low,
            high: event.high,
            pos: event.pos,
            target: event.target,
          },
          duration: 1000,
        })
      )
    } else if (event.kind === 'bounds') {
      steps.push(
        createStep({
          lineKey: 'bounds',
          type: 'bounds-update',
          array: event.arr,
          indices: [event.pos, event.low, event.high],
          foundIndex: null,
          message: `Update search range to [${event.low}, ${event.high}].`,
          variables: {
            low: event.low,
            high: event.high,
            pos: event.pos,
            target: event.target,
          },
          duration: 700,
        })
      )
    } else if (event.kind === 'not-found') {
      steps.push(
        createStep({
          lineKey: 'notFound',
          type: 'not-found',
          array: event.arr,
          foundIndex: null,
          message: `Target ${event.target} not found.`,
          variables: {
            low: event.low,
            high: event.high,
            target: event.target,
          },
          duration: 900,
        })
      )
    }
  })

  return steps
}
