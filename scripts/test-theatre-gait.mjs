import assert from 'node:assert/strict'
import {aisleLeg,aisleWave} from '../src/lib/crossing/theatre-gait.ts'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'

let contacts=0,poses=0
for(const fps of [30,60,120])for(const speed of [2.27,2.67])for(const s of [-1,1]){
 const leg=aisleLeg()
 let previous
 for(let i=0;i<fps*3;i++){
  const d=i*speed/fps,hip=.889+.047*aisleWave(d)**2
  const p=leg(d,s,1,1,hip)
  assert(Math.abs(Math.hypot(p.kneeZ,hip-p.kneeY)-.451)<1e-6)
  assert(Math.abs(Math.hypot(p.kneeZ-p.ankleZ,p.kneeY-p.ankleY)-.451)<1e-6)
  assert(p.ankleY-.074-.21*Math.max(0,Math.sin(p.pitch))>=-1e-8)
  const contact=p.lift===0
  if(contact&&previous!==undefined){
   assert(Math.abs(previous-(d+p.ankleZ))<1e-6)
   contacts++
  }
  previous=contact?d+p.ankleZ:undefined
  poses++
 }
}
assert(contacts>600)
// Every point on the visible back of the pelvis above the hem must sit
// inside the coat, also during turns, sway and the change to standing.
for(const high of [false,true]){
 const scene=new T.Scene(),audience=theatreAudience(scene,high)
 const coat=scene.getObjectByName('IX · Lettori'),joint=scene.getObjectByName('IX · Articolazioni')
 const invert=new T.Matrix4(),hip=new T.Matrix4(),v=new T.Vector3()
 const points=joint.geometry.getAttribute('position')
 const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1))
 const shell=new T.Mesh(coat.geometry,new T.MeshBasicMaterial({side:T.DoubleSide}))
 const hits=[]
 for(let frame=0;frame<84;frame++){
  audience('incident',frame/12,false,frame/12)
  assert.equal(joint.count,coat.count*6)
  for(let i=0;i<coat.count;i++){
   coat.getMatrixAt(i,invert)
   joint.getMatrixAt(i*6,hip)
   hip.premultiply(invert.invert())
   for(let p=0;p<points.count;p++){
    v.fromBufferAttribute(points,p).applyMatrix4(hip)
    if(v.z>=0||v.y<-.099)continue
    hits.length=0
    ray.ray.origin.copy(v)
    shell.raycast(ray,hits)
    assert(hits.length,`exposed waist ${i} at ${frame}`)
   }
  }
 }
}
for(const reduced of [false,true]){
 const scene=new T.Scene(),audience=theatreAudience(scene,false,reduced)
 const shoes=scene.getObjectByName('IX · Scarpe'),shadows=scene.getObjectByName('IX · Appoggi')
 const tint=shadows.geometry.attributes.color
 assert(shadows.material.vertexColors&&tint.isInstancedBufferAttribute&&tint.itemSize===4)
 const m=new T.Matrix4(),axis=new T.Vector3(),p=new T.Vector3()
 for(const [t,n] of [[3,24],[4.3,24],[5.75,24],[9,20],[12,20]]){
  audience('incident',t,false,t)
  assert.equal(shoes.count,n)
  // The vacated pair of shoe slots also grounds one fallen programme.
  let contacts=0,cast=0
  for(let i=0;i<shadows.count;i++){
   if(tint.getW(i)===1){contacts++;continue}
   shadows.getMatrixAt(i,m)
   p.setFromMatrixPosition(m);p.z-=9
   axis.setFromMatrixColumn(m,2)
   assert(Math.abs(p.y-.0015)<1e-6&&axis.length()>.76/.52-.0001)
   assert(axis.normalize().dot(p.normalize())>.999,'shadow points towards the gate')
   cast++
  }
  assert.equal(contacts,n+(24-n)/2)
  assert.equal(cast,t===12?0:n/2)
  const opacity=tint.array.slice(0,shadows.count*4)
  const pose=shoes.instanceMatrix.array.slice(0,n*16)
  audience('incident',.1,false,.1)
  audience('incident',t,false,t)
  assert.deepEqual(shoes.instanceMatrix.array.slice(0,n*16),pose)
  assert.deepEqual(tint.array.slice(0,shadows.count*4),opacity)
 }
}
console.log('PASS ·',poses,'leg poses,',contacts,'grounded foot pairs at 30/60/120 Hz, replay and two empty seats')
