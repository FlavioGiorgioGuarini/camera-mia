import * as T from 'three'
import {lastBite} from './forest-escalation'
import {roadEnd} from './forest-road'
import type {World,Frame} from './api'
import type {unwired} from './unwired'
import type {coupe} from './forest-car'
import type {forestShrieks} from './forest-shrieks'
import type {scars} from './forest-crater'
import type {motor} from './forest-motor'

const ease=T.MathUtils.smoothstep
const vec=()=>new T.Vector3()

// Resolve the close-up against the animated skeleton in world space. Keep the
// window anchor low until the camera is clear of the driver's side of the car.
export function roadside(w:World,actor:ReturnType<typeof unwired>,vehicle:ReturnType<typeof coupe>,
    horror:ReturnType<typeof forestShrieks>,road:ReturnType<typeof scars>,lamp:T.PointLight,
    fill:T.PointLight,note:T.Group,words:string[],pages:string){
 const head=actor.body.getObjectByName('skull')!
 const start=vec(),outside=vec(),mouth=vec(),front=vec(),target=vec(),eye=vec()
 const clock=lastBite(),mark={x:-3.86,z:roadEnd-1.42}
 const finalZ=note.position.z
 let before=0
 return function tick(f:Frame,engine:ReturnType<typeof motor>){
  const c=w.camera,b=vehicle.body.position,j=actor.body
  const {age:t,open,released:r,lost,remaining}=clock(f.dt,f.pressed,w.mild,w.touch)
  const quiet=w.mild||w.reduced
  const impact=before<.49&&t>=.49
  if(impact){horror.play('impact');w.sound('impact',-.85)}
  if(before<.94&&t>=.94)horror.play('rush')
  if(before<1.64&&t>=1.64)w.sound('pulse')
  before=t
  if(r===0){w.sound('rush');horror.play('blink')}
  const fly=ease(t,0,.49),grab=ease(t,.54,1.63),thrown=ease(r,0,.84)
  const grip=grab*(1-thrown),drive=ease(r,.84,3.12)
  const u=T.MathUtils.clamp((r-.84)/2.28,0,1)
  const speed=(roadEnd-finalZ-2.35)*6*u*(1-u)/2.28
  b.set(0,.05,T.MathUtils.lerp(roadEnd,finalZ+2.35,drive))
  vehicle.update(185-b.z,speed,drive>.78||r<.84)
  engine?.update(speed,0,drive>.78||r<.84,mark.x,mark.z-b.z,grip,f.time,w.mild)
  const rise=quiet?0:15*(1-fly)
  j.position.set(mark.x-1.8*thrown,rise,mark.z+2.4*thrown)
  j.rotation.y=1.19
  const slam=ease(t,.34,.49)*(1-ease(t,.54,.88))
  actor.pose(f.dt,6.6,false,.44+.5*grip,grab,false,false,3.7,undefined,true,b,false,false,undefined,
    {mode:'attack',rise,fall:1-fly,slam,pounce:.64*grip,glass:true},7,w.reduced)
  road.update(f.dt,impact?{mark,launch:0,fall:0,slam:1,rise:0,dissolve:0,warn:0,hit:false,ghost:false,cue:'impact'}:undefined,w.reduced)
  head.localToWorld(mouth.set(-.02,.081,.138))
  head.getWorldDirection(front)
  const gap=quiet?1.86:Math.max(.93,1.52-.53*(1-remaining))+.24*Math.max(0,1-c.aspect)
  eye.copy(mouth).addScaledVector(front,gap)
  eye.x=Math.min(eye.x,-1.12)
  start.set(b.x-.382,1.315,b.z-.074)
  outside.set(-1.48,1.31,roadEnd-.17)
  const door=ease(t,.47,.95)*(1-ease(r,.59,.84))
  const lifted=ease(t,.94,1.62)*(1-ease(r,0,.59))
  c.position.copy(start).lerp(outside,door).lerp(eye,lifted)
  if(!quiet&&r>=0&&r<.59)c.position.y+=.59*Math.sin(Math.PI*r/.59)
  const face=ease(t,.19,.91)*(1-ease(r,.21,.92))
  target.set(-.13,1.5,b.z-13).lerp(mouth,face)
  c.lookAt(target)
  if(!quiet)c.rotateZ(-.14*grip+.05*slam)
  w.pos.copy(start);w.pos.y-=w.eye
  lamp.color.setHex(0xa7e1ff);lamp.position.copy(mouth).addScaledVector(front,1.6);lamp.position.y+=.57
  lamp.intensity=(quiet?2.3:4.7)*face
  fill.color.setHex(0xff7b45);fill.position.set(-1.12,2.4,roadEnd-.39);fill.intensity=2.3+2*slam
  if(lost){
   w.hud('IV   /   ×')
   horror.play('hurt');w.hurt(w.hp)
   return false
  }
  if(r<0){
   const ticks=Math.ceil(remaining*14)
   w.hud('IV   /   '+pages+' 07 / 08',open?'▰'.repeat(ticks)+'▱'.repeat(14-ticks):'◈',open?words[5]:'')
   return false
  }
  const left=b.z-finalZ
  w.hud('IV   /   '+pages+' 07 / 08','↓  '+Math.ceil(left)+' m')
  // Only release the actual two-sided sheet as the bonnet reaches its stand.
  const catchUp=ease(r,2.55,3.12)
  if(catchUp>0){
   w.hud('IV   /   '+pages+' 07 / 08',words[6])
   for(const child of note.children){
    if(child instanceof T.Mesh&&child.material.map){
     child.position.y=1.346+catchUp*.14+.22*Math.sin(Math.PI*catchUp)
     child.position.z=(child.rotation.y===0?.057:-.057)+catchUp*1.43
     child.rotation.x=-.38*catchUp;child.rotation.z=.28*catchUp
    }
   }
  }
  if(r<3.12)return false
  w.sound('chime');w.driving=false;lamp.intensity=0;fill.intensity=0
  return true
 }
}
