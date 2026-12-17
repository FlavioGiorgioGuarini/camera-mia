import {strict as assert} from 'node:assert'
import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {Group,PerspectiveCamera,Box3,Vector3} from 'three'
import {surf,movement,tidalLoop} from '../src/lib/tactile.ts'
const scope=new URL('../src/lib/',import.meta.url)
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.startsWith(scope.href)&&/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const {casement,bottomAt,blindTravel}=await import('../src/lib/casement.ts')
hooks.deregister()

for(const fps of [20,30,60,120]){
 let v=0
 for(let f=0;f<fps*1.3;f++){
  const n=blindTravel(v,true,1/fps,false)
  assert(n>=v&&n<=1&&bottomAt(n)<=bottomAt(v))
  if(f>0&&n<1)assert(Math.abs(blindTravel(n,false,1/fps,false)-v)<1e-8)
  v=n
 }
 assert.equal(v,1)
}
for(const lite of [true,false]){
 const frame=new Group(),cam=new PerspectiveCamera(55,1.6,.012,245)
 const scene=casement(frame,lite,false)
 cam.position.set(0,-.08,1.547);cam.updateMatrixWorld()
 const sea=frame.children[0]
 const lamps=sea.children[0]
 const boat=lamps.getObjectByName('Ochre sails')
 assert(boat)
 scene.tick(0,cam,0,false,false)
 assert(sea.visible)
 const start=boat.position.clone()
 for(let n=0;n<100;n++)scene.tick(.01,cam,0,false,true)
 assert(boat.position.distanceTo(start)>.8)
 // The two in-swing casements clear the sightline and never hit the camera.
 const [left,,right]=scene.moving
 const a=new Box3().setFromObject(left),b=new Box3().setFromObject(right)
 assert(a.max.x<-.39&&b.min.x>.39&&a.max.z<.75&&b.max.z<.75)
 for(let n=0;n<36;n++)scene.tick(.05,cam,1,true,false)
 assert(!sea.visible)
 assert(!left.rotation.y&&!right.rotation.y)
 const at=boat.position.clone()
 cam.rotation.y=Math.PI;cam.updateMatrixWorld()
 for(let i=0;i<36;i++)scene.tick(.05,cam,1,false,true)
 assert(!sea.visible)
 assert(boat.position.equals(at))
 cam.rotation.y=0;cam.updateMatrixWorld();scene.tick(.05,cam,1,false,true)
 assert(sea.visible)
 let tris=0
 sea.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  if(g.index)assert(g.index.array.every(v=>v<g.attributes.position.count))
  tris+=(g.index?.count??g.attributes.position.count)/3
 })
 assert(tris<(lite?18000:49000))
 console.log('Harbour',lite?'light':'full',tris,'triangles')
 cam.position.set(0,.06,-1.495);cam.updateMatrixWorld()
 scene.tick(.03,cam,0,false,true)
 const pier=frame.getObjectByName('Adriatico • terrazzo')
 assert(pier.visible&&sea.visible)
 const extra=pier.geometry.attributes.position.count/3
 assert(extra<(lite?14500:24000))
 assert(pier.geometry.attributes.position.array.every(Number.isFinite))
 cam.position.z=1.547;cam.updateMatrixWorld()
 scene.tick(.03,cam,0,false,true)
 assert(!pier.visible)
 console.log('Balcony',lite?'light':'full',extra,'triangles on approach')
 const still=new Group(),fixed=casement(still,lite,true)
 fixed.tick(.02,cam,0,false,true)
 const point=still.getObjectByName('Ochre sails').getWorldPosition(new Vector3())
 fixed.tick(9,cam,1,false,true)
 assert(point.equals(still.getObjectByName('Ochre sails').getWorldPosition(new Vector3())))
 assert.equal(fixed.tick(.02,cam,1,true,true),1)
}
const clips=new Set()
for(const daylight of ['day','night'])for(const blind of ['','-down'])for(const open of ['','-open']){
 const b=readFileSync('public/art/harbour-'+daylight+blind+open+'.webp')
 assert.equal(b.toString('ascii',8,16),'WEBPVP8 ')
 const size=b.readUInt32LE(16)
 assert.equal(b.length,20+size+(size%2))
 assert.equal(b.readUInt16LE(26)&16383,1200)
 assert.equal(b.readUInt16LE(28)&16383,750)
 clips.add(b.toString('base64'))
}
assert.equal(clips.size,8)
for(const contact of ['sash','window']){
 for(const rate of [44100,48000]){
  const pcm=movement(contact,true,rate)
  assert(pcm.every(n=>Number.isFinite(n)&&Math.abs(n)<.45)&&pcm.some(n=>Math.abs(n)>.015))
  const reverse=movement(contact,false,rate)
  assert(!pcm.every((n,i)=>n===reverse[i]))
 }
}
const pair=[0,1].map(side=>{const data=new Float32Array(24000*11);surf(data,24000,side);return data})
for(const data of pair){
 assert(data.every(n=>Number.isFinite(n)&&Math.abs(n)<.52))
 assert(Math.max(Math.abs(data[0]),Math.abs(data.at(-1)))<.0001)
 assert(data.reduce((s,n)=>s+n*n,0)/data.length>.0001)
}
assert(!pair[0].every((n,i)=>n===pair[1][i]))
console.log('Harbour · visibility, pivots, reversal, stills, reduced motion and stereo wash OK')

for(const side of [0,1]){
 const data=new Float32Array(24000*11)
 tidalLoop(data,24000,side)
 assert(Math.abs(data.at(-1)-data[0])<.2)
 for(let i=0;i<data.length;i+=2400){
  const window=data.subarray(i,i+2400)
  assert(window.reduce((s,n)=>s+n*n,0)/window.length>.00001)
 }
}
console.log('PASS · sea loop has energy throughout the splice on both channels')
