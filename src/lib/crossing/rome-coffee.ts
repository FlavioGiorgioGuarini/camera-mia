import * as T from 'three'
import {group,vec,pi} from './rome-art'
import {foundry} from './rome-horde'
import {ease} from './rome-basket'
import {coffeeCycle,machine,nearCoffee,timing,type CoffeeFrame} from './rome-coffee-cycle'
import {brewer,tray,spout,buttonY,buttonZ,press} from './rome-coffee-machine'
import type {counterAudio} from './rome-counter-sound'
import type {World,Frame} from './api'

type Audio=ReturnType<typeof counterAudio>

// Both gestures have the same jacket, wrist and nail beds as rome-grip.
// Keeping the palm behind the rim leaves the coffee and crema visible.
function hands(root:T.Group,cup:T.Group,high:boolean){
 const cast=foundry(high),skin=0xc47a59,light=0xe6a57d,nail=0xf1ba9c
 const reach=group(root),a=cast(reach),hold=group(cup),b=cast(hold)
 function sleeve(model:typeof b,x:number,y:number,z:number){
  model.cable(skin,[[x,y,z],[x+.026,y+.003,z+.043],[x+.048,y+.001,z+.095]],.033,.036)
  model.cable(0x26373e,[[x+.018,y+.001,z+.056],[x+.072,y+.026,z+.168],[x+.196,y+.014,z+.484]],.039,.078)
  for(let i=0;i<5;i++){
   const h=i*.007
   model.add(new T.TorusGeometry(.04+i*.00065,.003,5,20).rotateY(.396).translate(x+.021+h*.44,y,z+.064+h),i===0?0x657173:0x344751)
  }
 }
 // The distal pad contacts the key at local z=0. Other digits flex underneath.
 a.body(skin,.047,-.034,.137,.04,.034,.057,-.51)
 a.cable(light,[[.036,-.018,.117],[.021,-.006,.078],[.018,-.003,.045],[.004,0,.01]],.014,.009)
 a.body(light,.004,0,.01,.009,.009,.01)
 a.body(nail,.006,.008,.015,.006,.0018,.008)
 for(let i=0;i<3;i++){
  const x=.048+i*.015,y=-.031-i*.013
  a.cable(skin,[[x,y,.129],[x-.01,y,.087],[x-.014,y-.02,.078],[x-.02,y-.027,.104]],.011-i*.0007,.008-i*.0006)
  a.body(light,x-.01,y,.087,.011,.01,.013)
 }
 a.cable(skin,[[.035,-.049,.153],[.01,-.048,.13],[.003,-.032,.105]],.018,.012)
 a.body(light,.003,-.032,.105,.012,.013,.012)
 sleeve(a,.062,-.045,.159)
 a.finish()
 b.body(skin,.073,.059,.006,.024,.044,.047,-.22)
 b.body(skin,.083,.05,.034,.028,.034,.043,-.27)
 // Four different lengths around the far wall of the cup. Open out on
 // approach, close from the little finger to the index before lifting.
 const fingers:Array<T.Group>=[]
 for(let i=0;i<4;i++){
  const joint=group(hold,.061,.084-i*.019,-.017)
  fingers.push(joint)
  const d=cast(joint),y=i*.0026,k=i===3?.008:.009
  const x=-.09+(i===3?.013:0)
  d.cable(skin,[[.003,0,.009],[-.009,0,-.013],[-.033,.003,-.032+y],[-.062,.003,-.035+y],[x-.002,.002,-.026+y]],k+.002,k)
  d.body(light,x-.002,.002,-.026+y,k+.001,k,k)
  d.body(nail,x-.006,.005,-.032+y,k*.64,k*.6,k*.4)
  d.finish()
 }
 b.cable(light,[[.083,.044,.022],[.061,.049,.048],[.04,.061,.054],[.013,.071,.053]],.02,.012)
 b.body(light,.013,.071,.053,.013,.013,.012)
 b.body(nail,.014,.073,.064,.009,.007,.002)
 sleeve(b,.094,.049,.051)
 b.finish()
 reach.visible=hold.visible=false
 return (t:number,grab:number)=>{
  reach.visible=t>.51&&t<1.53
  if(reach.visible){
   const out=1-ease(t,.51,.86)+ease(t,1.14,1.53)
   reach.position.set(.19*out,buttonY-.214*out,buttonZ+.008-.006*press(t)+.384*out)
  }
  hold.visible=grab>0
  if(hold.visible){
   const outside=1-ease(grab,0,.92)
   hold.position.set(.319*outside,.109*outside,.173*outside)
   fingers.forEach((g,i)=>g.rotation.y=-.67*(1-ease(grab,.58-i*.06,1-i*.034)))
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
 const pose=hands(root,cup,w.high),cycle=coffeeCycle()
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
  pose(t,ease(lift,0,.31))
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
