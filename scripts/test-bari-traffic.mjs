import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {traffic} from '../src/lib/crossing/bari-traffic.ts'

const {roads}=JSON.parse(readFileSync(process.argv[2]??new URL('../public/bari/bari.json',import.meta.url)))
const up=new T.Vector3(0,1,0),round=n=>+n.toFixed(5)
const wheels=car=>car.children.filter(o=>o.isGroup)
function start(high){
 const scene=new T.Scene(),fleet=traffic({scene,camera:new T.PerspectiveCamera(),high},roads)
 return {fleet,cars:scene.children}
}
function snapshot(car){
 return wheels(car).map(h=>{
  const pos=h.position.clone().applyAxisAngle(up,car.rotation.y).add(car.position)
  return {x:pos.x,z:pos.z,yaw:car.rotation.y+h.rotation.y,roll:h.rotation.x}
 })
}
// Measure slip from the actual ground-plane chord, independently of the
// route sampler. Each wheel has its own travel, steer and roll angle.
function checkTurn(car,last,hz,radius,peak){
 const cur=snapshot(car),hubs=wheels(car)
 for(const [i,p] of cur.entries()){
  const a=last[i],h=hubs[i],mid=(p.yaw+a.yaw)/2
  const dx=(p.x-a.x)*hz,dz=(p.z-a.z)*hz
  const slip=Math.abs(dx*Math.cos(mid)-dz*Math.sin(mid))
  const roll=Math.abs(Math.hypot(dx,dz)-(p.roll-a.roll)*radius*hz)
  peak.slip=Math.max(peak.slip,slip);peak.roll=Math.max(peak.roll,roll)
  peak.steer=Math.max(peak.steer,Math.abs(h.rotation.y)*180/Math.PI)
  assert(h.rotation.order==='YXZ'&&h.rotation.x>0)
  if(h.position.z<0){
   assert.equal(h.rotation.y,0)
   peak.yaw=Math.max(peak.yaw,Math.abs(p.yaw-a.yaw)*hz*180/Math.PI)
  }
  assert(Math.min(Math.abs(h.position.y-radius+.0058),Math.abs(h.position.y-radius+.0068))<1e-8)
  if(Math.abs(h.rotation.y)>Math.abs(h.userData.lock??0))h.userData.lock=h.rotation.y
 }
 const front=hubs.filter(h=>h.position.z>0)
 if(Math.abs(front[0].rotation.y)>.001){
  const [l,r]=front
  assert(Math.sign(l.rotation.y)===Math.sign(r.rotation.y))
  assert(Math.abs(l.rotation.y)<Math.abs(r.rotation.y)?r.rotation.y>0:r.rotation.y<0)
 }
 return cur
}

// Exact radial support over a whole revolution at the maximum sampled
// steering angle. Use the actual tub and liner vertices of both meshes.
function clearance(car,isPanda){
 const shell=car.children.filter(o=>o.isMesh)
 let gap=Infinity
 for(const h of wheels(car)){
  let lining=0,tub=0,inner=Infinity
  for(const m of shell){
   const a=m.geometry.attributes.position
   for(let i=0;i<a.count;i++){
    const x=Math.abs(a.getX(i)),y=a.getY(i),z=a.getZ(i)
    if(isPanda&&Math.abs(y-.357)<.00001&&Math.abs(z-h.position.z)<.00001)lining=Math.max(lining,x)
    if(Math.abs(y-(isPanda?.6085:.532))<.00001&&Math.abs(z-(isPanda?1.6225:1.563))<.00001)tub=Math.max(tub,x)
   }
  }
  assert(tub>.5&&(!isPanda||lining>.5))
  const lock=Math.abs(h.userData.lock??0)
  h.traverse(m=>{
   if(!m.geometry)return
   const v=m.geometry.attributes.position
   for(let i=0;i<v.count;i++){
    const x=h.position.x+v.getX(i)*h.scale.x*Math.cos(lock)
    inner=Math.min(inner,Math.abs(x)-Math.hypot(v.getY(i),v.getZ(i))*Math.sin(lock))
   }
  })
  gap=Math.min(gap,inner-Math.max(tub,lining))
 }
 assert(gap>.001,car.name+' inner clearance '+gap)
 return round(gap*1000)
}

for(const high of [false,true])for(const hz of [20,30,60,120]){
 const {fleet,cars}=start(high),[panda,,twingo]=cars
 const metrics=()=>({yaw:0,steer:0,slip:0,roll:0})
 const a=metrics(),b=metrics()
 fleet.tick(0,580)
 for(const car of [panda,twingo])for(const h of wheels(car))h.userData.lock=h.rotation.y
 let lastA=snapshot(panda),lastB=snapshot(twingo)
 for(let k=1;k<=6*hz;k++){
  fleet.tick(1/hz,580)
  lastA=checkTurn(panda,lastA,hz,.289,a)
  lastB=checkTurn(twingo,lastB,hz,.269,b)
  assert(panda.position.distanceTo(twingo.position)>4)
 }
 for(const p of [a,b]){
  assert(p.yaw<50&&p.steer>10&&p.steer<14,JSON.stringify(p))
  assert(p.slip<.02&&p.roll<.03,JSON.stringify(p))
 }
 const clearanceMm=[clearance(panda,true),clearance(twingo,false)]
 // A cold restore at nominal pace and six seconds of real elapsed time
 // must give the same four hub phases, independently of the frame rate.
 const restored=start(high)
 restored.fleet.tick(0,580+6*8.45)
 for(const i of [0,2])for(const [j,h] of wheels(cars[i]).entries()){
  const other=wheels(restored.cars[i])[j]
  assert(Math.abs(h.rotation.x-other.rotation.x)<1e-7)
  assert(Math.abs(h.rotation.y-other.rotation.y)<1e-7)
 }
 restored.fleet.dispose()
 for(let n=0;n<27*hz;n++){
  const dist=703+n*8.45/hz
  fleet.tick(1/hz,dist)
  assert.equal(cars[1].visible,dist>=791);assert.equal(cars[3].visible,dist>=791)
  for(const car of cars)if(car.visible){
   assert(car.position.y===0&&Math.abs(car.rotation.y)<.2)
   for(const other of cars)if(other!==car&&other.visible)assert(car.position.distanceTo(other.position)>4)
  }
 }
 fleet.dispose()
 assert(cars.every(c=>!c.visible))
 console.log(JSON.stringify({high,hz,clearanceMm,twingo:Object.fromEntries(Object.entries(b).map(([k,v])=>[k,round(v)]))}))
}
