import assert from 'node:assert'
import { readFileSync } from 'node:fs'

type Adjacent = { up: Trace, down: Trace, left: Trace, right: Trace }

abstract class Trace {
  abstract value: string
  abstract printTime: number
  abstract connections: Record<string, boolean>

  static typesFitting({ up, down, left, right }: { up: Trace, down: Trace, left: Trace, right: Trace }): Trace[] {
    return [VTrace, HTrace, NWTrace, NETrace, SETrace, SWTrace]
      .map(type => new type())
      .filter((trace) => trace.fits(up, down, left, right))
  }

  fits(up: Trace, down: Trace, left: Trace, right: Trace) {
    const connects = (direction: string, neighbor: Trace, opposite: string) => {
      return neighbor instanceof EmptyTrace ||
        Boolean(this.connections[direction]) === Boolean(neighbor.connections[opposite])
    }

    return connects('up', up, 'down')
    && connects('down', down, 'up')
    && connects('left', left, 'right')
    && connects('right', right, 'left')
  }

  toString() {
    return this.value
  }
}

class VTrace extends Trace {
  value = '|'
  printTime = 2
  connections = {
      up: true,
      down: true,
    }
}
class HTrace extends Trace {
  value = '-'
  printTime = 3
  connections = {
      left: true,
      right: true,
    }
}
class NWTrace extends Trace {
  value = 'F'
  printTime = 5
  connections = {
      down: true,
      right: true,
    }
}
class NETrace extends Trace {
  value = '7'
  printTime = 7
  connections = {
      down: true,
      left: true,
    }
}
class SETrace extends Trace {
  value = 'J'
  printTime = 13
  connections = {
      up: true,
      left: true,
    }
}
class SWTrace extends Trace {
  value = 'L'
  printTime = 11
  connections = {
      up: true,
      right: true,
    }
}
class BlockedTrace extends Trace {
  value = '#'
  printTime = 0
  connections = {}
}
class EmptyTrace extends Trace {
  value = '.'
  printTime = 0
  connections = {
      up: true,
      down: true,
      right: true,
      left: true,
    }
}

class Mainboard {
  rows: Trace[][]

  constructor(input: string | Trace[][]) {
    if (Array.isArray(input) && Array.isArray(input[0]) && input[0][0] instanceof Trace) {
      // Make a shallow copy of the row arrays, but maintain identity of traces by reference
      this.rows = input.map(r => r.map(c => c))
    } else if (typeof input === 'string') {
      this.rows = input.split('\n').map(l => {
        return [...l.trim()].map((trace) => {
          switch (trace) {
            case '|':
              return new VTrace()
            case '-':
              return new HTrace()
            case 'F':
              return new NWTrace()
            case '7':
              return new NETrace()
            case 'L':
              return new SWTrace()
            case 'J':
              return new SETrace()
            case '#':
              return new BlockedTrace()
            case '.':
              return new EmptyTrace()
            default:
              throw `Unrecognized trace: ${trace}`
          }
        })
    })
    } else {
      throw 'Unrecognized mainboard input type'
    }
  }

  get(rowIndex: number, colIndex: number) {
    if (rowIndex < 0 || rowIndex >= this.rows.length) return new BlockedTrace()
    const row = this.rows[rowIndex]
    if (colIndex < 0 || colIndex >= row.length) return new BlockedTrace()
    return row[colIndex]
  }

  getAdjacent(trace: Trace): Adjacent
  getAdjacent(row: number, col: number): Adjacent
  getAdjacent(traceOrRow: Trace | number, col?: number): Adjacent {
    let rowIndex
    let colIndex
    if (traceOrRow instanceof Trace) {
      const position = this.indexOf(traceOrRow)
      if (position === undefined) throw 'Trace not found'
      rowIndex = position[0]
      colIndex = position[1]
    } else {
      if (col === undefined) throw 'Missing col index'
      rowIndex = traceOrRow
      colIndex = col
    }
    return {
      up: this.get(rowIndex - 1, colIndex),
      down: this.get(rowIndex + 1, colIndex),
      left: this.get(rowIndex, colIndex - 1),
      right: this.get(rowIndex, colIndex + 1),
    }
  }

  map(cb: (trace: Trace, rowIndex: number, colIndex: number) => Trace) {
    return new Mainboard(
      this.rows.map((row, rowIndex) => {
        return row.map((col, colIndex) => {
          return cb(col, rowIndex, colIndex)
        })
      })
    )
  }

