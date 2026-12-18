import {sceneFetch} from './scene-fetch'
import * as T from 'three'
import travel from './rome-lift-travel.json'
import {base} from '../base'
import type {World} from './api'
import {elevator,type cabinFile} from './rome-lift'
import {freeCar} from './rome-fleet'

const {smoothstep:step,lerp:mix,clamp}=T.MathUtils
const bay=(i:number)=>(2-i)*5.25
const angle=.49

// A soft tyre/chassis contact on the actual factory floor. No replacement
// floor surface, baked reflections or extra render pass.
function contacts(parent:T.Group,slots:T.Group[]){
 const pixels=new Uint8Array(64*128*4)
 for(let i=0;i<64*128;i++){
  const x=Math.abs((i%64-31.5)/32),z=Math.abs((Math.floor(i/64)-63.5)/64)
  const edge=Math.max(x,z)
  pixels[i*4+3]=255*(.48*(1-step(edge,.42,.99))+.37*(1-step(edge,.48,.68)))
 }
 const map=new T.DataTexture(pixels,64,128)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 const geo=new T.PlaneGeometry(3.24,6.8)
 const mat=new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1})
 const shadows=slots.map(g=>{
  const m=new T.Mesh(geo,mat)
  m.position.set(g.position.x,.008,0)
  m.rotation.set(-Math.PI/2,-angle,0,'YXZ')
  parent.add(m)
  return m
 })
 return {
  tick(){shadows.forEach((s,i)=>s.visible=slots[i].children.length>0)},
  dispose(){geo.dispose();mat.dispose();map.dispose()}
 }
}

// Jolt sampled the loaded suspension at 240 Hz. Keep the 12 mm of overshoot.
export const rideEnd=6.7,doorHold=3.98
export function garageArt(w:World,file?:ReturnType<typeof cabinFile>){
 const {scene,camera}=w,old={fog:scene.fog,bg:scene.background,fov:camera.fov,cinematic:w.cinematic}
 const room=new T.Group(),hall=new T.Group()
 room.visible=false;room.add(hall)
 const slots=Array.from({length:5},(_,i)=>{
  const g=new T.Group();g.position.x=bay(i);g.rotation.y=-angle;hall.add(g);return g
 })
 const lift=elevator(room,file),shadows=contacts(hall,slots)
 const controller=new AbortController()
 let factory:T.Group|undefined,missing=false
 async function load(){
  const [{GLTFLoader},response]=await Promise.all([
   import('three/addons/loaders/GLTFLoader.js'),
   sceneFetch(base+'crossing/garage/factory.glb',{signal:controller.signal})
  ])
  if(!response.ok)throw Error('Factory HTTP '+response.status)
  const data=await response.arrayBuffer()
  if(controller.signal.aborted)return
  const gltf=await new GLTFLoader().parseAsync(data,'')
  if(controller.signal.aborted){freeCar(gltf.scene);return}
  // The source's clear floor runs across the front of the upper platforms.
  // Place the complete building as one object, retaining its original aspect
  // ratio, pipes, fixtures, platforms, texture coordinates and floor elevation.
  factory=gltf.scene
  factory.rotation.y=Math.PI/2
  factory.scale.setScalar(2.45)
  factory.position.set(3.46,0,-3.18)
  hall.add(factory)
 }
 function loadFloor(){
  missing=false
  void load().catch(error=>{
   if(controller.signal.aborted)return
   missing=true;console.warn('Old Factory',error)
  })
 }
 loadFloor()
 // The camera and the shop stay intact until the first drawable cabin frame.
 function enter(){
  if(room.visible)return
  scene.add(room);room.visible=true
  scene.fog=new T.FogExp2(0x18202a,.029)
  scene.background=new T.Color(0x070d13)
 }
 const key=new T.DirectionalLight(0xffe6c6,1.6),edge=new T.DirectionalLight(0x88d9ff,1.8)
 const lamp=new T.PointLight(0xffdbac,32,8,2)
 key.position.set(4,7,-4);edge.position.set(-5,3,7)
 room.add(key,edge,lamp,new T.HemisphereLight(0xbcd8ff,0x714330,1.1))
 let center=NaN,speed=0
 // Only the controller can skip ahead, once the factory is drawable.
 function tick(seconds:number,selected:number,dt:number){
  const frame=clamp(seconds*30,0,120),i=Math.min(119,Math.floor(frame))
  const descent=mix(travel.y[i],travel.y[i+1],frame-i)*.001
  // Author the factory reveal independently from the mechanical movement.
  const t=seconds<4?seconds*.7:seconds-1.2
  const inspect=1-step(t,1.28,2.86)
  const exit=step(t,3.57,4.36),push=step(t,4.36,5.5)
  lift.tick(t,descent)
  // Keep the factory roof outside the closed moving cabin.
  hall.visible=t>=2.76
  if(hall.visible)shadows.tick()
  const target=bay(clamp(selected,0,4))
  // A critically damped tracking shot stays continuous through a reversal.
  if(w.reduced||!Number.isFinite(center)){center=target;speed=0}
  const delta=center-target,rate=speed+delta*10,fall=Math.exp(-10*dt)
  center=target+(delta+rate*dt)*fall
  speed=(speed-10*rate*dt)*fall
  const x=center*push
  lamp.position.set(x,descent+mix(2.65,3.18,exit),mix(-12.64,-1.69,exit))
  lamp.intensity=mix(4.5,32,exit)
  const aspect=clamp(camera.aspect,.3,2.3),narrow=1-step(aspect,.44,1.12)
  const distance=7.23+1.9*narrow
  const orbit=w.reduced?0:Math.sin(Math.max(t-5.5,0)*.35)
  const fov=mix(64+narrow*12,2*Math.atan(Math.max(2.04,2.88/aspect)/distance)*180/Math.PI,push)
  w.cinematic=true
  camera.position.set(x-.29*inspect+push*(.54+orbit*.74),descent+mix(1.59+.47*exit,1.19+orbit*.14,push),
   mix(mix(-13.07,-10.51,exit),-distance,push))
  camera.lookAt(x-1.6*inspect+.4*push,descent+mix(1.38+.58*inspect,.56,push),mix(-11.2,0,exit))
  if(camera.fov!==fov){camera.fov=fov;camera.updateProjectionMatrix()}
 }
 function dispose(){
  controller.abort();scene.remove(room)
  lift.dispose();shadows.dispose()
  if(factory)freeCar(factory)
  for(const g of slots)g.clear()
  scene.fog=old.fog;scene.background=old.bg;w.cinematic=old.cinematic
  camera.fov=old.fov;camera.updateProjectionMatrix()
 }
 return {slots,tick,dispose,enter,dock:lift.dock,cabin:lift.ready,cabinPercent:lift.percent,noCabin:lift.failed,recall:lift.retry,ready:()=>!!factory,failed:()=>missing,retry(){if(missing)loadFloor()}}
}
