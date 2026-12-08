import assert from 'node:assert'

const password = (seed: string, start: number, length: number) => {
  let result = seed
  for (let n = 1; result.length < start - 1 + length; n++) {
    const letters = result.substring(n - 1, n - 1 + n)
    result = `${result}${[...letters].reverse().join('')}`
    console.log(result)
  }

  return result.substring(start - 1, start - 1 + length)
}

assert.equal(password('abcde', 60, 8), 'dceacbed')
console.log(password('hqrnpjkg', 1244, 16))
