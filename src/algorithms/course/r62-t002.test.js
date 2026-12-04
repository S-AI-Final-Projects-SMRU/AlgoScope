import vm from 'node:vm'
import { describe, it, expect } from 'vitest'
import { kruskalMST } from './kruskal-s-mst-with-union-find'
import { getSource } from '../searching/shortestPathSources'

describe('R62-T002 Kruskal MST regression', () => {
  it('computes MST cost 3 for edges A-B(1), B-C(2), A-C(4)', () => {
    const result = kruskalMST(
      ['A', 'B', 'C'],
      [
        { u: 'A', v: 'B', w: 1 },
        { u: 'B', v: 'C', w: 2 },
        { u: 'A', v: 'C', w: 4 },
      ]
    )

    expect(result.totalCost).toBe(3)
    expect(result.connected).toBe(true)
    expect(result.componentCount).toBe(1)
    expect(result.mstEdges).toEqual([
      { u: 'A', v: 'B', w: 1 },
      { u: 'B', v: 'C', w: 2 },
    ])
  })

  it('handles smallest valid inputs (empty graph and single vertex)', () => {
    const empty = kruskalMST([], [])
    expect(empty.mstEdges).toEqual([])
    expect(empty.totalCost).toBe(0)
    expect(empty.connected).toBe(true)

    const single = kruskalMST(['A'], [])
    expect(single.mstEdges).toEqual([])
    expect(single.totalCost).toBe(0)
    expect(single.connected).toBe(true)
    expect(single.componentCount).toBe(1)
  })

  it('breaks equal-weight ties deterministically without creating cycles', () => {
    const result = kruskalMST(
      ['A', 'B', 'C'],
      [
        { u: 'A', v: 'B', w: 2 },
        { u: 'B', v: 'C', w: 2 },
        { u: 'A', v: 'C', w: 2 },
      ]
    )

    expect(result.totalCost).toBe(4)
    expect(result.mstEdges).toEqual([
      { u: 'A', v: 'B', w: 2 },
      { u: 'B', v: 'C', w: 2 },
    ])
  })

  it('returns an explicit spanning forest on a disconnected graph', () => {
    const result = kruskalMST(
      ['A', 'B', 'C', 'D'],
      [
        { u: 'A', v: 'B', w: 1 },
        { u: 'C', v: 'D', w: 2 },
      ]
    )

    expect(result.connected).toBe(false)
    expect(result.componentCount).toBe(2)
    expect(result.totalCost).toBe(3)
    expect(result.mstEdges).toEqual([
      { u: 'A', v: 'B', w: 1 },
      { u: 'C', v: 'D', w: 2 },
    ])
    expect(result.steps[result.steps.length - 1].type).toBe('forest')
  })

  it('executes the existing JS source snippet in an isolated vm context', () => {
    const source = getSource('kruskal', 'network', 'javascript')
    const sandbox = {}
    vm.runInNewContext(`${source}\nthis.kruskalMST = kruskalMST;`, sandbox)

    const mst = sandbox.kruskalMST(3, [
      { u: 0, v: 1, w: 1 },
      { u: 1, v: 2, w: 2 },
      { u: 0, v: 2, w: 4 },
    ])
    const cost = mst.reduce((sum, edge) => sum + edge.w, 0)

    expect(cost).toBe(3)
    expect(mst).toHaveLength(2)
  })
})
