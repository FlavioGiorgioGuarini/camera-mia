import * as T from 'three'
import {adriatic} from './adriatic'
import {handset} from './handset'

// Four contact points on the camera collar and heel determine the resting tilt.
// Lift before rolling, and unwind above the table even when focus is interrupted.
const step=(v:number,to:number,dt:number)=>v+Math.sign(to-v)*Math.min(Math.abs(v-to),dt)
const ease=(t:number,a=0,b=1)=>T.MathUtils.smoothstep(t,a,b)
export function heldPose(age:number,roll:number){
 const height=ease(age,0,.92),face=ease(age,.25,1)
 return {
  x:-.205,y:.02931633+.152*height,z:.18+.123*ease(age,.1,.97),
  angle:.0397714+1.228*face,roll:Math.PI*ease(roll),yaw:-.077*face
 }
}
export function palm(root:T.Group,lite:boolean,reduced:boolean){
 const wallpaper=adriatic(document.documentElement.lang,lite,reduced)
 const map=new T.CanvasTexture(wallpaper.canvas)
 map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=false;map.minFilter=T.LinearFilter
 const screen=new T.MeshStandardMaterial({color:0x11151c,emissive:0xffffff,
  roughness:.165,metalness:.22,emissiveMap:map,emissiveIntensity:1.04,envMapIntensity:.12})
 const glass=handset(root,lite,screen)
 let age=0,roll=0,awake=false,back=false,held=false
 function focus(on:boolean){
  if(held===on)return
  held=on;awake=on;back=false;root.userData.phoneBack=false
 }
 function act(turn:boolean){
  if(turn)root.userData.phoneBack=back=!back
  else awake=!awake
 }
 function update(dt:number,ms:number){
  const turn=held&&back&&age>=.81
  roll=reduced?Number(held&&back):step(roll,Number(turn),dt*2.08)
  age=reduced?Number(held):step(age,Number(held||!!roll),dt*1.53)
  const pose=heldPose(age,roll)
  root.position.set(pose.x,pose.y,pose.z)
  root.rotation.set(pose.angle,pose.yaw,pose.roll,'YXZ')
  root.userData.progress=age
  if(wallpaper.frame(awake,ms)){
   map.needsUpdate=true
   root.userData.displayTick=map.version
  }
  return age
 }
 update(0,0)
 return {act,focus,update,glass,awake:()=>awake,back:()=>back}
}
