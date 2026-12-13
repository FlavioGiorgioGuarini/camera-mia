import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
const base=new URL('../src/lib/crossing/',import.meta.url)
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.startsWith(base.href)&&/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const [{fibre},{parasite}]=await Promise.all([
 import('../src/lib/crossing/forest-entities.ts'),import('../src/lib/crossing/wound.ts')
]).finally(()=>hooks.deregister())

// Only the canvas used for static noise/droplets is stubbed. Geometry, buffers,
// animation, gaze and visibility below are the same objects as in the browser.
const noop=()=>{}
const ctx={fillRect:noop,beginPath:noop,closePath:noop,stroke:noop,fill:noop,moveTo:noop,lineTo:noop,
 bezierCurveTo:noop,ellipse:noop,createLinearGradient:()=>({addColorStop:noop})}
const original=globalThis.document
globalThis.document={createElement(type){assert.equal(type,'canvas');return {getContext:()=>ctx}}}
function inspect(root){
 let calls=0,triangles=0
 root.traverse(n=>{
  if(!n.isMesh)return
  calls++
  const g=n.geometry,len=g.attributes.position.count
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  if(g.index)assert(g.index.array.every(v=>v<len))
  if(n.instanceMatrix)assert(n.instanceMatrix.array.every(Number.isFinite))
  triangles+=(g.index?.count??len)*(n.count??1)/3
 })
 return {calls,triangles}
}
try{
 for(const high of [false,true]){
  const creature=fibre(new T.Group(),new T.Texture(),high,false)
  const {body}=creature,cables=body.getObjectByName('Living bundle'),pulse=body.getObjectByName('Optical pulses')
  const aim=new T.Vector3(0,0,4)
  const slope=(x,z)=>.16*Math.sin(.24*z)+.05*x
  const gap=(list,before)=>list.reduce((max,v,i)=>Math.max(max,Math.abs(v-before[i])),0)
  const pos=cables.geometry.attributes.position.array
  const rays=pulse.instanceMatrix.array
  for(const fps of [20,30,60,120]){
   for(let f=0;f<fps;f++){
    body.position.z+=.6/fps
    creature.pose(1/fps,9,true,0,.62,f>fps*.62,false,5,slope,false,aim,true)
   }
   const before=pos.slice(),lit=rays.slice()
   creature.pose(0,9,false,0,.62,false,true,5,slope,false,aim,true)
   assert(gap(pos,before)<.00001,'stopping moved the animated sheath')
   assert(gap(rays,lit)<.00001,'stopping jumped to a different segment')
   for(let f=0;f<fps;f++)creature.pose(1/fps,9,false,0,0,false,true,5,slope,false,aim)
   // During braking the bodies of the fibres can still rotate. After their
   // inertia decays, listening must hold both light and sheath in place.
   for(let f=0;f<fps;f++)creature.pose(1/fps,9,false,0,0,false,true,5,slope,false,aim)
   const listening=rays.slice()
   for(let f=0;f<fps;f++)creature.pose(1/fps,9,false,0,0,false,true,5,slope,false,aim)
   assert(gap(rays,listening)<.001,'listening should hold the fibres still')
   const settled=pos.slice()
   creature.pose(0,9,true,0,0,true,false,5,slope,false,aim)
   assert(gap(pos,settled)<.00001)
   creature.pose(1/fps,10,true,1,1,false,false,2,slope,false,aim,false,true)
   assert(pos.every(Number.isFinite))
   creature.comfort(fps===60)
  }
  const skeleton=inspect(body)
  assert(skeleton.calls<40&&skeleton.triangles<(high?145000:69000))
  const camera=new T.PerspectiveCamera(79,393/852,.04,350)
  const view=parasite(camera,high),face=camera.children[0]
  assert(!face.visible)
  view.hit(false);view.render(.32,false,false);assert(face.visible)
  const close=inspect(face)
  console.log('Fibre',high?'full':'light',skeleton,'contact',close)
  assert(close.calls<=7&&close.triangles<(high?64000:35000))
  view.render(.04,true,false);assert(!face.visible)
  view.hit(true);view.render(.06,false,true)
  const at=face.position.clone()
  view.render(.38,false,true);assert(face.position.equals(at))
  view.render(1,false,true);assert(!face.visible)
 }
}finally{
 if(original===undefined)delete globalThis.document
 else globalThis.document=original
}
