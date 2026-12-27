import assert from 'node:assert'

abstract class Trace {
  abstract value: string
  abstract printTime: number
  abstract connections: Record<string, boolean>

  fits(up: Trace, down: Trace, left: Trace, right: Trace) {
    return (!this.connections.up || (this.connections.up && up.connections.down))
    && (!this.connections.down || (this.connections.down && down.connections.up))
    && (!this.connections.left || (this.connections.left && left.connections.right))
    && (!this.connections.right || (this.connections.right && right.connections.left))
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
      this.rows = input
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

  toString() {
    return this.rows.map(r => r.join('')).join('\n')
  }
}

const deduceTraces = (mainboard: Mainboard): Mainboard => {
  return new Mainboard(
    mainboard.rows.map((row, rowIndex) => {
    return row.map((col, colIndex) => {
      if (!(col instanceof EmptyTrace)) return col

      const adj = [
        mainboard.get(rowIndex - 1, colIndex),
        mainboard.get(rowIndex + 1, colIndex),
        mainboard.get(rowIndex, colIndex - 1),
        mainboard.get(rowIndex, colIndex + 1),
      ]
      const [up, down, left, right] = adj
      const validTraces = [VTrace, HTrace, NWTrace, NETrace, SETrace, SWTrace]
        .map(type => new type())
        .filter((trace) => trace.fits(up, down, left, right))
      console.log(rowIndex, colIndex, validTraces)

      if (validTraces.length === 1) return validTraces[0]
      return col
    })
    })
  )
}

const deduceAllTraces = (input: string): Mainboard => {
  let prev = new Mainboard('')
  let next = new Mainboard(input)
  while (next.toString() !== prev.toString()) {
    prev = next
    next = deduceTraces(prev)
    console.log(next.toString())
  }
  return next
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

assert.deepEqual(deduceAllTraces(
  `...#..
  ......
  F...F.
  L..7..
  ......
  ...#..`
).toString().split('\n'), `F-7#F7
L.....
F..JF.
L..7..
F.....
L-J#LJ`.split('\n')
)
// assert.equal(deduceAllTraces(
//   `...#..
//   ......
//   F...F.
//   L..7..
//   ......
//   ...#..`
// ), `F-7#F7
// L.....
// F..JF.
// L..7..
// F.....
// L-J#LJ`
// )
// assert.equal(deduceAllTraces(
//   `..........
//   .|.F..|...
//   ..|....-..
//   ...L.F-..J
//   L...#...-.
//   .....-...|
//   ..7#L..|..
//   |.........
//   ..||..-.-.
//   ..........`
// ), `F7F-.....7
//   |||F..|L..
//   ..||FJL-..
//   ...LJF-..J
//   L..7#L..-7
//   F..JF-.F7|
//   |F7#L..|||
//   |||F...JLJ
//   ||||..---7
//   LJLJL----J`
// )
