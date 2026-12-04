import { createStep } from '../../lib/utils'

const normalizeEdge = (edge) => ({
  u: edge.u ?? edge.from,
  v: edge.v ?? edge.to,
  w: Number(edge.w ?? edge.weight),
})

export function generateKruskalMstSteps(nodes = [], edges = []) {
  const vertexSet = new Set(nodes)
  const normalizedEdges = edges.map(normalizeEdge)
  for (const { u, v } of normalizedEdges) {
    vertexSet.add(u)
    vertexSet.add(v)
  }

  const vertices = Array.from(vertexSet)
  const parent = {}
  for (const v of vertices) {
    parent[v] = v
  }

  const find = (x) => {
    while (parent[x] !== x) {
      parent[x] = parent[parent[x]]
      x = parent[x]
    }
    return x
  }

  const union = (a, b) => {
    const rootA = find(a)
    const rootB = find(b)
    if (rootA === rootB) return false
    parent[rootA] = rootB
    return true
  }

  const sortedEdges = [...normalizedEdges].sort((a, b) => a.w - b.w)
  const mstEdges = []
  const steps = [
    createStep({
      lineKey: 'init',
      type: 'start',
      array: sortedEdges,
      message: `Sorted ${sortedEdges.length} edge(s) for ${vertices.length} node(s).`,
      variables: { nodeCount: vertices.length, edgeCount: sortedEdges.length },
    }),
  ]

  let totalCost = 0
  let componentCount = vertices.length

  for (const edge of sortedEdges) {
    if (union(edge.u, edge.v)) {
      mstEdges.push(edge)
      totalCost += edge.w
      componentCount -= 1
      steps.push(
        createStep({
          lineKey: 'accept',
          type: 'accept',
          array: mstEdges,
          message: `Added edge ${edge.u}-${edge.v} (weight ${edge.w}).`,
          variables: { edge, totalCost, componentCount },
        })
      )
      if (vertices.length > 0 && mstEdges.length === vertices.length - 1) {
        break
      }
    } else {
      steps.push(
        createStep({
          lineKey: 'skip',
          type: 'reject-cycle',
          array: mstEdges,
          message: `Skipped edge ${edge.u}-${edge.v} (creates a cycle).`,
          variables: { edge, totalCost, componentCount },
        })
      )
    }
  }

  const connected = componentCount <= 1
  steps.push(
    createStep({
      lineKey: 'done',
      type: connected ? 'mst-complete' : 'forest',
      array: mstEdges,
      message: connected
        ? `MST complete with total cost ${totalCost}.`
        : `Disconnected graph: spanning forest across ${componentCount} components (cost ${totalCost}).`,
      variables: { totalCost, connected, componentCount },
    })
  )

  return steps
}

export function kruskalMST(nodes = [], edges = []) {
  const steps = generateKruskalMstSteps(nodes, edges)
  const lastStep = steps[steps.length - 1]
  return {
    mstEdges: lastStep.array,
    totalCost: lastStep.variables.totalCost,
    connected: lastStep.variables.connected,
    componentCount: lastStep.variables.componentCount,
    steps,
  }
}
