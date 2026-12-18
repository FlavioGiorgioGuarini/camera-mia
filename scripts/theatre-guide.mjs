import assert from 'node:assert/strict'
import {guide} from '../src/lib/crossing/theatre-guide.ts'
import {floor,fragments,reach} from '../src/lib/crossing/theatre-map.ts'

const start={x:0,y:0,z:1.65}
const allBut=(...ids)=>new Set(fragments.map((_,i)=>i+1).filter(id=>!ids.includes(id)))
assert.equal(guide(start,new Set()).id,10)
assert.equal(guide(start,allBut()),undefined)
// Box 15 is almost directly overhead, but the path to 8 is much shorter.
assert.equal(guide(fragments[11],allBut(8,15)).id,8)

// Refresh the bearing every 200 ms. The player still checks the floor every
// 7.4 cm and can only collect from within reach, never from a waypoint.
function walk(p,speed,found=new Set()){
 for(let tick=0;tick<1500;tick++){
  const hint=guide(p,found)
  if(found.size===23){assert.equal(hint,undefined);return tick}
  assert(hint,JSON.stringify(p))
  const {id,point:q}=hint
  assert(!found.has(id))
  if(reach(p,fragments[id-1])){found.add(id);continue}
  const dx=q.x-p.x,dz=q.z-p.z,dist=Math.hypot(dx,dz)
  assert(dist>.00001,JSON.stringify({p,id,q}))
  const step=Math.min(dist,speed*.2),n=Math.ceil(step/.074)
  const {x:x0,z:z0}=p
  for(let i=1;i<=n;i++){
   const x=x0+dx*step/dist*i/n,z=z0+dz*step/dist*i/n,y=floor(x,z,p.y)
   if(y===undefined||y<1&&Math.hypot(x,z-9)<.58)assert.fail(JSON.stringify({id,p,q,x,z}))
   p={x,y,z}
  }
 }
 assert.fail('Guide stalled '+JSON.stringify({p,found:[...found]}))
}

for(const speed of [3.4,6.7]){
 const ticks=walk(start,speed)
 console.log('PASS · 23 fragments ·',speed,'m/s ·',ticks,'updates')
}
for(const p of [
 fragments[4],fragments[11],fragments[18],fragments[22],
 {x:6,y:1.5,z:19.5},{x:-6,y:19.5,z:19.5},
 {x:-8.7,y:.6,z:-9.5},{x:8.7,y:.6,z:-9.5},
 {x:0,y:0,z:8.4},{x:2,y:0,z:-5.245}
])walk(p,6.7,allBut(10))
console.log('PASS · return from boxes, staircases, stage wings, ramps, threshold and seats')
