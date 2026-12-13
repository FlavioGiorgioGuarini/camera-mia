import {strict as assert} from 'node:assert'
import {Group,PointLight,MeshStandardMaterial,PerspectiveCamera,Scene,Vector3} from 'three'
import {roadLens,roadWater,tyreWake} from '../src/lib/crossing/rome-water.ts'
import {createHorde} from '../src/lib/crossing/rome-horde.ts'

for(const high of [false,true]){
 const camera=new PerspectiveCamera(66,high?16/9:393/852,.04,1100)
 const lens=roadLens()
 for(const yaw of [-1.4,0,2.7]){
  camera.position.set(17,1.43,-11)
  camera.rotation.set(-.088,yaw,.12,'YXZ')
  camera.updateMatrixWorld()
  assert(lens.align(camera))
  for(const x of [-.8,0,.8]){
   const point=new Vector3(x,0,-8).applyAxisAngle(new Vector3(0,1,0),yaw)
   point.x+=camera.position.x;point.z+=camera.position.z
   const ref=point.clone().applyMatrix4(lens.projection),screen=point.clone().project(camera)
   // Looking up through the plane reverses the horizontal basis.
   assert(Math.hypot(ref.x+screen.x,ref.y-screen.y)<1e-6,'wet road diverges from camera')
   assert(point.clone().project(lens.eye).z < -1,'foundation visible in mirror')
   point.y=1
   assert(Math.abs(point.project(lens.eye).z)<1)
  }
 }
 const world={scene:new Scene(),camera,driving:true,high}
 const lamp=new PointLight(),cockpit=new Group(),overlay=new Group()
 overlay.visible=false
 camera.add(lamp,cockpit,overlay)
 const wet=new MeshStandardMaterial(),water=roadWater(world,wet)
 let target=null,draws=0
 const mock={
  getRenderTarget:()=>target,
  setRenderTarget:t=>{target=t},
  render(scene,eye){
   assert(target?.isWebGLRenderTarget && eye!==camera && scene===world.scene)
   assert(!wet.visible && camera.visible && lamp.visible && !cockpit.visible && !overlay.visible)
   draws++
   if(draws===1)throw Error('interrupted')
  }
 }
 assert.throws(()=>water.draw(mock,.01,.016),/interrupted/)
 assert(!target && wet.visible && camera.visible && cockpit.visible && !overlay.visible)
 water.draw(mock,.02,.016)
 water.draw(mock,.021,.016)
 assert.equal(draws,2)
 camera.rotateY(Math.PI)
 water.draw(mock,.022,.016)
 assert.equal(draws,3)
 world.driving=false;water.draw(mock,.8,.016)
 assert.equal(draws,3)
 water.dispose()
 const parent=new Group(),spray=tyreWake(parent,high),fan=parent.children[0]
 const point=new Vector3()
 for(let n=0;n<40;n++){
  spray(point,0,1,1,1/60)
  point.z--
 }
 assert(fan.visible)
 assert(fan.geometry.drawRange.count>0 && fan.geometry.drawRange.count<=fan.geometry.attributes.position.count)
 assert(fan.geometry.attributes.position.array.every(Number.isFinite))
 spray(point,0,0,0,1/60)
 assert(!fan.visible)
 const work=createHorde(new Group(),high)
 let step=work.next(),batches=0
 while(!step.done){batches++;step=work.next()}
 assert(batches>=25)
 assert(step.value.giant.isObject3D)
 assert.equal(new Set(step.value.mobs.map(o=>o.name)).size,8)
}
