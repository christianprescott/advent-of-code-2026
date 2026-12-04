import assert from 'node:assert'
import { readFileSync } from 'node:fs'

const instructions = (input: string): string => {
  for (let length = 1; length <= input.length; length++) {
    // Split the string into segments of length
    const chunks = new Array(length).fill('').map(() => []);
    [...input].reduce<string[][]>((acc, inst, index) => {
      acc[index % length].push(inst)
      return acc
    }, chunks)

    // Check whether the legible instructions in each position are the same
    if (
      chunks.every((chunk) => {
        const legibleChunk = chunk.filter(inst => inst !== '?')
        return legibleChunk.every(inst => inst === legibleChunk[0])
      })
    ) {
      return chunks.map((chunk) => chunk.filter(inst => inst !== '?')[0] || 'r').join('')
    }
  }

  return ''
}

// Part one
assert.equal(instructions('rgbrgbrgbr'), 'rgb')
assert.equal(instructions('?rv'), 'vr')
// assert.equal(instructions('o??v???y'), 'ovyvo')
assert.equal(instructions('o??v???y'), 'oryvr')
// assert.equal(instructions('??bg?v??'), 'bvbg')
assert.equal(instructions('??bg?v??'), 'rvbg')
assert.equal(instructions('??b?????'), 'b')
assert.equal(instructions('???').length, 1)
// Part two
assert.equal(instructions('rro???g?g?????r???????g???yy?v?o???vb?g???y??v?or????r?o????????r??v?r'), 'rrovbrgogryyrvro')

const input: string = readFileSync("day4_input.txt", "utf8")
console.log(input.split('\n').map(line => instructions(line)).reduce((acc, inst) => acc + inst.length, 0))
console.log(instructions(input.split('\n').join('')).length)
