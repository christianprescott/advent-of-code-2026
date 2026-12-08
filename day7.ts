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

const absoluteLocationOf = (target: string, instructions: Record<string, Instruction>): AbsoluteInstruction => {
  const t = instructions[target]
  console.log(target, t)

  if (t.type === 'absolute') {
    return t
  } else if (t.type === 'relative') {
    const source = absoluteLocationOf(t.source, instructions)
    return {
      type: 'absolute',
      location: t.location,
      x: source.x + t.deltaX,
      y: source.y + t.deltaY,
    }
  } else if (t.type === 'between') {
    const a = absoluteLocationOf(t.sourceA, instructions)
    const b = absoluteLocationOf(t.sourceB, instructions)
    return {
      type: 'absolute',
      location: t.location,
      x: (a.x + b.x) / 2,
      y: (a.y + b.y) / 2,
    }
  } else {
    throw `Instruction ${JSON.stringify(t)} can't be resolved.`
  }
}

const findShovel = (input: string) => {
  const instructions = input
    .split('\n')
    .map(l => l.trim())
    .filter(l => l.length > 0)
    .map(parseInstruction)
    .reduce<Record<string, Instruction>>((acc, instruction) => {
      // This assertion works, but the "red herring" instructions cause it to throw unnecessarily.
      // if (acc[instruction.location]) throw `Duplicate instructions for ${instruction.location}`
      acc[instruction.location] = instruction
      return acc
    }, {})

  const { x, y } = absoluteLocationOf('SHOVEL', instructions)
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
