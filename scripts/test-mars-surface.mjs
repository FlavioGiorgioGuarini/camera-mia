import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
import * as T from 'three'
import {sampleBed} from '../src/lib/crossing/mars-soil.ts'
import {courseDistance} from '../src/lib/crossing/mars-launch.ts'

// No renderer or character assets. Use the actual terrain, road, meter,
// material transforms and camera-independent timing with a synthetic DEM.
const original=T.TextureLoader.prototype.loadAsync,doc=globalThis.document
const fake={
 '../catalog':'export const base=""',
 './mars-beast':'export function vision(root){const dragon=root.clone(false),lady=root.clone(false);return {dragon,lady,animate(t){root.userData.actorTime=t}}}'
}
const hooks=registerHooks({resolve(id,ctx,next){
 if(id in fake)return {shortCircuit:true,url:'data:text/javascript,'+encodeURIComponent(fake[id])}
 return next(/^\.\/[a-z-]+$/.test(id)?id+'.ts':id,ctx)
}})
const {surface}=await import('../src/lib/crossing/mars-surface.ts')
const {rider}=await import('../src/lib/crossing/mars-road.ts')
hooks.deregister()
let released=0
T.TextureLoader.prototype.loadAsync=async url=>{
 const map=new T.Texture({src:url})
 if(url.includes('Displacement'))map.addEventListener('dispose',()=>released++)
 return map
}
globalThis.document={createElement:()=>({getContext:()=>({
 drawImage(){},fillText(){},fillRect(){},createRadialGradient:()=>({addColorStop(){}}),
 getImageData(x,y,w,h){
  const data=new Uint8ClampedArray(w*h*4)
  for(let i=0;i<w*h;i++)data[4*i]=Math.floor((i%w)*256/w)
  return {data}
 }
})})}
const close=(a,b,tol=1e-5)=>assert(Math.abs(a-b)<tol,a+' vs '+b)
function triangles(group){
 let n=0
 group.traverse(o=>{if(o.isMesh)n+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)})
 return n
}
try{
 for(const high of [false,true]){
  const clock={value:0},soil=await surface(high,clock,!high)
  const site=new T.Group(),dust=soil.crater(site)
  const bed=site.getObjectByName('Mars / basin')
  const sky=site.getObjectByName('Mars / atmosphere')
  assert.equal(sky.geometry.index.count,6)
  assert(!sky.frustumCulled&&!sky.material.depthWrite)
  assert.equal(dust.material.uniforms.time,clock)
  assert.equal(sky.material.uniforms.time,clock)
  const geom=bed.geometry,height=sampleBed(geom)
  for(const attr of Object.values(geom.attributes))assert(attr.array.every(Number.isFinite))
  const {aoMap,displacementMap}=bed.material
  assert.equal(displacementMap,null)
  assert.equal(aoMap.channel,1)
  assert(aoMap.image.data.some(x=>x<90))
  assert.equal(geom.attributes.uv1.count,geom.attributes.position.count)
  const verts=geom.attributes.position,indices=geom.index.array
  const p=new T.Vector3(),v=new T.Vector3()
  for(let i=0;i<indices.length;i+=231){
   p.setScalar(0)
   for(let j=0;j<3;j++)p.addScaledVector(v.fromBufferAttribute(verts,indices[i+j]),[.21,.32,.47][j])
   close(height(p.x,p.z),p.y)
  }
  let count=0,maxGap=0
  for(const name of ['Mars / gravel','Mars / boulders']){
   const rocks=site.getObjectByName(name),m=new T.Matrix4(),scale=new T.Vector3()
   for(let i=0;i<rocks.count;i++){
    rocks.getMatrixAt(i,m);p.setFromMatrixPosition(m);scale.setFromMatrixScale(m)
    const gap=Math.abs(p.y-height(p.x,p.z)-.065*scale.z)
    maxGap=Math.max(maxGap,gap);count++
   }
  }
  assert.equal(count,high?830:380)
  assert(maxGap<.00002)
  const tris=triangles(site)
  assert(tris<(high?88000:34000))
  const road=new T.Group(),drive=rider(road,high,soil)
  const rocks=road.getObjectByName('Mars / roadside'),streaks=road.getObjectByName('Mars / lane lights')
  const plane=road.getObjectByName('Mars / road')
  assert.equal(road.getObjectByName('Mars / atmosphere').material,sky.material)
  const uniforms=[rocks,streaks].map(mesh=>{
   const src=mesh.material.isMeshBasicMaterial?T.ShaderLib.basic:T.ShaderLib.standard
   const shader={vertexShader:src.vertexShader,uniforms:{}}
   mesh.material.onBeforeCompile(shader)
   assert(shader.vertexShader.includes('scrollingPose * mvPosition'))
   assert(!shader.vertexShader.includes('#include <project_vertex>'))
   return shader.uniforms.roadLoop.value
  })
  const before=[rocks.instanceMatrix.version,streaks.instanceMatrix.version]
  for(const reduced of [true,false]){
   for(const time of [0,.5,2.1,10,24]){
    const distance=courseDistance(time,2.48)
    drive.tick(time,true,distance,-1,.23,.5,0,reduced,Math.min(10,time/2.48),.54)
    assert.equal(streaks.visible,!reduced)
    close(plane.position.z,-266+(reduced?0:distance%8))
    close(road.userData.actorTime,reduced?0:time)
    for(const offset of uniforms)close(offset.z,reduced?0:distance%offset.y)
   }
  }
  assert.deepEqual([rocks.instanceMatrix.version,streaks.instanceMatrix.version],before)
  console.log('PASS · Mars surface',{high,tris,count,maxGap,stableInstanceBytes:(rocks.count+streaks.count)*64})
 }
 assert.equal(released,2)
 for(const span of [2.48,3.16])for(const fps of [18,30,60,120]){
  let age=0
  for(let i=0;i<fps*34;i++)age+=1/fps
  close(courseDistance(age,span),34*118-500*span)
  close(courseDistance(10*span,span),680*span)
 }
 console.log('PASS · Mars course timing 18/30/60/120 Hz, reduced motion and static GPU buffers')
}finally{
 T.TextureLoader.prototype.loadAsync=original
 if(doc===undefined)delete globalThis.document
 else globalThis.document=doc
}
