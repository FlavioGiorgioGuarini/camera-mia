import * as T from 'three'
import {group,vec,pi} from './rome-art'
import {rightHand} from './rome-hand'
import {ease} from './rome-basket'
import {coffeeCycle,machine,nearCoffee,timing,type CoffeeFrame} from './rome-coffee-cycle'
import {brewer,tray,spout,buttonY,buttonZ,press} from './rome-coffee-machine'
import type {counterAudio} from './rome-counter-sound'
import type {World,Frame} from './api'

type Audio=ReturnType<typeof counterAudio>

// The index pad follows the physical key. The closing fingers approach
// perpendicular to the cup so they clear its far wall before wrapping.
function* hands(root:T.Group,cup:T.Group,high:boolean,quiet:boolean){
 const reach=group(root),hold=group(cup)
 reach.visible=hold.visible=false
 yield
 const touch=rightHand(reach,high,'press')
 yield
 const grip=rightHand(hold,high,'wrap')
 return (t:number,grab:number,tilt=0,load=0)=>{
  reach.visible=t>.51&&t<1.53
  if(reach.visible){
   const out=1-ease(t,.51,.86)+ease(t,1.14,1.53)
   const depth=press(t)
   reach.position.set(.19*out,buttonY-.214*out,buttonZ+.008-.006*depth+.384*out)
   touch(1-out,depth)
  }
  hold.visible=grab>0
  if(hold.visible){
   const out=1-ease(grab,0,.79)
   hold.position.set(.319*out,.109*out*out,.173*out*out)
   grip(ease(grab,.49,.98),quiet?0:.32*load+.68*tilt)
  }
 }
}

function soundAt(state:CoffeeFrame,sound:Audio){
 const {phase,age,previous}=state
 const passed=(time:number)=>previous<time&&age>=time
 if(phase==='brew'){
  if(passed(timing.press))sound.espresso('switch')
  const mill=Math.floor((age-timing.grind)/.112)
  if(mill>=0&&age<timing.pour&&passed(timing.grind+mill*.112))sound.espresso('mill',mill)
  const water=Math.floor((age-timing.pour)/.113)
  if(water>=0&&age<timing.cut&&passed(timing.pour+water*.113))sound.espresso('water',water)
  if(passed(timing.cut))sound.espresso('valve')
 }else if(phase==='lift'&&passed(.27))sound.espresso('paper')
 else if(phase==='sip'){
  if(passed(.41))sound.espresso('sip')
  if(passed(.84))sound.espresso('gulp')
  if(passed(1.19))sound.espresso('breath')
 }
}

export function* coffeeStation(w:World,shop:T.Group,sound:Audio){
 const {root,cup,run,text}=yield* brewer(w,shop)
 const pose=yield* hands(root,cup,w.high,w.reduced),cycle=coffeeCycle()
 const start=vec(),q=new T.Quaternion(),rot=new T.Quaternion(),point=vec()
 const gaze={
  signal:-1,
  turn(){},
  hit(x:number,y:number,width:number,height:number){
   // A tap on the visible cup and E share the same single-frame edge.
   if(gaze.signal===2)point.set(0,buttonY+.035,buttonZ)
   else{point.copy(cup.position);point.y+=.055}
   point.add(root.position).project(w.camera)
   if(Math.abs(point.z)>1)return false
   const dx=x-(point.x+1)*width*.5,dy=y-(1-point.y)*height*.5
   return Math.hypot(dx,dy)<Math.max(42,height*(gaze.signal===1?.185:.105))
  }
 }
 function update(f:Frame,cups:number){
  const pos=w.pos,near=nearCoffee(pos.x,pos.z)
  const state=cycle.step(f.dt,f.pressed,f.use,f.skip,near,cups)
  const {age,phase,active}=state
  if(!active){
   if(state.captured){
    sound.silence()
    w.cinematic=false
    if(w.gaze===gaze)w.gaze=undefined
   }
   if(near&&cups<3){gaze.signal=2;w.gaze=gaze}
   else if(w.gaze===gaze)w.gaze=undefined
   pose(0,0)
   cup.position.set(0,tray,spout);cup.rotation.x=0;cup.visible=cups<3
   run(state,cups,f.time)
   return {near,drank:false,active:false,captured:state.captured}
  }
  if(phase==='brew'&&state.previous<0){
   w.say('',0)
   w.cinematic=true
   w.gaze=gaze
   start.copy(pos);start.y+=w.eye
   q.setFromEuler(new T.Euler(w.pitch,w.yaw,0,'YXZ'))
  }
  const t=phase==='brew'?age:timing.ready
  const sip=phase==='sip'?age:0
  const lift=phase==='lift'?age:phase==='sip'||phase==='hold'?timing.lift:0
  const held=ease(lift,.39,1.14)
  const drink=ease(sip,.06,.64)*(1-ease(sip,1.08,1.52))
  const lower=ease(sip,1.42,1.91)
  const end=ease(sip,timing.lower,timing.back)
  const pressView=ease(t,1.15,2.1)
  const arrive=w.reduced?1:ease(t,0,.62)
  const close=arrive*(w.reduced?1:1-end)
  const scale=Math.min(1.48,Math.max(1,.51/w.camera.aspect))
  const takeView=w.reduced?0:held
  const eyeZ=.16+scale*(.456-.108*pressView+.209*takeView)
  const eyeY=.523-.138*pressView+.166*takeView
  const pitch=-.186-.273*pressView+.189*takeView+(w.reduced?0:.094*drink)
  const yaw=w.reduced?0:-.065*Math.sin(pi*pressView)
  const camera=w.camera
  camera.position.set(machine.x-.03*Math.sin(pi*pressView),machine.y+eyeY,machine.z+eyeZ)
  camera.position.lerpVectors(start,camera.position,close)
  rot.setFromEuler(new T.Euler(pitch,yaw,0,'YXZ'))
  camera.quaternion.slerpQuaternions(q,rot,close)
  camera.updateMatrixWorld()
  const clear=ease(lift,.315,.696)
  const tilt=.834*drink
  // Slide out under the spouts before lifting. Keep both lip and fingertips
  // in front of the near plane at the end of the sip, even in portrait.
  const forward=w.reduced?.214:.277
  const x=.012*held+.014*Math.sin(held*pi)+.31*lower
  const y=tray+.022*clear+(eyeY-.159-tray-.022)*held+.058*drink-.42*lower
  const z=spout+.189*clear+(eyeZ-forward-spout-.189)*held+(forward-.212)*drink
  cup.visible=lower<1
  cup.position.set(x,y,z);cup.rotation.x=tilt
  pose(t,ease(lift,0,.31),drink,held)
  run(state,cups,f.time)
  soundAt(state,sound)
  gaze.signal=phase==='ready'?0:phase==='hold'?1:-1
  const action=phase==='ready'?text[4]:phase==='hold'?text[5]:''
  const detail=phase==='brew'?(t<timing.grind?text[1]:t<timing.pour?text[2]:text[3]):''
  w.hud(text[0]+' · '+Math.min(3,cups+Number(state.drank))+'/3',detail,action)
  return {near,drank:state.drank,active,captured:true}
 }
 return {update,active:cycle.active,text}
}
