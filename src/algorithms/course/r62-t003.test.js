import vm from 'node:vm'
import { describe, it, expect } from 'vitest'
import { generateZAlgorithmSteps } from '../stringAlgo/zAlgorithmSteps'
import { stringSources } from '../stringAlgo/stringSources'

// Simple independent reference implementation using String.prototype.indexOf
function referenceFindMatches(text, pattern) {
  if (!text || !pattern) return []
  const matches = []
  let pos = 0
  while (pos <= text.length - pattern.length) {
    const foundAt = text.indexOf(pattern, pos)
    if (foundAt === -1) break
    matches.push(foundAt)
    pos = foundAt + 1
  }
  return matches
}

describe('R62-T003 Z-Algorithm regression', () => {
  it('finds overlapping matches [0, 1, 2] for text "aaaa" and pattern "aa"', () => {
    const { matches, steps } = generateZAlgorithmSteps('aaaa', 'aa')
    expect(matches).toEqual([0, 1, 2])
    expect(matches).toEqual(referenceFindMatches('aaaa', 'aa'))
    expect(steps[steps.length - 1].z.slice(3)).toEqual([2, 2, 2, 1])
  })

  it('does not break when text or pattern contains "$"', () => {
    const cases = [
      { text: 'a$a', pattern: 'a', expected: [0, 2] },
      { text: '$$', pattern: '$', expected: [0, 1] },
      { text: 'a$a$a', pattern: 'a$a', expected: [0, 2] },
      { text: 'abc$def', pattern: '$', expected: [3] },
    ]

    for (const { text, pattern, expected } of cases) {
      const { matches } = generateZAlgorithmSteps(text, pattern)
      expect(matches).toEqual(expected)
      expect(matches).toEqual(referenceFindMatches(text, pattern))
    }
  })

  it('handles empty text or pattern cleanly', () => {
    expect(generateZAlgorithmSteps('', 'aa').matches).toEqual([])
    expect(generateZAlgorithmSteps('aaaa', '').matches).toEqual([])
  })

  it('executes stringSources.zalgorithm.javascript.code in an isolated vm context', () => {
    const source = stringSources.zalgorithm.javascript.code.replace(
      /console\.log\(.*\)\s*$/,
      ''
    )
    const sandbox = {}
    vm.runInNewContext(`${source}\nthis.zSearch = zSearch;`, sandbox)

    expect(sandbox.zSearch('aaaa', 'aa')).toEqual([0, 1, 2])
    expect(sandbox.zSearch('a$a', 'a')).toEqual([0, 2])
    expect(sandbox.zSearch('$$', '$')).toEqual([0, 1])
  })
})
