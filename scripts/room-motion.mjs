import assert from 'node:assert/strict'
import {BoxGeometry,DoubleSide,Group,Mesh,MeshBasicMaterial,PerspectiveCamera,Raycaster,Scene,Vector2,Vector3} from 'three'
import {roomMotion} from '../src/lib/room-motion.ts'
import {studioChair} from '../src/lib/studio-chair.ts'
import {clipRay,visibleHit,sightLines} from '../src/lib/sight.ts'

const v=(...args)=>new Vector3(...args)
const points=[
 v(1.646,.2057,.2171),v(1.2546,.4211,.394),
 v(1.2069,.3935,.4799),v(1.553,.229,.257)
]
const fan=v(-.953,.088,1.379)
const ray=new Raycaster(),dir=v()
function crossed(a,b,objects){
 dir.subVectors(b,a);ray.far=dir.length()
 if(ray.far<1e-8)return false
 ray.set(a,dir.normalize())
 return ray.intersectObjects(objects,true).some(visibleHit)
}
let count=0
for(const lite of [true,false]){
 const chair=new Group()
 studioChair(chair,lite)
 chair.traverse(n=>{if(n.isMesh)n.material.side=DoubleSide})
 for(const [angle,z] of [[2.08,.892],[1.84,.952],[1.60,1.012]]){
  chair.rotation.y=angle;chair.position.set(.542,-.745,z);chair.updateMatrixWorld()
  for(const point of points){
   if(angle===2.08)assert(crossed(fan,point,[chair]),'The baseline must catch the original intersection')
   for(const [a,b] of [[point,fan],[fan,point]])for(const fps of [20,30,60,120]){
    const camera=roomMotion(),eye=a.clone(),aim=eye.clone().add(v(1,0,0)),look=b.clone().add(v(-1,0,0)),p=v()
    camera.begin(eye,aim,b,look,false)
    for(let i=0;i<fps;i++){
     p.copy(eye)
     camera.update(1/fps,eye,aim,b,look)
     assert(!crossed(p,eye,[chair]),'Upholstery crossing')
     assert(eye.distanceTo(aim)>.999,'Lost direction in 180 degree turn')
     assert(eye.y<1,'Excessive camera lift')
    }
    assert(eye.distanceTo(b)<1e-8);count++
   }
  }
 }
}
// A rotated speaker in front of the display must intercept its marker,
// but not its own. Changing the hierarchy or moving it away releases it.
const scene=new Scene(),cam=new PerspectiveCamera(65,1,.012,245)
cam.position.set(1.59,.51,-1.55)
const monitor=new Group(),cabinet=new Group(),inner=new Group()
const shell=new Mesh(new BoxGeometry(.196,.333,.222),new MeshBasicMaterial())
shell.position.z=-.022;inner.add(shell);cabinet.add(inner)
cabinet.userData.id='adam';cabinet.position.set(1.74,.3575,-.588);cabinet.rotation.y=-Math.PI/2+.2
monitor.userData.id='monitor';monitor.position.set(1.706,.46,0)
scene.add(monitor,cabinet);cam.lookAt(monitor.position);cam.updateMatrixWorld();scene.updateMatrixWorld()
const obscured=sightLines(scene,cam)
assert(obscured(monitor,monitor.position,0))
assert(!obscured(cabinet,cabinet.position,0))
ray.setFromCamera(new Vector2(),cam);clipRay(ray,cam)
const hit=ray.intersectObject(shell)[0]
assert(hit&&visibleHit(hit))
for(const layer of [cabinet,inner,shell,shell.material]){
 layer.visible=false
 assert(!visibleHit(hit));assert(!obscured(monitor,monitor.position,100))
 layer.visible=true
}
shell.material.transparent=true;shell.material.opacity=0
assert(!visibleHit(hit));assert(!obscured(monitor,monitor.position,200))
shell.material.transparent=false;shell.material.opacity=1
assert(obscured(monitor,monitor.position,300))
cabinet.position.x+=1;scene.updateMatrixWorld()
assert(!obscured(monitor,monitor.position,400))
ray.setFromCamera(new Vector2(1,1),cam);clipRay(ray,cam)
const near=ray.ray.at(ray.near,v()).applyMatrix4(cam.matrixWorldInverse)
assert(Math.abs(near.z+cam.near)<1e-8)
console.log('PASS ·',count,'camera paths, real backrest, 20–120 Hz, sight lines, hidden parents and clipping')
