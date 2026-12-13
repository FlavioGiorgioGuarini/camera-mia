import assert from 'node:assert/strict'
import * as T from 'three'
import {elmSite, oldGrowth} from '../src/lib/crossing/forest-elm-wood.ts'
import {hollow} from '../src/lib/crossing/forest-elm.ts'
import {elmPCM,elmRate} from '../src/lib/crossing/forest-elm-sound.ts'

const {x,z,yaw,height,radius}=elmSite
// The original sign and the approach from the first sheet must be
// reachable with the 29 cm player margin, including after a checkpoint.
assert(Math.hypot(-25-x,31-z) > radius+.29+.25)
for(const [a,b] of [[0,38],[-34,3]])for(let i=0;i<101;i++){
 const t=i/100
 assert(Math.hypot(-25+(a+25)*t-x,31+(b-31)*t-z)>radius+.29)
}
const wood=new T.MeshStandardMaterial({side:T.DoubleSide})
for(const high of [false,true]){
 const group=new T.Group()
 const w={pos:new T.Vector3(),eye:1.64,yaw,pitch:0,mild:false,high,reduced:false}
 function place(d){
  w.pos.set(x+d*Math.sin(yaw),0,z+d*Math.cos(yaw))
 }
 const elm=hollow(group,wood,w,false)
 const trunk=group.getObjectByName('Cambium')
 const loom=group.getObjectByName('Suture')
 const tissue=loom.geometry
 const bark=trunk.geometry
 for(const g of [tissue,bark]){
  for(const name of ['position','normal','color','uv']){
   const attr=g.attributes[name]
   assert.equal(attr.count,g.attributes.position.count)
   assert(attr.array.every(Number.isFinite))
  }
  assert(g.index.array.every(i=>i<g.attributes.position.count))
  for(const attr of Object.values(g.morphAttributes).flat()){
   assert.equal(attr.count,g.attributes.position.count)
   assert(attr.array.every(Number.isFinite))
  }
 }
 assert.equal(tissue.morphAttributes.position.length,2)
 assert.equal(tissue.morphTargetsRelative,true)
 assert(tissue.index.count+bark.index.count<3*(high?130000:43000))
 const second=oldGrowth(high)
 assert.deepEqual(bark.attributes.position.array,second.attributes.position.array)
 // Measure the actual gap in the shell using rays in elm-local space.
 const test=new T.Mesh(bark,wood)
 function depth(dx){
  return new T.Raycaster(new T.Vector3(dx,height,2),new T.Vector3(0,0,-1)).intersectObject(test)[0].point.z
 }
 assert(depth(0)<0 && Math.min(depth(.8),depth(-.8))-depth(0)>.55)
 place(11)
 const [fast,slow]=[0,1],p=loom.morphTargetInfluences
 const advance=(steps,light=true)=>{for(let k=0;k<steps;k++)elm.tick({dt:1/60,light})}
 advance(90,false)
 assert(p[fast]<.08)
 advance(90)
 assert(p[fast]>.16&&p[fast]<.29)
 place(2.6)
 elm.reveal()
 advance(23)
 assert(p[slow]>.07&&p[fast]-p[slow]>.21)
 advance(48)
 assert(p[slow]>.89&&p[fast]>.96&&w.beam<50)
 elm.reveal()
 advance(2)
 assert(p[fast]>.96,'Putting away the same sheet must not retrigger the cue')
 advance(191,false)
 assert(p[fast]<.49)
 w.reduced=true
 advance(1)
 const fixed=p.slice()
 advance(378)
 assert.deepEqual(p,fixed)
 assert.equal(p[0],p[1])
 place(-3)
 advance(1)
 assert(!loom.parent.visible && w.beam===115)
 place(81)
 advance(1)
 assert(!trunk.parent.visible)
 elm.pause();elm.dispose()
}
for(const cue of ['wake','release']){
 const normal=elmPCM(cue)
 const mild=elmPCM(cue,true)
 const power=a=>a.reduce((n,x)=>n+x*x,0)
 assert.deepEqual(normal,elmPCM(cue))
 assert.notDeepEqual(normal[0],normal[1])
 for(const [i,samples] of normal.entries()){
  assert.equal(samples.length,Math.round(elmRate*(cue==='wake'?1.26:1.67)))
  assert(samples.every(s=>Number.isFinite(s)&&Math.abs(s)<.18))
  assert.equal(Math.abs(samples[0])+Math.abs(samples.at(-1)),0)
  assert(power(mild[i])>0&&power(mild[i])<power(samples)*.36)
 }
}
console.log('PASS · hollow depth, clear approaches, focus, delayed fibres, reduced motion and stereo timber')
