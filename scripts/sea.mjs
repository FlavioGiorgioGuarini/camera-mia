import { strict as assert } from 'node:assert'
import { Group } from 'three'
import { flotation, level } from '../src/lib/crossing/ocean.ts'

// The water sampler and the spring solver must not depend on a browser clock.
function passage(rate, motion = 1) {
  const vessel = new Group(), step = flotation(), log = []
  for (let frame = 0; frame <= rate * 75; frame++) {
    const t = frame / rate
    step(vessel, t, 1 / rate, motion)
    const {x, y, z} = vessel.rotation, h = vessel.position.y
    assert(Math.abs(h - .045) < .64 && Math.max(Math.abs(x),Math.abs(y),Math.abs(z)) < .42)
    assert(Math.abs(h - level(0,0,t)) < .52)
    if (!motion) assert(x === 0 && y === 0 && z === 0)
    if (frame % (rate/30) === 0) log.push([h,x,y,z])
  }
  return log
}
const base = passage(120)
assert(Math.max(...base.map(f=>f[0])) - Math.min(...base.map(f=>f[0])) > .52)
for(const rate of [30,60]) {
  const diff = passage(rate).flatMap((f,i)=>f.map((n,j)=>Math.abs(n-base[i][j])))
  const max = Math.max(...diff)
  assert(max < .033)
  console.log('Swell',rate,'vs 120 Hz, max delta in m or rad',max.toFixed(5))
}
passage(30,0)
console.log('75s simulated, reduced-motion roll and pitch zero')
