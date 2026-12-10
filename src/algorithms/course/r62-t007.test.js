import vm from 'node:vm'
import { describe, it, expect } from 'vitest'
import {
  backtrackingSources,
  getBacktrackingSource,
} from '../backtracking/backtrackingSources'

const ENTRY_KEY = 'nqueens'
const LANGUAGE = 'javascript'

describe('R62-T007 backtrackingSources (nqueens / javascript)', () => {
  it('treats backtrackingSources as a displayed code collection and verifies line numbers', () => {
    const entryKeys = Object.keys(backtrackingSources)
    expect(entryKeys[0]).toBe(ENTRY_KEY)

    const entry = backtrackingSources[ENTRY_KEY][LANGUAGE]
    const code = getBacktrackingSource(ENTRY_KEY, LANGUAGE)
    expect(typeof code).toBe('string')
    expect(code).toBe(entry.code)
    expect(Array.isArray(backtrackingSources)).toBe(false)

    const lines = code.split('\n')
    expect(lines).toHaveLength(31)

    const expectedLineOps = {
      1: /function solveNQueens\(n\)/,
      5: /function isSafe\(row, col\)/,
      15: /function solve\(row\)/,
      22: /board\[row\]\[col\] = 'Q'/,
      24: /board\[row\]\[col\] = '\.'\s*\/\/ backtrack/,
      29: /solve\(0\)/,
      30: /return results/,
    }

    for (const [lineNumStr, pattern] of Object.entries(expectedLineOps)) {
      const lineNum = Number(lineNumStr)
      expect(lineNum).toBeGreaterThanOrEqual(1)
      expect(lineNum).toBeLessThanOrEqual(lines.length)
      expect(lines[lineNum - 1]).toMatch(pattern)
    }

    if (entry.lineMap) {
      for (const mappedLine of Object.values(entry.lineMap)) {
        expect(mappedLine).toBeGreaterThanOrEqual(1)
        expect(mappedLine).toBeLessThanOrEqual(lines.length)
      }
    }
  })

  it('executes nqueens javascript snippet in an isolated vm context on default and small inputs', () => {
    const code = getBacktrackingSource(ENTRY_KEY, LANGUAGE)
    const sandbox = {}
    vm.runInNewContext(`${code}\nthis.solveNQueens = solveNQueens;`, sandbox)

    // VisualizerPage default boardSize = 6 yields 4 valid 6-Queens solutions
    const sixQueens = sandbox.solveNQueens(6)
    expect(sixQueens).toHaveLength(4)

    // Hand-computed 4-Queens has exactly 2 symmetric solutions
    expect(sandbox.solveNQueens(4)).toEqual([
      ['.Q..', '...Q', 'Q...', '..Q.'],
      ['..Q.', 'Q...', '...Q', '.Q..'],
    ])

    // Small independently computed inputs: n = 1 (1 solution) and n = 2 (0 solutions)
    expect(sandbox.solveNQueens(1)).toEqual([['Q']])
    expect(sandbox.solveNQueens(2)).toEqual([])
  })
})
