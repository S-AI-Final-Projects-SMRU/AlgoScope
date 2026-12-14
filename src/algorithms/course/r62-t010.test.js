import vm from 'node:vm'
import { describe, it, expect } from 'vitest'
import { kadaneSources, getKadaneSource } from '../kadane/kadaneSources'

const ENTRY_KEY = 'kadane'
const LANGUAGE = 'javascript'

function runKadaneSnippet(code, extraInput) {
  const logs = []
  const sandbox = {
    console: { log: (value) => logs.push(value) },
  }
  vm.runInNewContext(`${code}\nthis.kadane = kadane;`, sandbox)
  return {
    displayedOutput: logs[0],
    customOutput:
      extraInput !== undefined ? sandbox.kadane(extraInput) : undefined,
  }
}

describe('R62-T010 kadaneSources (kadane / javascript)', () => {
  it('treats kadaneSources as a displayed source collection and executes its example plus independent inputs', () => {
    expect(Object.keys(kadaneSources)[0]).toBe(ENTRY_KEY)
    expect(Array.isArray(kadaneSources)).toBe(false)

    const code = getKadaneSource(LANGUAGE)
    expect(code).toBe(kadaneSources[ENTRY_KEY][LANGUAGE].code)

    // Displayed example [-2,1,-3,4,-1,2,1,-5,4] -> subarray [4,-1,2,1] = 6
    const displayed = runKadaneSnippet(code)
    expect(displayed.displayedOutput).toBe(6)

    // Small independently computed inputs
    expect(runKadaneSnippet(code, [-3, -1, -2]).customOutput).toBe(-1)
    expect(runKadaneSnippet(code, [1, -2, 3, 2]).customOutput).toBe(5)
  })

  it('detects a wrong result in a temporary broken copy of the displayed snippet', () => {
    const originalCode = getKadaneSource(LANGUAGE)
    const temporaryWrongCopy = originalCode.replace(
      'let maxSum = arr[0];',
      'let maxSum = 0;'
    )

    expect(temporaryWrongCopy).not.toBe(originalCode)

    // Fails on all-negative input [-3, -1, -2]: returns 0 instead of expected -1
    const wrongResult = runKadaneSnippet(
      temporaryWrongCopy,
      [-3, -1, -2]
    ).customOutput
    expect(wrongResult).toBe(0)
    expect(wrongResult).not.toBe(-1)
  })
})
