import assert from 'node:assert/strict'
import * as T from 'three'
import {roofSite,roofDamage} from '../src/lib/crossing/forest-roof.ts'
import {plunge} from '../src/lib/crossing/forest-plunge.ts'
import {scars} from '../src/lib/crossing/forest-crater.ts'
import {Ground} from '../src/lib/crossing/forest-space.ts'

// Same flat building pads, triangle spacing, visual offset and crater as
// the production forest. Keep the CPU-only test independent of textures.
function fixture(index,high){
 const site=roofSite(index),root=new T.Group(),field=new Ground()
 field.soil=new T.PlaneGeometry(156,156,150,150).rotateX(-Math.PI/2).translate(0,-.02,0)
 field.floor=()=>0
 const roof=()=>({intact:new T.Mesh(),torn:new T.Mesh()})
 const hay=roof(),slab=roof(),panel=index===2?hay:slab
 const roofs=roofDamage(field,root,new T.Texture(),high,hay,slab)
 const earth=scars(root,field,high)
 const rubble=root.children.filter(o=>o.isInstancedMesh&&o.name.includes('detriti'))[index-2]
 const cloud=root.children.filter(o=>o.isPoints)[index-2]
 const floor=(x,z)=>field.floor(x,z)-.02
 return {site,roofs,rubble,cloud,panel,earth,floor}
}

const matrix=new T.Matrix4(),v=new T.Vector3()
function contacts({site,rubble,floor},settled){
 let error=0
 const p=rubble.geometry.attributes.position
 for(let i=0;i<rubble.count;i++){
  rubble.getMatrixAt(i,matrix)
  let gap=Infinity
  for(let j=0;j<p.count;j++){
   v.fromBufferAttribute(p,j).applyMatrix4(matrix)
   assert(rubble.boundingSphere.containsPoint(v))
   if(v.y>(site.y>5?4.92:3.1)){
    assert(Math.max(Math.abs(v.x-site.x),Math.abs(v.z-site.z))<site.radius,'hit a remaining beam')
   }
   gap=Math.min(gap,v.y-floor(v.x,v.z))
  }
  assert(gap>=-.00001,'shard under rendered soil '+gap)
  if(settled)error=Math.max(error,Math.abs(gap))
 }
 if(settled)assert(error<.00001,'floating debris '+error)
 return error
}

for(const index of [2,3])for(const high of [false,true]){
 let peakError=0,reference
 for(const hz of [18,30,60,120])for(const reduced of [false,true]){
  const sim=fixture(index,high)
  const {site,roofs,rubble,cloud,panel,earth,floor}=sim
  const fall=plunge(index,site,{x:2,z:5}),dt=1/hz
  const cues=[]
  let landed=0,breaks=0,hit=0,smoke=0,second=0
  for(let frame=1;frame<=hz*4;frame++){
   roofs.update(dt)
   const {shot,broken}=fall.step(dt,site,reduced,true)
   if(broken&&roofs.breakAt(index,reduced))breaks++
   if(shot.cue)cues.push(shot.cue)
   if(shot.cue==='impact')landed=frame/hz
   if(shot.hit)hit++
   earth.update(dt,shot,reduced)
   if(reduced){
    if(shot.rise>0)assert.equal(shot.dissolve,1,'visible ascent or fall with reduced motion')
    assert(!cloud.visible)
   }
   if(!rubble.visible)continue
   const version=rubble.instanceMatrix.version
   roofs.update(0)
   assert.equal(version,rubble.instanceMatrix.version)
   if(cloud.visible){
    smoke++
    if(hz===30||frame%9===0)contacts(sim,false)
    const {position,color}=cloud.geometry.attributes
    for(let i=0;i<position.count;i++){
     if(color.getW(i)<.001)continue
     if(i>=rubble.count)second++
     v.fromBufferAttribute(position,i)
     assert(v.y>floor(v.x,v.z),'dust below the soil')
    }
   }
  }
  assert.equal(!!smoke,!reduced);assert.equal(!!second,!reduced)
  assert.deepEqual(cues,['launch','impact','blink'])
  assert(landed>=1.94&&landed<1.94+dt)
  assert.equal(hit,1);assert.equal(breaks,1)
  assert(!panel.intact.visible&&panel.torn.visible&&rubble.visible&&!cloud.visible)
  peakError=Math.max(peakError,contacts(sim,true))
  const version=rubble.instanceMatrix.version
  roofs.update(2);assert.equal(version,rubble.instanceMatrix.version)
  reference??=rubble.instanceMatrix.array.slice()
  assert.deepEqual(rubble.instanceMatrix.array,reference)
 }
 const restored=fixture(index,high)
 restored.roofs.restore(1<<index)
 assert(!restored.cloud.visible&&restored.rubble.visible)
 contacts(restored,true)
 restored.earth.update(0,{cue:'impact',mark:restored.site},true)
 restored.roofs.update(1/60)
 assert.deepEqual(restored.rubble.instanceMatrix.array,reference)
 assert(restored.rubble.geometry.attributes.position.count/3<=36)
 console.log('PASS · roof',index,{high,shards:restored.rubble.count,peakError})
}
console.log('PASS · 18/30/60/120 Hz, beam clearance, two dust releases, reduced motion, pause and restore')
