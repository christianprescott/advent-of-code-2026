import assert from 'node:assert'
import { readFileSync } from 'node:fs'

const middle = (input: string): string => {
  const connections = input.split('\n').filter(line => line.length > 0).map((line) => {
    const [source, targets] = line.split('-')
    return targets.split(',').map(t => [source, t])
  }).flat().reduce<Record<string, string[]>>((acc, [source, target]) => {
    acc[source] ??= []
    acc[source].push(target)
    acc[target] ??= []
    acc[target].push(source)
    return acc
  }, {})

  const counts = Object.entries(connections)
  const corners = counts.filter(([, connections]) => connections.length === 2)
  if (corners.length !== 4) throw `Expected 4 corners, found ${corners.length}`
  const initialEdges = Object.fromEntries(
    counts.filter(([, connections]) => connections.length <= 3)
  )

  const edgeLayers = [initialEdges]
  while (Object.keys(edgeLayers[0]).length > 1) {
    const edges = edgeLayers[0]

    const innerEdges: Record<string, string[]> = {}
    for (const edgeNode in edges) {
      const edgeConnections = edges[edgeNode]
      // The next innermost edges are nodes connected to this edge that are not
      // adjacent edges.
      edgeConnections
        // TODO: this repeatedly checks same nodes and more layers than necessary
        .filter(node => edgeLayers.findIndex(prevEdges => prevEdges[node] !== undefined) === -1)
        // TODO: this repeatedly assigns same inner edge nodes
        .forEach(innerNode => innerEdges[innerNode] = connections[innerNode])
    }
    if(Object.keys(innerEdges).length >= Object.keys(edges).length) throw `Expected inner edges to be less than ${Object.keys(edges).length}, found ${Object.keys(innerEdges).length}`
    edgeLayers.unshift(innerEdges)
  }

  return Object.keys(edgeLayers[0])[0]
}

// Visually, the example unfolds into the following shape:
// 4--9--2
// |  |  |
// 1--6--5
// |  |  |
// 3--8--7
assert.equal(middle(`7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`), '6')
const input: string = readFileSync("day6_input.txt", "utf8")
console.log(middle(input))