  filter(cb: (trace: Trace, rowIndex: number, colIndex: number) => boolean): Trace[] {
    const result = []
    for (let rowIndex = 0; rowIndex < this.rows.length; rowIndex++) {
      for (let colIndex = 0; colIndex < this.rows[rowIndex].length; colIndex++) {
        if (cb(this.rows[rowIndex][colIndex], rowIndex, colIndex)) result.push(this.rows[rowIndex][colIndex])
      }
    }
    return result
  }

  findIndex(cb: (trace: Trace, rowIndex: number, colIndex: number) => boolean) {
    for (let rowIndex = 0; rowIndex < this.rows.length; rowIndex++) {
      for (let colIndex = 0; colIndex < this.rows[rowIndex].length; colIndex++) {
        if (cb(this.rows[rowIndex][colIndex], rowIndex, colIndex)) return [rowIndex, colIndex]
      }
    }
  }

  indexOf(trace: Trace): number[] | undefined {
    for (let rowIndex = 0; rowIndex < this.rows.length; rowIndex++) {
      for (let colIndex = 0; colIndex < this.rows[rowIndex].length; colIndex++) {
        if (this.rows[rowIndex][colIndex] === trace) return [rowIndex, colIndex]
      }
    }
  }

  // Return the length of a loop formed by the starting trace
  isInClosedLoop(start: Trace): number {
    const directions = [
      ['up', 'down'],
      ['down', 'up'],
      ['left', 'right'],
      ['right', 'left']
    ] as const

    const visited = new Set<Trace>()
    let current = start
    let previous = start
    while (!visited.has(current)) {
      visited.add(current)
      const adjacent = this.getAdjacent(current)

      const direction = directions.find(([out, back]) => {
        const neighbor = adjacent[out]
        // Check each adjacent trace.
        // If the current trace connects to it...
        return current.connections[out]
          // and it's not one we already visited...
          && neighbor !== previous
          // and it's not empty...
          && !(neighbor instanceof EmptyTrace)
          // and it connects back to the current trace...
          && neighbor.connections[back]
        // ...then this is the next trace in the loop path.
      })

      if (!direction) {
        // Reached the end of the path without forming a loop
        return -1
      }
      previous = current
      current = adjacent[direction[0]]
    }

    if (current !== start) throw 'Reached end of loop but did not return to start'
    return visited.size
  }

  toString() {
    return this.rows.map(r => r.join('')).join('\n')
  }
}

const deduceTraces = (mainboard: Mainboard): Mainboard => {
  return mainboard.map((col, rowIndex, colIndex) => {
    if (!(col instanceof EmptyTrace)) return col

    const validTraces = Trace.typesFitting(mainboard.getAdjacent(rowIndex, colIndex))
      if (validTraces.length === 1) return validTraces[0]
      return col
    })
}

const deduceAllTraces = (input: Mainboard): Mainboard => {
  let prev = new Mainboard('')
  let next = input
  while (next.toString() !== prev.toString()) {
    prev = next
    next = deduceTraces(prev)
  }
  return next
}

const bestCandidates = (input: Mainboard): [Trace[], [number, number]][] => {
  const result: [Trace[], [number, number]][] = []
  for (let rowIndex = 0; rowIndex < input.rows.length; rowIndex++) {
    for (let colIndex = 0; colIndex < input.rows[rowIndex].length; colIndex++) {
      if (input.rows[rowIndex][colIndex] instanceof EmptyTrace) {
        const candidates = Trace.typesFitting(input.getAdjacent(rowIndex, colIndex))

        // Any trace having zero candidates means this whole board is invalid
        if (candidates.length === 0) return []
        if (candidates.length === 1) return [[candidates, [rowIndex, colIndex]]]
        if (result.length === 0 || candidates.length < result[0][0].length) result.unshift([candidates, [rowIndex, colIndex]])
      }
    }
  }
  return result.slice(0, 1)
}

