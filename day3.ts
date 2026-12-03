import assert from 'node:assert'
import { readFileSync } from 'node:fs'

type Forest = ('#' | '.')[][]

const isSquare = (grid: Forest, startY: number, startX: number): number => {
  if (grid[startY][startX] !== '#') return 0 // Can't be a square if the current point isn't a tree

  let squares = 0
  const startLine = grid[startY]
  // Trees are placed in _squares_ so their sides must be even. For each integer square side length...
  for (let size = 1; (startY + size) < grid.length && (startX + size) < (grid[startY].length); size++) {
    const y = startY + size
    const x = startX + size
    const line = grid[y]
    // If this row starts with a tree and has a tree in both right corners...
    if (line[startX] === '#' && startLine[x] === '#' && line[x] === '#') {
      // count the square
      squares += 1
    }
  }

  return squares
}

const countSquares = (forest: string): number => {
  const grid: Forest = forest.split('\n').map((line) => ([...line.trim()].map(c => c === '#' ? '#' : '.')))
  let squares = 0
  // For each point on the grid...
  for (let y = 0; y < grid.length - 1; y++) {
    const line = grid[y]
    for (let x = 0; x < line.length - 1; x++) {
      // Count squares in the resulting subgrid
      squares += isSquare(grid, y, x)
    }
  }

  return squares
}

assert.equal(
  countSquares(
    `#...#
    .....
    .....
    .....
    #...#`
  ),
  1
)
assert.equal(
  countSquares(
    `.#..#
    .....
    .....
    .#..#
    .....`
  ),
  1
)
assert.equal(
  countSquares(
    `.....
    .....
    .##..
    .##..
    .....`
  ),
  1
)
assert.equal(
  countSquares(
    `#.###
    .##.#
    ##.##
    .#.#.
    .##.#`
  ),
  1
)
assert.equal(
  countSquares(
    `#..#
    .##.
    .##.
    #..#`
  ),
  2
)
assert.equal(
  countSquares(
    `#...#
    .....
    ..#.#
    .....
    #.#.#`
  ),
  2
)
assert.equal(
  countSquares(
    `#...#..
    .......
    ..#...#
    .......
    #...#..
    .......
    ..#...#`
  ),
  2
)
assert.equal(
  countSquares(
    `.##..
    .##.#
    .....
    #.##.
    ..##.`
  ),
  2
)
assert.equal(
  countSquares(
    `#.#.#
    .....
    #.#.#
    .....
    #.#.#`
  ),
  5
)
assert.equal(
  countSquares(
    `#####
    #####
    #####
    #####
    #####`
  ),
  30
)

const input: string = readFileSync("day3_input.txt", "utf8")
assert.equal(countSquares(input), 283)
console.log(countSquares(input))
