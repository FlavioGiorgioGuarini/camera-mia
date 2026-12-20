import * as T from 'three'
import {giulia} from './theatre-giulia'
import {bariMap} from './bari-map'
import {release} from './scene-release'
import type {World} from './api'

const pi=Math.PI
const sat=(x:number)=>Math.min(1,Math.max(0,x))
const v=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)

// The road frame follows the south-eastern waterfront in the same OSM
// extract as chapter VIII. Origin in the outbound lane, X towards the sea.
export function waterfront(w:World){
 const root=new T.Group(),town=new T.Group(),road=new T.Group()
 root.add(road)
 const cancel=new AbortController()
 const angle=Math.atan2(161.6,114)
 town.rotation.y=-angle
 town.position.copy(v(-582+14*Math.cos(angle),-.09,-733.1-14*Math.sin(angle)).applyAxisAngle(v(0,1,0),-angle))
 // The battle still has pavement, lamps and sea if the geographical layer fails.
 void bariMap(town,w.high,cancel.signal).then(()=>{
  if(cancel.signal.aborted)release(town)
  else {sea.visible=false;road.add(town)}
 }).catch(error=>{if(!cancel.signal.aborted)console.warn('Lungomare',error)})
 const car=giulia(w.high)
 root.add(car.root)
 const black=0x141d2a,steel=0x49576b,gold=0xd6ac60
 const sphere=new T.SphereGeometry(1,16,10),box=new T.BoxGeometry(),tube=new T.CylinderGeometry(1,1,1,16)
 function part(parent:T.Object3D,g:T.BufferGeometry,x:number,y:number,z:number,a:number,b:number,c:number,color:number,lit=false){
  const m=new T.Mesh(g,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color,roughness:.52,metalness:.19}))
  m.position.set(x,y,z);m.scale.set(a,b,c);parent.add(m);return m
 }
 const sea=part(road,box,580,-1.7,-250,1140,1,1800,0x246079)
 part(road,box,-2,-.13,-97,22,.24,239,0x272b35)
 part(road,box,11.4,-.014,-97,5.25,.25,239,0xb6a89b)
 part(road,box,13.6,.41,-97,.55,.92,239,0x8e7c6d)
 part(road,box,13.6,.87,-97,.74,.15,239,0xe3cdb1)
 for(const x of [-5,5])part(road,box,x,0,-94,.095,.013,230,0xffedcc)
 const matrix=new T.Object3D()
 function repeat(g:T.BufferGeometry,n:number,color:number,place:(i:number,o:T.Object3D)=>void,lit=false){
  const m=new T.InstancedMesh(g,lit?new T.MeshBasicMaterial({color}):new T.MeshStandardMaterial({color}),n)
  for(let i=0;i<n;i++){place(i,matrix);matrix.updateMatrix();m.setMatrixAt(i,matrix.matrix)}
  road.add(m)
 }
 repeat(box,38,0xe7dcb6,(i,o)=>{o.position.set(0,0,9-i*6);o.scale.set(.09,.02,3)})
 // Triple lanterns, bronze collars, globes and stone plinths.
 repeat(tube,76,0x22423e,(i,o)=>{
  const j=i%4,r=[.27,.1,.18,.21][j]
  o.position.set(11.9,[.57,3.54,5.96,6.92][j],9-Math.floor(i/4)*12);o.scale.set(r,[1.05,5.98,.16,.13][j],r)
 })
 repeat(sphere,57,0xffe6aa,(i,o)=>{
  const d=i%3-1;o.position.set(11.9+d*.81,d?6.34:7.3,9-Math.floor(i/3)*12);o.scale.set(.264,.344,.264)
 },true)
 repeat(box,38,0x254942,(i,o)=>{o.position.set(11.9+(i%2?1:-1)*.86,5.97,9-Math.floor(i/2)*12);o.scale.set(1.87,.087,.1)})
 const shade=part(car.root,sphere,0,.012,0,1.12,.025,2.4,0x0c101a,true)
 shade.material.transparent=true;shade.material.opacity=.62
 const blue=new T.PointLight(0x298aff,8,7)
 blue.position.set(-.7,1.54,1.1);car.root.add(blue)
 // Rear right passenger leaning out. Shoulder and firing tube travel together.
 const passenger=new T.Group()
 passenger.position.set(.84,1.05,.62);car.root.add(passenger)
 const jacket=part(passenger,sphere,.09,.16,0,.23,.36,.19,0x141827);jacket.rotation.z=-.52
 part(passenger,sphere,.16,.53,0,.119,.162,.13,0xc38963)
 part(passenger,sphere,.16,.61,.015,.136,.111,.145,0x201617)
 part(passenger,box,.16,.559,-.114,.227,.048,.045,0x141018)
 const barrel=new T.Group();passenger.add(barrel);barrel.position.set(.355,.408,0)
 part(barrel,tube,0,0,0,.092,1.36,.092,0x485245).rotation.x=pi/2
 for(const z of [-.68,-.58,.27,.54,.67])part(barrel,tube,0,0,z,.108,.053,.108,z<0?gold:black).rotation.x=pi/2
 for(const z of [-.4,.15]){
  part(barrel,sphere,-.074,-.143,z,.083,.177,.09,0x253147).rotation.z=.66
  part(barrel,sphere,-.022,-.076,z,.065,.07,.07,0xc38963)
 }
 const rocket=new T.Group();root.add(rocket)
 part(rocket,tube,0,0,0,.124,1.35,.124,steel).rotation.x=pi/2
 part(rocket,sphere,0,0,.81,.17,.17,.45,0xffe9bd,true)
 const trail=part(root,tube,0,0,0,.07,1,.07,0xffb754,true)
 const flare=new T.PointLight(0xff731c,0,9);flare.position.z=-.79;barrel.add(flare)
 const target=v(),start=v(),axis=v(0,1,0),offset=v()
 let metres=0,lane=0,previous=0
 function tick(t:number,phase:number,steer:number,shot:number,entrance:number,fall:number){
  const dt=Math.max(0,Math.min(.1,t-previous));previous=t
  const speed=(3.55+.4*phase)*(1-fall)*sat((198-metres)/28)
  metres+=dt*speed;road.position.z=metres
  lane=T.MathUtils.damp(lane,steer*2.7,6,dt)
  const turn=steer-lane/2.7
  car.root.position.set(lane,0,0);car.root.rotation.set(.002*Math.sin(t*7),-.19*turn,.05*turn)
  car.drive(t,speed,turn)
  blue.intensity=w.reduced?3:2+6*Math.sin(t*8)**4
  passenger.position.y=1.05+.012*Math.sin(6*t);barrel.rotation.x=.446+shot*.21
  target.set(113,168+phase*12-160*fall,-478)
  flare.intensity=w.reduced?0:shot**8*18
  rocket.visible=trail.visible=shot>0
  if(shot>0){
   barrel.localToWorld(start.set(0,0,-.7))
   rocket.position.lerpVectors(start,target,1-shot)
   rocket.position.y+=shot*(1-shot)*128
   rocket.lookAt(target)
   offset.subVectors(rocket.position,start)
   trail.scale.setScalar(.05+(1-shot)*.9);trail.scale.y=offset.length()
   trail.position.lerpVectors(start,rocket.position,.5);trail.quaternion.setFromUnitVectors(axis,offset.normalize())
  }
  const c=w.camera,wide=Math.min(1,c.aspect),e=w.reduced?1:sat(entrance)
  const orbit=e*e*(3-2*e)
  const z=4.25+1.1/wide
  c.position.set(lane*.77+Math.sin(orbit*pi)*-5.8-1.42*(1-orbit),1.31+.78*orbit,z*-Math.cos(orbit*pi)*(orbit*.6+.4))
  c.lookAt(lane*(1-orbit)+orbit*(lane*.7+1.28),1.24+orbit*(2.14+Math.min(1.13,phase*.16)),-.2-orbit*3.5)
 }
 return {root,tick,dispose(){cancel.abort()}}
}