// Deduce a single, connected, loop circuit
const repairTraces = (input: Mainboard): Mainboard | undefined => {
  const candidates = bestCandidates(input)
  if (candidates.length === 0) return undefined

  const [validTraces, [rowIndex, colIndex]] = candidates[0]

  for (let i = 0; i < validTraces.length; i++) {
    // Create a new board instance with this trace candidate set
    const validTrace = validTraces[i]
    // Modify the mainboard in place, then roll back the mutation later
    const validMainboard = input
    // Should aways be an EmptyTrace, but preserve reference
    const prevTrace = validMainboard.rows[rowIndex][colIndex]
    validMainboard.rows[rowIndex][colIndex] = validTrace

    // Ensure this trace does not form an undesired second loop
    const loopLength = validMainboard.isInClosedLoop(validTrace)
    if (loopLength >= 0) {
      const targetLength = validMainboard.filter(t => !(t instanceof BlockedTrace)).length
      if (loopLength === targetLength) {
        // Success! We've formed one loop and it fills all traces
        return validMainboard
      }
    } else {
      // This trace fits and does not yet form a loop - continue recursing.
      const result = repairTraces(validMainboard)
      if (result !== undefined) return result
    }
    // TODO: exceptional cases do not roll back this mutation
    validMainboard.rows[rowIndex][colIndex] = prevTrace
  }
  // None of the validTraces resulted in a complete board
  return undefined
}

const printTime = (mainboard: string): number => {
  const lines = new Mainboard(mainboard)

  const printTimes = lines.rows.map((line, rowIndex) => {
    return line.map((trace, colIndex) => {
      // Multiply the base print time by the tile's position factor. The
      // position factor starts at 1; it goes up by 1 for each tile between this
      // tile and the top edge of the board, and it goes up by 1000 for each
      // tile between this tile and the left edge of the board
      return trace.printTime * (1 + rowIndex + (1000 * colIndex))
    })
  })

  return printTimes.flat().reduce((acc, t) => acc + t)
}

assert.equal(printTime(
  `F-7
  |#|
  L-J`
), 50104)
assert.equal(printTime(
  `F7F-.....7
  |||F..|L..
  ..||FJL-..
  ...LJF-..J
  L..7#L..-7
  F..JF-.F7|
  |F7#L..|||
  |||F...JLJ
  ||||..---7
  LJLJL----J`
), 1853455)
assert.deepEqual(deduceTraces(new Mainboard(
  `..7
  |#|
  L-J`
)).toString().split('\n'), `F-7
|#|
L-J`.split('\n')
)

assert.deepEqual(deduceAllTraces(new Mainboard(
  `...#..
  ......
  F...F.
  L..7..
  ......
  ...#..`
)).toString().split('\n'), `F-7#F7
L.....
F..JF.
L..7..
F.....
L-J#LJ`.split('\n')
)
assert.deepEqual(deduceAllTraces(new Mainboard(
  `..........
  .|.F..|...
  ..|....-..
  ...L.F-..J
  L...#...-.
  .....-...|
  ..7#L..|..
  |.........
  ..||..-.-.
  ..........`
)).toString().split('\n'), `F7F-.....7
|||F..|L..
..||FJL-..
...LJF-..J
L..7#L..-7
F..JF-.F7|
|F7#L..|||
|||F...JLJ
||||..---7
LJLJL----J`.split('\n')
)

assert.deepEqual(repairTraces(new Mainboard(`...#..
......
F...F.
L..7..
......
...#..`))?.toString().split('\n'), `F-7#F7
L7|FJ|
FJLJFJ
L7F7L7
FJ|L7|
L-J#LJ`.split('\n'))
assert.deepEqual(repairTraces(new Mainboard(`..........
.|.F..|...
..|....-..
...L.F-..J
L...#...-.
.....-...|
..7#L..|..
|.........
..||..-.-.
..........`))?.toString(), `F7F-7F7F-7
|||FJ||L7|
||||FJL-J|
|LJLJF---J
L--7#L---7
F--JF-7F7|
|F7#L7||||
|||F7|LJLJ
|||||L---7
LJLJL----J`)

const input: string = readFileSync("day9_input.txt", "utf8")
console.log(printTime(deduceAllTraces(new Mainboard(input)).toString()))

try {
  console.log(printTime(repairTraces(new Mainboard(input)).toString()))
} catch (e) {
  if (e instanceof RangeError && e.message.includes('call stack size')) {
    // A refactor to an iterative solution using a stack is necessary for larger
    // inputs. Not going to do that right now.
    console.error('Consider raising V8 stack size like `--v8-flags=--stack-size=32768`')
  }
  throw e
}
