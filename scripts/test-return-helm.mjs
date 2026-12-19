import assert from 'node:assert/strict'
import * as T from 'three'
import {cockpit} from '../src/lib/crossing/return-helm.ts'

const key=new T.Matrix4(),point=new T.Vector3(),color=new T.Color()
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,-1,0),0,.1)
function lit(bars,start,n){
 let count=0
 for(let i=start;i<start+n;i++){
  bars.getColorAt(i,color)
  if(Math.max(color.r,color.b)>.45)count++
 }
 return count
}
for(const detail of [false,true]){
 const root=new T.Group(),panels=cockpit(root,detail)
 const shell=root.getObjectByName('VII · cabina')
 root.updateMatrixWorld(true)
 const shader={...T.ShaderLib.standard,uniforms:{}}
 shell.material.onBeforeCompile(shader)
 assert(shader.fragmentShader.includes('earthshine')&&shader.fragmentShader.includes('activeLight'))
 let draws=0,triangles=0,contact=0,extent=0
 root.traverse(o=>{
  if(o.isMesh){draws++;triangles+=(o.count??1)*o.geometry.index.count/3}
 })
 assert.equal(draws,3)
 assert(triangles<=(detail?4448:3100))
 for(const [i,{panel,show,meter}] of panels.entries()){
  const s=i===0?-1:1,bars=panel.children[0]
  assert.equal(shader.uniforms[i===0?'portGauge':'starboardGauge'].value,meter)
  assert.equal(bars.count,35)
  const revision=bars.instanceMatrix.version
  const centre=new T.Vector3()
  for(let n=0;n<35;n++){
   bars.getMatrixAt(n,key)
   if(n>=21&&n<29)centre.add(point.setFromMatrixPosition(key))
   for(const x of [-.5,.5])for(const z of [-.5,.5]){
    point.set(x,-.5,z).applyMatrix4(key).applyMatrix4(panel.matrixWorld)
    ray.ray.origin.copy(point);ray.ray.origin.y+=.08
    const [hit]=ray.intersectObject(shell,false)
    assert(hit)
    contact=Math.max(contact,Math.abs(hit.distance-.08))
   }
  }
  assert(centre.multiplyScalar(1/8).distanceTo(new T.Vector3(-s*.82,.022,.544))<1e-6)
  // All six arrow heads, including their corners, must survive full bank.
  for(const aspect of [280/920,390/844,1,16/9])for(const roll of [-.13,0,.13]){
   const camera=new T.PerspectiveCamera(aspect<1?79:68,aspect,.04,2450)
   camera.position.z=aspect<1?2.16:.32;camera.rotation.z=roll;camera.updateMatrixWorld()
   for(let n=29;n<35;n++){
    bars.getMatrixAt(n,key)
    for(const x of [-.5,.5])for(const y of [-.5,.5])for(const z of [-.5,.5]){
     point.set(x,y,z).applyMatrix4(key).applyMatrix4(panel.matrixWorld).project(camera)
     extent=Math.max(extent,Math.abs(point.x),Math.abs(point.y))
    }
   }
  }
  show(0,0,0,0,.5,1)
  assert.equal(lit(bars,0,21),12)
  show(1,-s,0,0,0,.75)
  assert.equal(lit(bars,21,14),0)
  show(1,s,s*.219,0,0,.75)
  assert.equal(lit(bars,21,8),6)
  assert.equal(lit(bars,29,6),6)
  bars.getColorAt(29,color);assert(color.r>color.b)
  show(1,s,s*.22,0,0,.75)
  bars.getColorAt(29,color);assert(color.r<color.b)
  const steady=bars.instanceColor.version
  show(1,s,s*.23,0,0,.71)
  assert.equal(bars.instanceColor.version,steady)
  show(1,s,s,0,0,0)
  assert.equal(lit(bars,0,21),21)
  assert.equal(lit(bars,21,8),0)
  for(const charge of [0,.374,.375,.93,1,.25,0]){
   show(2,0,0,charge,0,1)
   assert.equal(lit(bars,0,21),Math.round(21*charge))
   assert.equal(lit(bars,21,8),Math.ceil(8*charge))
   assert.equal(lit(bars,29,6),0)
   assert.equal(meter.w,T.MathUtils.smoothstep(charge,0,1))
  }
  assert.equal(bars.instanceMatrix.version,revision)
 }
 console.log(detail?'high':'lite',{draws,triangles,contactMm:contact*1000,maxNDC:extent})
 assert(contact<1e-6&&extent<1)
}
console.log('PASS · deck contact, hand target, bank limits, steering threshold, countdown, charge and unwind')
