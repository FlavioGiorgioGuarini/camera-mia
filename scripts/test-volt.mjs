import * as T from 'three'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const mocks={
 './objects-foley':'export const handling=0,passage=0',
 './award-sounds':'export const fanfare=0',
 './groove':'export const pitches=[],voice=0,panFor=0',
 './tactile':'export const tidalLoop=()=>{},movement=()=>[]',
 './catalog':'export const base=""'
}
const hooks=registerHooks({resolve(id,context,next){
 if(id in mocks)return {url:'data:text/javascript,'+encodeURIComponent(mocks[id]),shortCircuit:true}
 return next(/^\.\.?\/[a-z-]+$/.test(id)?id+'.ts':id,context)
}})
globalThis.window=globalThis.document={addEventListener(){}}
const {interface476}=await import('../src/lib/volt.ts')
const {solo,monitorMode,controls}=await import('../src/lib/audio.ts')
hooks.deregister()
const marks=[]
const brush=new Proxy({
 createRadialGradient:()=>({addColorStop(){}}),createLinearGradient:()=>({addColorStop(){}}),
 arc:(x,y,r)=>{if(r===.55)marks.push([x,y])},moveTo:(x,y)=>marks.push([x,y])
},{get:(target,key)=>target[key]??(()=>{})})
document.createElement=()=>({getContext:()=>brush})
function setup(lite){
 marks.length=0
 const root=new T.Group()
 root.position.y=.052
 const rig=interface476(root,lite)
 root.updateMatrixWorld(true)
 const lamps=rig.moving.find(o=>o.isInstancedMesh&&o.material.isMeshBasicMaterial)
 const frozen=new Set([root,...rig.moving]),groups=new Map()
 let triangles=0,staticMeshes=0,batches=0
 root.traverse(o=>{
  if(!o.isMesh)return
  const g=o.geometry,c=o.isInstancedMesh?o.count:1
  triangles+=c*(g.index?.count??g.attributes.position.count)/3
  if(o.isInstancedMesh||frozen.has(o)||o.material.transparent){batches++;return}
  let pivot=o.parent;while(!frozen.has(pivot))pivot=pivot.parent
  staticMeshes++
  const key=pivot.id+'/'+o.material.id
  groups.set(key,(groups.get(key)??0)+1)
 })
 const color=new T.Color(),isRed=i=>{lamps.getColorAt(i,color);return color.r>1&&color.g<.13}
 const levels=[.74,.72,.68,.78,.62],signal=[0,0,0,0,0,0]
 const tick=(dt,reduced=false)=>rig.update(dt,levels,signal[0],signal[1],reduced,signal)
 return {rig,lamps,root,levels,signal,tick,isRed,budget:{lite,triangles,batches:batches+groups.size,staticMeshes}}
}

// In studio.ts the deck is 40 mm thick and the interface origin is 52 mm
// above its centre. Rigid meshes are merged per material and pivot.
for(const lite of [true,false]){
 const trace=[]
 for(const reduced of [false,true])for(const fps of [30,60,120]){
  solo();controls.mono=false
  const {rig,lamps,root,levels,signal,tick,isRed,budget}=setup(lite)
  const caps=rig.moving.find(o=>o.isInstancedMesh&&o.material.isMeshStandardMaterial)
  const m=new T.Matrix4(),p=new T.Vector3(),light=new T.Color()
  const at=(obj,index)=>{obj.getMatrixAt(index,m);return p.setFromMatrixPosition(m)}
  const close=(x,y)=>assert(Math.abs(x-y)<1e-8,x+' ≠ '+y)
  tick(0,reduced)
  assert.equal(lamps.count,43)
  assert.equal(caps.count,17)
  assert.equal(budget.batches,13)
  assert(budget.triangles<=(lite?12200:21800))
  const feet=root.children.filter(o=>o.isMesh&&o.position.y<-.028)
  assert.equal(feet.length,4)
  for(const foot of feet)close(new T.Box3().setFromObject(foot).min.y,.02)
  const key=caps.count-1
  close(at(caps,key).x,.044)
  close(at(caps,key).y,.022)
  close(at(caps,key).z,.066)
  const fixed=caps.instanceMatrix.array.slice(0,16*key)
  const bank=lamps.instanceMatrix.array.slice(0,16*42)
  let previous=.022,red=0
  controls.mono=true
  for(let i=0;i<fps;i++){
   signal[0]=signal[3]=i===0?1:0
   tick(1/fps,reduced)
   assert.equal(monitorMode(),'mono')
   const y=at(caps,key).y
   assert(y<=previous+1e-8&&y>=.02055-1e-8)
   previous=y
   if(reduced||i>=fps*.23)close(y,.02055)
   close(at(lamps,42).y-y,.00405)
   lamps.getColorAt(42,light);assert(light.g>1)
   if(isRed(24))red++
   assert.equal(isRed(9),isRed(24),'input 2 and main L lost their shared transient')
   for(const idle of [4,14,19,29,34,39])assert(!isRed(idle))
   if(i===fps/10-1&&!reduced)close(.022-y,.00145*(1-7.4*Math.exp(-6.4)))
  }
  assert(red>0&&Math.abs(red/fps-(reduced?.26:.225))<=1/fps+1e-7)
  trace.push(Math.round(1000*red/fps))
  solo('left')
  tick(.25,reduced);close(at(caps,key).y,.022)
  lamps.getColorAt(42,light);assert(light.g<.1)
  solo();tick(.25,reduced);close(at(caps,key).y,.02055)
  controls.mono=false;tick(.25,reduced);close(at(caps,key).y,.022)
  assert.deepEqual(fixed,caps.instanceMatrix.array.slice(0,16*key))
  assert.deepEqual(bank,lamps.instanceMatrix.array.slice(0,16*42))
  // Stable controls and silent channels do not upload transforms or colours.
  tick(2,reduced)
  const versions=()=>[caps.instanceMatrix.version,lamps.instanceMatrix.version,lamps.instanceColor.version]
  const idle=versions()
  for(let i=0;i<fps;i++)tick(1/fps,reduced)
  assert.deepEqual(versions(),idle)
  assert.equal(marks.length,55)
  for(const value of [0,.5,1]){
   levels.fill(value);tick(1,true)
   root.updateMatrixWorld(true)
   for(const [i,dial] of rig.knobs.entries()){
    close(dial.rotation.y,(.5-value)*Math.PI*5/3)
    const pointer=dial.children[0].geometry.attributes.position
    const axis=new T.Vector3().fromBufferAttribute(pointer,pointer.count-1)
    axis.add(new T.Vector3().fromBufferAttribute(pointer,pointer.count-2))
    axis.setY(0).normalize().applyQuaternion(dial.quaternion)
    const [x,y]=marks[i*11+value*10],radius=i===4?21.5:14
    close(dial.position.x*1000+axis.x*radius,x)
    close(dial.position.z*1000+36+axis.z*radius,y)
    const ray=new T.Raycaster(dial.getWorldPosition(p).setY(.11),new T.Vector3(0,-1,0))
    ray.ray.origin.x+=.001
    assert.equal(ray.intersectObject(root,true)[0].object.parent.userData.input,i)
   }
  }
  if(reduced&&fps===120)console.log('PASS · feet, mono key, meter peaks, idle buffers and knob picking',
   {...budget,redMsAt30_60_120:trace})
 }
}
