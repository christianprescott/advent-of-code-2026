import assert from 'node:assert'

const assertInt = (value: string): void => {
  if (value.length !== 1 || isNaN(parseInt(value))) throw `Invalid number ${value}`
}

const ops = {
  append: (acc: number, value: string) => {
    assertInt(value)
    return parseInt(acc.toString() + value)
  },
  multiply: (acc: number, command: string) => {
    const value = command.substring(1)
    assertInt(value)
    return acc * parseInt(value)
  },
  divide: (acc: number, command: string) => {
    const value = command.substring(1)
    assertInt(value)
    return Math.floor(acc / parseInt(value))
  },
  replace: (acc: number, command: string) => {
    const [from, to, ...rest] = command.split('->')
    assertInt(from)
    assertInt(to)
    if (rest.length > 0) throw `Invalid replace ${command}`
    return parseInt(acc.toString().replaceAll(from.toString(), to.toString()))
  },
  octal: (acc: number) => {
    return parseInt(acc.toString(8), 10)
  },
  backspace: (acc: number) => {
    const str = acc.toString()
    if (str.length <= 1) {
      return 0
    } else {
      return parseInt(str.substring(0, str.length - 1))
    }
  },
}

const pressButton = (acc: number, button: string): number => {
  // console.log(acc, button)
  if (!button.startsWith('[') || !button.endsWith(']')) throw `Invalid button ${button}`

  const command = button.substring(1, button.length - 1)
  if (command === 'oct') {
    return ops.octal(acc)
  } else if (command === 'bksp') {
    return ops.backspace(acc)
  } else if (command.startsWith('*')) {
    return ops.multiply(acc, command)
  } else if (command.startsWith('/')) {
    return ops.divide(acc, command)
  } else if (command.split('->').length === 2) {
    return ops.replace(acc, command)
  } else {
    return ops.append(acc, command)
  }
}

const iterateButtons = (lastSequences: Record<number, string[]>, buttons: string[]): Record<number, string[]> => {
  return Object.entries(lastSequences).reduce<Record<number, string[]>>((acc, [result, lastSequence]) => {
    buttons.forEach((button) => {
      const sequence = [...lastSequence, button]
      const result = sequence.reduce(pressButton, 0)
      if (isNaN(result)) throw `Buttons ${sequence.join()} produced NaN`
      acc[result] = acc[result] ?? sequence
    })
    return acc
  }, {})
}

const everyNumber = (buttonsInput: string) => {
  // Assumes input is delimited by a single space
  const buttons = buttonsInput.split(' ')

  // Compute every possible combination of buttons
  // Okay, this brute force approach def falls apart in part two. Not sure what to do next.
  // - combine known button combos?
  // - Knowing which buttons make the value go up or down? and attempt to target specific numbers?
  // - press buttons as we build the possibilities? Stopping when it exceeds four digits? or when it matches an existing number, since that could be acheived by another combo. Maybe still needs a recursion depth to avoid loops? but that should be fixed by number check
  //   ^ try this one
  const iterations: Record<string, string[]>[] = [{ "0": [] }]
  while (Object.keys(iterations[iterations.length - 1]).length > 0) {
    const nextSequences = iterateButtons(iterations[iterations.length - 1], buttons)
    // Filter for sequences that produced a new result and don't overflow the display
    const newSequences = Object.entries(nextSequences).filter(([result, sequence]) => {
        if (parseInt(result) > 9999) {
          // This sequence exceeds the microwave's display and has no effect over pevious button.
          return false
        }  else if (iterations.find(i => i[result])) {
          // There is already a button combo for this number. No need to pursue this sequence further
          return false
        } else {
          return true
        }
      })
    iterations.push(Object.fromEntries(newSequences))
  }

  return iterations.reduce(Object.assign, {})
}

assert.deepEqual(
  Object.keys(everyNumber('[9] [*9] [/2] [1->9] [oct] [bksp]')).reduce((acc, n) => acc + parseInt(n), 0),
  35332647
)

const input = '[*9] [bksp] [oct] [/2] [9] [0->1] [*7] [5] [1->9]'
console.log(Object.keys(everyNumber(input)).reduce((acc, n) => acc + parseInt(n), 0))
