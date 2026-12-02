import { createStep } from '../../lib/utils'

/**
 * Generates step-by-step replay frames for iterative ternary search on a sorted array.
 */
export function generateTernarySearchSteps(inputArray = [], target) {
  const arr = Array.isArray(inputArray) ? [...inputArray] : []
  const steps = []
  const n = arr.length

  steps.push(
    createStep({
      lineKey: 'function',
      type: 'start',
      array: arr,
      foundIndex: null,
      message: `Ternary Search starts. Searching for target value: ${target}.`,
      variables: { target, n },
      duration: 700,
    })
  )

  let low = 0
  let high = n - 1

  steps.push(
    createStep({
      lineKey: 'setup',
      type: 'setup',
      array: arr,
      indices: [-1, -1, low, high],
      foundIndex: null,
      message: `Initialize low = ${low} and high = ${high}.`,
      variables: { low, high, target },
      duration: 650,
    })
  )

  while (low <= high) {
    const third = Math.floor((high - low) / 3)
    const mid1 = low + third
    const mid2 = high - third

    steps.push(
      createStep({
        lineKey: 'mid',
        type: 'compare',
        array: arr,
        indices: [mid1, mid2, low, high],
        foundIndex: null,
        message: `Compare target (${target}) with arr[${mid1}] (${arr[mid1]}) and arr[${mid2}] (${arr[mid2]}).`,
        variables: { low, high, mid1, mid2, target },
        duration: 750,
      })
    )

    if (arr[mid1] === target) {
      steps.push(
        createStep({
          lineKey: 'found1',
          type: 'found',
          array: arr,
          indices: [mid1, mid2, low, high],
          foundIndex: mid1,
          message: `Target found at index ${mid1}!`,
          variables: { low, high, mid1, mid2, target },
          duration: 1000,
        })
      )
      return steps
    }

    if (arr[mid2] === target) {
      steps.push(
        createStep({
          lineKey: 'found2',
          type: 'found',
          array: arr,
          indices: [mid1, mid2, low, high],
          foundIndex: mid2,
          message: `Target found at index ${mid2}!`,
          variables: { low, high, mid1, mid2, target },
          duration: 1000,
        })
      )
      return steps
    }

    if (target < arr[mid1]) {
      high = mid1 - 1
    } else if (target > arr[mid2]) {
      low = mid2 + 1
    } else {
      low = mid1 + 1
      high = mid2 - 1
    }

    steps.push(
      createStep({
        lineKey: 'update',
        type: 'bounds-update',
        array: arr,
        indices: [mid1, mid2, low, high],
        foundIndex: null,
        message: `Narrow search range to [${low}, ${high}].`,
        variables: { low, high, mid1, mid2, target },
        duration: 750,
      })
    )
  }

  steps.push(
    createStep({
      lineKey: 'notFound',
      type: 'not-found',
      array: arr,
      foundIndex: null,
      message: `low (${low}) > high (${high}). Target ${target} not found.`,
      variables: { target, low, high },
      duration: 900,
    })
  )

  return steps
}

/**
 * Pure ternary search returning the target index, or -1 if not found.
 */
export function ternarySearch(inputArray = [], target) {
  const steps = generateTernarySearchSteps(inputArray, target)
  const lastStep = steps[steps.length - 1]
  return lastStep?.foundIndex ?? -1
}
