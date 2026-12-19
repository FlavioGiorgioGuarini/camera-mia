import assert from 'node:assert/strict'
import * as T from 'three'
import {keyboardStand} from '../src/lib/keyboard-stand.ts'
import {luggage} from '../src/lib/luggage.ts'
import {profiles} from '../src/lib/profiles.ts'
import {visibleHit} from '../src/lib/sight.ts'
import {composition} from '../src/lib/framing.ts'

for(const lite of [false,true]){
 const stand=keyboardStand(lite)
 const bags=new T.Group()
 luggage(new T.Group(),bags,lite,new T.MeshStandardMaterial())
 bags.position.y=.138
 bags.scale.x=1.15
 stand.updateMatrixWorld(true)
 const bag=new T.Box3().setFromObject(bags,true)
 const frame=stand.getObjectByName('Stand')
 const bars=[]
 for(let i=0;i<frame.count;i++){
  const matrix=new T.Matrix4()
  frame.getMatrixAt(i,matrix)
  const b=new T.Box3(new T.Vector3(-.5,-.5,-.5),new T.Vector3(.5,.5,.5)).applyMatrix4(matrix)
  assert(b.min.y>=-1e-6&&b.max.y<.8275,'floor and sill')
  assert(b.min.z>-.215&&b.max.z<.392,'skirting and rug')
  assert(!b.intersectsBox(bag),'case touches bar '+i)
  bars.push(b)
 }
 assert.equal(bars.filter(b=>Math.abs(b.min.y)<1e-6).length,4)
 let draws=0,triangles=0,checks=0
 stand.traverse(o=>{
  if(o.isMesh){
   draws++
   triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3*(o.count??1)
  }
 })
 assert.equal(draws,7)
 assert(triangles<(lite?12000:18000))
 const devices=Object.entries(profiles).map(([id,p])=>{
  const model=stand.getObjectByName(p.name)
  assert.equal(model.userData.id,'instrument-'+id)
  const box=new T.Box3().setFromObject(model,true)
  assert(box.max.y<.8275&&box.min.y>bag.max.y&&box.min.z>-.215&&box.max.z<.392)
  // Cast from the foot onto the inclined shelf, in world space.
  const direction=new T.Vector3(0,-1,0).transformDirection(model.matrixWorld)
  for(const x of id==='lx'?[-.572,0,.572]:[-p.widthMM*.0004,p.widthMM*.0004]){
   for(const z of [-1,1]){
    const point=model.localToWorld(new T.Vector3(x,0,z*(id==='lx'?.096:p.depthMM*.00031)))
    const ray=new T.Raycaster(point.addScaledVector(direction,-.005),direction)
    const hit=ray.intersectObject(frame)[0]
    assert(hit&&Math.abs(hit.distance-.005)<1e-6,id+' base to shelf')
   }
  }
  return {model,box,id}
 })
 for(const [w,h] of [[320,568],[320,926],[390,844],[768,1024],[740,740],[844,390],[1440,900],[1920,1080]]){
  const cam=new T.PerspectiveCamera(composition(w,h).fov,w/h,.01,12)
  const p=new T.Vector3(0,.62,.072)
  const tan=Math.tan(cam.fov*Math.PI/360)
  const d=.185+Math.max(.55/tan,.795/(tan*cam.aspect))
  cam.position.copy(p).add(new T.Vector3((w<h?.06:.16)*d,.625*d,.781*d))
  cam.lookAt(p);cam.updateMatrixWorld()
  for(const {model,box,id} of devices){
   for(const other of devices)if(other.id!==id)assert(!box.intersectsBox(other.box))
   const ray=new T.Raycaster()
   for(const k of [-.47,-.25,0,.25,.47]){
    const ndc=model.localToWorld(new T.Vector3(k*profiles[id].widthMM*.001,profiles[id].heightMM*.0006,.03)).project(cam)
    assert(Math.abs(ndc.x)<1&&Math.abs(ndc.y)<1,id+' frame '+w)
    ray.setFromCamera(ndc,cam)
    let node=ray.intersectObject(stand,true).find(visibleHit)?.object
    while(node&&!node.userData.id)node=node.parent
    assert.equal(node,model,id+' hit '+w)
    checks++
   }
  }
 }
 console.log('PASS · keyboard stand',{lite,draws,triangles,checks})
}
