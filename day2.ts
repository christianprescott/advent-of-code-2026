import assert from 'node:assert'

const waypoints = 'roygbv'
const initialPosition = 'r'

const travel = (program: string): number => {
  let total = 0;
  [initialPosition, ...program].reduce((curPosition, nextPosition, i) => {
    const curIndex = waypoints.indexOf(curPosition)
    if (curIndex < 0) throw `Position "${curPosition}" is not a valid waypoint`

    // Construct an array of the next waypoints from current position
    const ahead = [...waypoints.slice(curIndex + 1, waypoints.length), ...waypoints.slice(0, curIndex + 1)]

    const nextIndex = ahead.indexOf(nextPosition)
    if (nextIndex < 0) throw `Next position "${nextPosition}" is not a valid waypoint`
    const distance = nextIndex + 1
    console.log(curPosition, '->', ahead.join(''), '->', nextPosition, '=', distance)
    total += distance
    return nextPosition
  })
  return total
}

assert.equal(travel('roygbv'), 11)
assert.equal(travel('vbgyor'), 30)
assert.equal(travel('vvvvvv'), 35)
assert.throws(() => travel('rxoygbv'))
assert.throws(() => travel('roygbvx'))

const input = 'ryyrvrbobvovorobrvvobbororboyvvrbobroboborovboryroyorrooorbborboboyooovrrorovrvbrrryooooorrbrorrrybyrrvyrbborooroooryboyvvybybrbrovyrrrobbrbyybrrvrrryovrovyyvyrrborobrvrobryyrborvovrrrroorrrvryryrryyovbvyboybvoorrbybbrvrbvooyoybborbybvboooorvoyrybrbbrrbbryobrrbrrbrrrooyrrrovvrbrrrbrobrobboyrrrbrororbvrrybvoyovyvbbbrooyvbrrooboobrbrbrborrrryrvborboororryvbrrbrrrbbyobbrryoovbbbyoobbryboobrrrborbbrorvyybvborvoorobrbyrrvbyorybbvbyobboryoorrbvorvbbbyvoryorybrbroobrorryyyroorbovbybrrbrrobbbbvorovryrovbrrrrybrorbryboorvboyrvoorrrbrbvovbbvrvrororobbbrrvroooyobvooyvrbrroyrrroryvrbboyrrvorooorybbyvorrorobbrorbborrbbbbvovryvbvbvvooybbboyyrbrvyvrroobobroyoorroyroovoobborrobyroobrboroooovoobbbvrorrrovrbrybbvbyobyrbbybrbyoroyobbbrvrvyrrobyoobrorvyoroborrorroryoyboyvooobbobyvvbyrbrrbbbrroroyrorbvororrooybobroobrrbbrrorbrboobrbobbrboyvvboooryrorvrvrbrbovrrrrbvrorrooroobyoobbyboryrvryrbbrorybyoooorbrrbobbyooryborybvbybrovobroyyovvvrvoyrovryvroybrvvyroyboooybooyorrorbrobobvoyoobyryyryvoobovbyybovybovoryrorrvrorrybyybrrboo'
console.log(travel(input))
