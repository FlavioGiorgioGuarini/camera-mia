import assert from 'node:assert/strict'
import * as T from 'three'
import {roadReverse} from '../src/lib/crossing/rome-reverse.ts'
import {transmission} from '../src/lib/crossing/rome-dials.ts'
import {createHorde} from '../src/lib/crossing/rome-horde.ts'
import {wakePCM,wakeRate} from '../src/lib/crossing/rome-wake-sound.ts'

for(const high of [false,true]){
 const scene=new T.Scene(),camera=new T.PerspectiveCamera(68,high?1.6:.49,.04,1100)
 const cockpit=new T.Group(),hidden=new T.Group(),lamp=new T.SpotLight()
 scene.add(camera);camera.add(cockpit,hidden,lamp);hidden.visible=false
 const w={high,scene,camera,driving:true,reduced:false}
 const work=createHorde(scene,high)
 let step=work.next()
 while(!step.done)step=work.next()
 const {giant,animate}=step.value
 const knees=[],hands=[]
 giant.traverse(o=>{
  if(o.name.startsWith('Tibia '))knees.push(o)
  if(o.name.startsWith('Carpo '))hands.push(o)
 })
 assert.equal(knees.length,2);assert.equal(hands.length,2)
 // Bound the sole at all phases, including the instant its impact is heard.
 const bounds=knees.map(()=>[Infinity,-Infinity])
 for(let i=0;i<96;i++){
  const t=i*Math.PI/(48*1.53)
  animate(t,1,false,t);giant.updateMatrixWorld(true)
  knees.forEach((k,j)=>{
   const y=new T.Box3().setFromObject(k,true).min.y
   assert(Number.isFinite(y))
   bounds[j][0]=Math.min(y,bounds[j][0]);bounds[j][1]=Math.max(y,bounds[j][1])
  })
 }
 for(const [lo,hi] of bounds){
  assert(lo>=-2.6&&lo<=1.5&&hi>20&&hi<29,'foot height '+lo+'…'+hi)
 }
 giant.visible=false
 const rear=roadReverse(w,giant,cockpit),left=rear.pane(cockpit,-1),right=rear.pane(cockpit,1)
 const glass=pod=>pod.children.find(m=>m.material?.uniforms?.plate).material.uniforms
 assert.equal(glass(left).plate.value,glass(right).plate.value)
 assert.equal(glass(left).side.value,-glass(right).side.value)
 assert.equal(rear.plate.width,high?512:288)
 const position=new T.Vector3(4,0,9),parked=new T.WebGLRenderTarget(1,1)
 let target=parked,draws=0
 const mock={getRenderTarget:()=>target,setRenderTarget:t=>target=t,render(s,e){
  assert(s===scene&&target===rear.plate&&e===rear.eye)
  assert(!cockpit.visible&&giant.visible&&lamp.visible&&!hidden.visible)
  if(++draws===1)throw Error('interrupted reflection')
 }}
 rear.align(position,.1,0,0)
 assert.throws(()=>rear.draw(mock,0,1/60),/interrupted/)
 assert(!giant.visible&&target===parked&&cockpit.visible&&!hidden.visible&&lamp.visible)
 assert(rear.draw(mock,0,1/60))
 assert.equal(glass(left).ready.value,1)
 assert(!rear.draw(mock,.01,1/60))
 for(const heading of [0,-1.7,.73,3.141]){
  rear.align(position,heading,.12,.02)
  const point=position.clone().add(new T.Vector3(302*Math.sin(heading),335,302*Math.cos(heading)))
  point.project(rear.eye)
  assert(Math.abs(point.x)<.05&&point.y<.85&&point.y>0&&Math.abs(point.z)<1)
  assert(rear.draw(mock,.08,1/60))
 }
 cockpit.visible=false;rear.align(position,0,0,.1)
 assert(!rear.draw(mock,1,1/60))
 cockpit.visible=true;w.driving=false
 assert(!rear.draw(mock,2,1/60))
 w.driving=true;w.reduced=true;rear.align(position,0,.4,20)
 assert.equal(Math.abs(rear.eye.rotation.z),0)
 assert.equal(glass(left).clock.value,.1)
 assert(rear.draw(mock,3,1/60))
 const before=draws
 for(let i=1;i<=30;i++)rear.draw(mock,3+i/30,1/30)
 assert(draws-before<=15&&draws-before>7)
 let freed=0
 rear.plate.addEventListener('dispose',()=>freed++)
 rear.dispose();assert.equal(freed,1)
}
let gears=new Set()
for(let k=0;k<=240;k++){
 const {index,pitch,load}=transmission(k)
 assert(load>0&&load<=1)
 if(k&&transmission(k-1).index!==index)assert(pitch<transmission(k-1).pitch)
 gears.add(index)
}
assert.equal(gears.size,6)
for(const name of ['step','breath']){
 const samples=wakePCM(name),soft=wakePCM(name,true)
 for(const [ch,data] of samples.entries()){
  assert(data.length>wakeRate&&data.length<=wakeRate*2&&data.every(Number.isFinite))
  const peak=a=>a.reduce((p,x)=>Math.max(p,Math.abs(x)),0)
  assert(peak(data)<.21&&peak(data)>.06&&peak(soft[ch])<.56*peak(data))
 }
}
console.log('PASS · articulated stride, shared rear view, restoration and culling, transmission, stereo transients')
