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

import { lantern } from '../src/lib/crossing/lantern.ts'
import { shore } from '../src/lib/crossing/shore.ts'
import { PerspectiveCamera } from 'three'
for(const rate of [30,60,120]){
  const vessel=new Group(), step=flotation()
  const {body,hinge,light,tick}=lantern(vessel,rate!==30)
  let peak=0
  for(let i=0;i<78*rate;i++){
    const t=i/rate
    step(vessel,t,1/rate,1)
    tick(t,1/rate,t>=21?21:-5,t>=21,false)
    const p=body.position.clone(),q=p.clone()
    assert(Math.abs(body.getWorldPosition(p).distanceTo(hinge.getWorldPosition(q))-.292)<1e-6)
    if(i===21*rate)assert(light.intensity>4.3 && light.color.g>light.color.r)
    peak=Math.max(peak,Math.abs(hinge.rotation.x),Math.abs(hinge.rotation.z))
  }
  assert(peak>.1 && peak<.85)
  tick(78,1/rate,21,true,true)
  assert(hinge.rotation.x===0 && hinge.rotation.z===0 && light.intensity<1.43)
  console.log('Lantern',rate,'Hz, peak rad',peak.toFixed(4))
}
for(const reduced of [true,false]){
  const camera=new PerspectiveCamera()
  const land=shore(camera)
  assert.equal(land(0,reduced),!reduced)
  assert.equal(camera.children.length,reduced?0:1)
  if(!reduced){assert(camera.position.y<-.9);assert.equal(land(2.53,false),false)}
  assert.equal(camera.children.length,0)
}
