import { readFileSync } from 'node:fs'

const input: string = readFileSync("day1_input.txt", "utf8")
const ids: number[] = input.trim().split("\n").map(l => parseInt(l))

const counts = Object.entries(ids.reduce<Record<number, number>>((acc, id) => {
    acc[id] = (acc[id] ?? 0) + 1
    return acc
}, {})).sort(([idA, countA], [idB, countB]) => {
    return countB - countA
})


// Select the third most frequent id so we can assert only three are present.
const [id, maxThreshold] = counts[2]
let maxIndex = counts.findIndex(([id, count]) => count < maxThreshold);
const mostCommon = counts.slice(0, maxIndex).map(([id, count]) => parseInt(id))
if (mostCommon.length !== 3) {
  throw new Error(`expected 3 most common ids, found ${mostCommon.length}`)
}
console.log('most common:', mostCommon.reduce((acc, id) => acc * id, 1))

// The above is a good candidate for extraction into a function but lazy
console.log('least common:', counts.reverse().slice(0, 3).reduce((acc, id) => acc * parseInt(id), 1))
