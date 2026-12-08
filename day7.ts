import assert from 'node:assert'

type Instruction = AbsoluteInstruction | RelativeInstruction | BetweenInstruction
type AbsoluteInstruction = {
  type: 'absolute',
  location: string,
  x: number,
  y: number,
}
type RelativeInstruction = {
  type: 'relative',
  location: string,
  source: string,
  deltaX: number,
  deltaY: number,
}
type BetweenInstruction = {
  type: 'between',
  location: string,
  sourceA: string,
  sourceB: string,
}
const parseInstruction = (instruction: string): Instruction => {
  const parts = instruction.split(' ')
  if (parts[1] === 'is' && parts[2] === 'at') {
    const [name, is, at, coords] = parts
    const [x, y] = coords.split(',')
    return {
      type: 'absolute',
      location: name,
      x: parseInt(x),
      y: parseInt(y),
    }
  } else if (parts[1] === 'is' && parts[3] === 'from') {
    const [name, is, coords, from, source] = parts
    const [x, y] = coords.split(',')
    return {
      type: 'relative',
      location: name,
      source,
      deltaX: parseInt(x),
      deltaY: parseInt(y),
    }
  } else if (parts[1] === 'is' && parts[2] === 'between' && parts[4] === 'and') {
    const [name, is, between, sourceA, and, sourceB] = parts
    return {
      type: 'between',
      location: name,
      sourceA,
      sourceB,
    }
  } else {
    throw `Unrecognized instruction: ${instruction}`
  }
}

const resolveRelative = (abs: AbsoluteInstruction, rel: RelativeInstruction): AbsoluteInstruction => {
  return {
    type: 'absolute',
    location: rel.location,
    x: abs.x + rel.deltaX,
    y: abs.y + rel.deltaY,
  }
}

const resolveRelativeReverse = (abs: AbsoluteInstruction, rel: RelativeInstruction): AbsoluteInstruction => {
  return {
    type: 'absolute',
    location: rel.source,
    x: abs.x - rel.deltaX,
    y: abs.y - rel.deltaY,
  }
}

const resolveBetween = (btw: BetweenInstruction, a: AbsoluteInstruction, b: AbsoluteInstruction): AbsoluteInstruction => {
  return {
    type: 'absolute',
    location: btw.location,
    x: (a.x + b.x) / 2,
    y: (a.y + b.y) / 2,
  }
}

const resolveBetweenReverse = (btw: BetweenInstruction, mid: AbsoluteInstruction, other: AbsoluteInstruction): AbsoluteInstruction => {
  let missingLocation
  if (other.location === btw.sourceA) {
    missingLocation = btw.sourceB
  } else {
    missingLocation = btw.sourceA
  }
  return {
    type: 'absolute',
    location: missingLocation,
    x: (mid.x - other.x) * 2 + other.x,
    y: (mid.y - other.y) * 2 + other.y,
  }
}

const absoluteLocationOf = (target: string, instructions: Record<string, Instruction>): AbsoluteInstruction => {
  const t = instructions[target]

  if (t.type === 'absolute') {
    return t
  } else if (t.type === 'relative') {
    const source = absoluteLocationOf(t.source, instructions)
    return resolveRelative(source, t)
  } else if (t.type === 'between') {
    const a = absoluteLocationOf(t.sourceA, instructions)
    const b = absoluteLocationOf(t.sourceB, instructions)
    return resolveBetween(t, a, b)
  } else {
    throw `Instruction ${JSON.stringify(t)} can't be resolved.`
  }
}

const findShovel = (input: string) => {
  return findTarget('SHOVEL', input)
}

const findTarget = (target: string, input: string) => {
  const instructions = input
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0) // omit empty lines
    .map(parseInstruction)

  // TODO: part two
  // I attempted to work backwards from the "is at" instructions, stepping
  // through related ones to resolve as many AbsoluteInstructions as possible.
  // Obviously this is naive but it also didn't work. This needs something
  // closer to a solver to keep symbolic relationships but I don't want to build
  // one myself.
  const absoluteInstructions: Record<string, AbsoluteInstruction> = {}
  let unresolvedInstructions = instructions
  while (unresolvedInstructions.length > 0) {
    const [resolvedInstructions, unInstructions] = unresolvedInstructions.reduce<[AbsoluteInstruction[], Instruction[]]>(([resolved, unresolved], i) => {
      if (i.type === 'absolute') {
        resolved.push(i)
      } else if (i.type === 'relative' && absoluteInstructions[i.source]) {
        const source = absoluteInstructions[i.source]
        resolved.push(resolveRelative(source, i))
      } else if (i.type === 'relative' && absoluteInstructions[i.location]) {
        const location = absoluteInstructions[i.location]
        resolved.push(resolveRelativeReverse(location, i))
      } else if (i.type === 'between' && absoluteInstructions[i.sourceA] && absoluteInstructions[i.sourceB]) {
        resolved.push(resolveBetween(i, absoluteInstructions[i.sourceA], absoluteInstructions[i.sourceB]))
      } else if (i.type === 'between' && absoluteInstructions[i.location] && absoluteInstructions[i.sourceB]) {
        resolved.push(resolveBetweenReverse(i, absoluteInstructions[i.location], absoluteInstructions[i.sourceB]))
      } else if (i.type === 'between' && absoluteInstructions[i.location] && absoluteInstructions[i.sourceA]) {
        resolved.push(resolveBetweenReverse(i, absoluteInstructions[i.location], absoluteInstructions[i.sourceA]))
      } else {
        unresolved.push(i)
      }
      return [resolved, unresolved]
    }, [[], []])

    Object.assign(absoluteInstructions, Object.fromEntries(resolvedInstructions.map(i => [i.location, i])))
    unresolvedInstructions = unInstructions
    if (resolvedInstructions.length === 0) {
      // throw `Unable to resolve ${unresolvedInstructions.length} instructions`
      break
    }
  }

  const { x, y } = absoluteLocationOf(target, absoluteInstructions)
  return [x, y].join(',')
}

assert.equal(
  findShovel(
    `A is at 10606,13707
    B is +17,-161 from A
    C is -91,+60 from D
    E is at 10379,13888
    G is +0,-0 from H
    SHOVEL is between F and C
    F is at 9960,13817
    D is between E and B`
  ),
  '10185,13797'
)

import { readFileSync } from 'node:fs'
const input: string = readFileSync("day7_input.txt", "utf8")
console.log(findShovel(input))
console.log(findTarget('X', input))
