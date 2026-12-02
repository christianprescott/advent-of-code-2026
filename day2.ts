import assert from 'node:assert'

const waypoints = 'roygbv'
const initialPosition = 'r'

const pointsAfter = (point: string) => {
  const curIndex = waypoints.indexOf(point)
  if (curIndex < 0) throw `Position "${point}" is not a valid waypoint`

  // Construct an array of the next waypoints from current position
  return [...waypoints.slice(curIndex + 1, waypoints.length), ...waypoints.slice(0, curIndex + 1)]
}

const travel = (program: string): number => {
  let total = 0;
  [initialPosition, ...program].reduce((curPosition, nextPosition, i) => {
    const ahead = pointsAfter(curPosition)

    const nextIndex = ahead.indexOf(nextPosition)
    if (nextIndex < 0) throw `Next position "${nextPosition}" is not a valid waypoint`
    const distance = nextIndex + 1
    console.log(curPosition, '->', ahead.join(''), '->', nextPosition, '=', distance)
    total += distance
    return nextPosition
  })
  return total
}

const reprogram = (program: string): string => {
  const counts = [...program].reduce<Record<string, number>>((acc, position) => {
    acc[position] = (acc[position] ?? 0) + 1
    return acc
  }, {})

  let curPosition = initialPosition
  let curIndex = 0
  const newProgram = new Array(program.length)
  // while there are non-zero counts in the object...
  while (Object.keys(counts).length > 0) {
    // determine the next highest distance position
    const ahead = pointsAfter(curPosition)
    const furthest: string | undefined = ahead.findLast((position) => Object.keys(counts).includes(position))
    if (furthest === undefined) throw `Program points ${Object.keys(counts).join()} are not valid waypoints`
    console.log('Furthest from ', curPosition, 'in', counts, ' is ', furthest)
    // and add all of them to the program
    newProgram.fill(furthest, curIndex, curIndex + counts[furthest])
    curPosition = furthest
    curIndex += counts[furthest]
    delete counts[furthest]
  }

  return newProgram.join('')
}

// part one
assert.equal(travel('roygbv'), 11)
assert.equal(travel('vbgyor'), 30)
assert.equal(travel('vvvvvv'), 35)
assert.throws(() => travel('rxoygbv'))
assert.throws(() => travel('roygbvx'))
// part two
assert.equal(reprogram('vrvbvg'), 'rvvvbg')
assert.equal(travel(reprogram('rybryb')), 32)
assert.equal(travel(reprogram('vrvbvg')), 33)
assert.equal(travel(reprogram('groovyyoyo')), 55)
assert.equal(travel(reprogram('roygbvroygbvroygbv')), 103)

const input = 'ryyrvrbobvovorobrvvobbororboyvvrbobroboborovboryroyorrooorbborboboyooovrrorovrvbrrryooooorrbrorrrybyrrvyrbborooroooryboyvvybybrbrovyrrrobbrbyybrrvrrryovrovyyvyrrborobrvrobryyrborvovrrrroorrrvryryrryyovbvyboybvoorrbybbrvrbvooyoybborbybvboooorvoyrybrbbrrbbryobrrbrrbrrrooyrrrovvrbrrrbrobrobboyrrrbrororbvrrybvoyovyvbbbrooyvbrrooboobrbrbrborrrryrvborboororryvbrrbrrrbbyobbrryoovbbbyoobbryboobrrrborbbrorvyybvborvoorobrbyrrvbyorybbvbyobboryoorrbvorvbbbyvoryorybrbroobrorryyyroorbovbybrrbrrobbbbvorovryrovbrrrrybrorbryboorvboyrvoorrrbrbvovbbvrvrororobbbrrvroooyobvooyvrbrroyrrroryvrbboyrrvorooorybbyvorrorobbrorbborrbbbbvovryvbvbvvooybbboyyrbrvyvrroobobroyoorroyroovoobborrobyroobrboroooovoobbbvrorrrovrbrybbvbyobyrbbybrbyoroyobbbrvrvyrrobyoobrorvyoroborrorroryoyboyvooobbobyvvbyrbrrbbbrroroyrorbvororrooybobroobrrbbrrorbrboobrbobbrboyvvboooryrorvrvrbrbovrrrrbvrorrooroobyoobbyboryrvryrbbrorybyoooorbrrbobbyooryborybvbybrovobroyyovvvrvoyrovryvroybrvvyroyboooybooyorrorbrobobvoyoobyryyryvoobovbyybovybovoryrorrvrorrybyybrrboo'
console.log(travel(input))
console.log(travel(reprogram(input)))
