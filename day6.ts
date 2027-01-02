import assert from 'node:assert'
import { readFileSync } from 'node:fs'

type LightGraph = Record<string, string[]>

const parse = (input: string): LightGraph => {
  return input.split('\n').filter(line => line.length > 0).map((line) => {
    const [source, targets] = line.split('-')
    return targets.split(',').map(t => [source, t])
  }).flat().reduce<Record<string, string[]>>((acc, [source, target]) => {
    acc[source] ??= []
    acc[source].push(target)
    acc[target] ??= []
    acc[target].push(source)
    return acc
  }, {})
}

const layers = (connections: LightGraph): LightGraph[] => {
  const counts = Object.entries(connections)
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

  return edgeLayers
}

const grid = (connections: LightGraph): string[][] => {
  // We don't _need_ all layers here, but using our existing function is cute.
  const edgeLayers = layers(connections)
  const outerLayer = edgeLayers[edgeLayers.length - 1]

  const counts = Object.entries(connections)
  const corners = counts.filter(([, connections]) => connections.length === 2)
  if (corners.length !== 4) throw `Expected 4 corners, found ${corners.length}`

  const squareLength = Math.sqrt(counts.length)
  const grid: string[][] = [...new Array(squareLength)].map(() => [])
  // Initialize the grid from one corner
  grid[0].push(corners[0][0])
  // and adjacent edges
  grid[0].push(connections[corners[0][0]][0])
  grid[1].push(connections[corners[0][0]][1])

  // Walk the top edge of the grid
  const row = grid[0]
  for (let i = 2; i < squareLength; i++) {
    const candidates = connections[row[i - 1]]
      .filter(c => outerLayer[c] !== undefined && c !== row[i - 2])

    if (candidates.length !== 1) throw 'o no'
    row[i] = candidates[0]
  }
  // Walk the left edge of the grid
  for (let i = 2; i < squareLength; i++) {
    const candidates = connections[grid[i - 1][0]]
      .filter(c => outerLayer[c] !== undefined && c !== grid[i - 2][0])

    if (candidates.length !== 1) throw 'o no'
    grid[i][0] = candidates[0]
  }

  // Fill the remaining cells
  for (let rowIndex = 1; rowIndex < squareLength; rowIndex++) {
    for (let colIndex = 1; colIndex < squareLength; colIndex++) {
      const left = grid[rowIndex][colIndex - 1]
      const up = grid[rowIndex - 1][colIndex]
      const upLeft = grid[rowIndex - 1][colIndex - 1]
      const candidates = connections[left]
        .filter(c => connections[up].includes(c) && c !== upLeft)
      if (candidates.length !== 1) throw 'o no'
      grid[rowIndex][colIndex] = candidates[0]
    }
  }

  return grid
}

const indexOf = (grid: string[][], search: string): [number, number] => {
  for (let rowIndex = 0; rowIndex < grid.length; rowIndex++) {
    const row = grid[rowIndex]
    for (let colIndex = 0; colIndex < row.length; colIndex++) {
      if (row[colIndex] === search) return [rowIndex, colIndex]
    }
  }
  throw `Couldn't find ${search} in grid`
}

type Constraint = [string, [number, number]]

const orient = (grid: string[][], constraints: Constraint[]): string[][] => {
  const deltas = constraints.map(([target, [row, col]]) => {
    const [firstRow, firstCol] = constraints[0][1]
    return [target, [row - firstRow, col - firstCol]]
  })
  const actuals: Constraint[] = constraints.map(([target]) => {
    const coords = indexOf(grid, target)
    return [target, coords]
  })
  const actualDeltas: Constraint[] = actuals.map(([target, [row, col]]) => {
    const [firstRow, firstCol] = actuals[0][1]
    return [target, [row - firstRow, col - firstCol]]
  })

  const transforms: ((coords: [number, number]) => [number, number])[] = [
    ([row, col]) => [row, col],
    ([row, col]) => [row, col * -1],
    ([row, col]) => [row * -1, col * -1],
    ([row, col]) => [row * -1, col],
    // TODO: this is missing some transforms, like 90 degree rotation. But I
    // have found my solution using flip
  ]
  const transform = transforms.find(t => {
    const transformed = actualDeltas.map(([target, coords]) => [target, t(coords)])
    return JSON.stringify(transformed) === JSON.stringify(deltas)
  })
  if (transform === undefined) throw 'Unable to fit constraints'

  // Apply the matching transform to the grid
  const newGrid: string[][] = [...new Array(grid.length)].map(() => [])
  for (let rowIndex = 0; rowIndex < grid.length; rowIndex++) {
    const row = grid[rowIndex]
    for (let colIndex = 0; colIndex < row.length; colIndex++) {
      const [newRow, newCol] = transform([rowIndex, colIndex])
      newGrid[(newRow + grid.length) % grid.length][(newCol + row.length) % row.length] = grid[rowIndex][colIndex]
    }
  }

  // Finally, add empty rows and columns to translate the grid into place
  const [tRow, tCol] = indexOf(newGrid, constraints[0][0])
  const offsetRow = constraints[0][1][0] - tRow
  const offsetCol = constraints[0][1][1] - tCol
  if (offsetRow < 0 || offsetCol < 0) {
    throw `Expected offset to be > 0, got ${offsetRow},${offsetCol}`
  }
  for (let i = 0; i < offsetRow; i++) {
    newGrid.unshift([])
  }
  newGrid.forEach(row => {
    for (let i = 0; i < offsetCol; i++) {
      row.unshift('')
    }
  })

  return newGrid
}

const middle = (connections: LightGraph): string => {
  const edgeLayers = layers(connections)
  return Object.keys(edgeLayers[0])[0]
}

// Visually, the example unfolds into the following shape:
// 4--9--2
// |  |  |
// 1--6--5
// |  |  |
// 3--8--7
assert.equal(middle(parse(`7-8
6-9,8
1-4,6
5-7,6,2
9-2,4
3-1
8-3`)), '6')
const input: string = readFileSync("day6_input.txt", "utf8")
console.log(middle(parse(input)))

const g = orient(grid(parse(input)), [
  ['1', [47, 30]],
  ['2', [29, 59]],
  ['3', [56, 35]],
])
assert.equal(indexOf(g, '1').join(','), '47,30')
assert.equal(indexOf(g, '2').join(','), '29,59')
assert.equal(indexOf(g, '3').join(','), '56,35')
console.log(indexOf(g, '2026').join(','))
