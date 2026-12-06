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

const buttonPossibilities = (buttons: string[], depth: number): string[][] => {
  if (depth < 1) return []

  return buttons.flatMap((button) => {
    return [
      [button],
      ...buttonPossibilities(buttons, depth - 1).map((sequence) => [button, ...sequence])
    ]
  })
}

const everyNumber = (buttonsInput: string) => {
  // Assumes input is delimited by a single space
  const buttons = buttonsInput.split(' ')

  // Compute every possible combination of buttons
  const possibilities = buttonPossibilities(buttons, 3)
  return possibilities.reduce<Record<number, string>>((acc, buttons: string[]) => {
    const result = buttons.reduce(pressButton, 0)
    if (isNaN(result)) throw `Buttons ${buttons.join()} produced NaN`
    acc[result] = (acc[result] ?? buttons.join(''))
    return acc
  }, {})
}

assert.deepEqual(
  buttonPossibilities(['[9]', '[*9]', '[/2]', '[1->9]', '[oct]', '[bksp]'], 1),
  [['[9]'], ['[*9]'], ['[/2]'], ['[1->9]'], ['[oct]'], ['[bksp]']]
)
assert.deepEqual(
  buttonPossibilities(['[9]', '[*9]', '[/2]', '[1->9]', '[oct]', '[bksp]'], 2).slice(0, 7),
  [['[9]'], ['[9]', '[9]'], ['[9]', '[*9]'], ['[9]', '[/2]'], ['[9]', '[1->9]'], ['[9]', '[oct]'], ['[9]', '[bksp]']]
)
assert.deepEqual(Object.keys(everyNumber('[9] [*9] [/2] [1->9] [oct] [bksp]')), Object.keys({
  0: '(no buttons pushed)',
  1: '[9][oct][bksp]',
  2: '[9][/2][/2]',
  4: '[9][/2]',
  5: '[9][oct][/2]',
  8: '[9][*9][bksp]',
  9: '[9]',
  11: '[9][oct]',
  13: '[9][oct][oct]',
  36: '[9][/2][*9]',
  40: '[9][*9][/2]',
  49: '[9][9][/2]',
  81: '[9][*9]',
  89: '[9][*9][1->9]',
  99: '[9][9]',
  119: '[9][oct][9]',
  121: '[9][*9][oct]',
  143: '[9][9][oct]',
  729: '[9][*9][*9]',
  819: '[9][*9][9]',
  891: '[9][9][*9]',
  999: '[9][9][9]',
}))

const input = '[*9] [bksp] [oct] [/2] [9] [0->1] [*7] [5] [1->9]'
console.log(Object.keys(everyNumber(input)).reduce((acc, n) => acc + parseInt(n), 0))
