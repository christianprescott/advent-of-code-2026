import assert from 'node:assert'
import { readFileSync } from 'node:fs'

type Forest = ('#' | '.')[][]

// It's fortunate that I passed in the whole grid, since part two involves checking beyond the square bounds.
const countSquaresFrom = (grid: Forest, startY: number, startX: number): number => {
  if (grid[startY][startX] !== '#') return 0 // Can't be a square if the current point isn't a tree

  let squares = 0

  // Check for squares cornered at this point, including rotated ones.
  // "Rotation" is a pair of (x,y) offset, checking each possible grid offset
  // for three matching corners. Not technically rotation in the geometric sense
  for (let sizeX = 1; (startY + sizeX) < grid.length && (startX + sizeX) < (grid[startY].length); sizeX++) {
    // TODO: I'm not sure about these bounds... iteration can probably end earlier for certain cases. But guards are in place.
    for (let sizeY = 0; (startY + sizeY) < grid.length; sizeY++) {
      const corners = [
        // top right
        {x: startX + sizeX, y: startY + sizeY },
        // bottom left
        {x: startX - sizeY, y: startY + sizeX },
        // bottom right
        {x: startX + sizeX - sizeY, y: startY + sizeX + sizeY },
      ]
      if (
        corners.every(({ y, x }) => {
          return y >= 0
            && y < grid.length
            && x >= 0
            && x < grid[y].length
            && grid[y][x] === '#'
        })
      ) {
        // count the square
        squares += 1
      }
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
      squares += countSquaresFrom(grid, y, x)
    }
  }

  return squares
}

// Part one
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
// ...
// Removed some part one tests because they weren't compatible with the rotation change.
// ...

// Part two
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
    `.#...
    ....#
    .....
    #....
    ...#.`
  ),
  1
)
assert.equal(
  countSquares(
    `..#..
    .....
    #...#
    .....
    ..#..`
  ),
  1
)
assert.equal(
  countSquares(
    `....#..
    .......
    #......
    .......
    ......#
    .......
    ..#....`
  ),
  1
)
assert.equal(
  countSquares(
    `#..#..#
    .......
    .......
    #..#..#
    .......
    .......
    #..#..#`
  ),
  6
)
assert.equal(
  countSquares(
    `..#....
    ....#..
    .#....#
    ...#...
    #....#.
    ..#....
    ....#..`
  ),
  6
)
assert.equal(
  countSquares(
    `#.###
    .##.#
    ##.##
    .#.#.
    .##.#`
  ),
  5
)
assert.equal(
  countSquares(
    `#######
    #######
    #######
    #######
    #######
    #######
    #######`
  ),
  196
)

const input: string = readFileSync("day3_input.txt", "utf8")
console.log(countSquares(input))
