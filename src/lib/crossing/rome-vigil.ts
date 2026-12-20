import * as T from 'three'
import {legion} from './rome-legion'
import {visage,weathering} from './rome-visage'
import {chase,ease,emergence,riseDuration} from './rome-pursuit'
import {along,passage,rung,shards,prng,yaw,vec,type Art} from './rome-art'
import type {World,Frame} from './api'
import type {vaultAudio} from './rome-foley'
import {shotClock} from './rome-clock'

type Names={firstBone:string;wake:string;back:string;ahead:string;flee:string}

// A single, non-looping burst of grit dislodged as the arch sheds its mortar.
// Seeds and birth times are deterministic, including when a frame is skipped.
function mortar(scene:T.Group,high:boolean){
 const n=high?183:74,rnd=prng(713)
 const chips=new T.InstancedMesh(new T.IcosahedronGeometry(1,0),
  new T.MeshStandardMaterial({roughness:.92}),n)
 const samples=Array.from({length:n},(_,i)=>{
  chips.setColorAt(i,new T.Color().setHSL(.055+rnd()*.037,.27,.25+.43*rnd()))
  return {x:(rnd()-.5)*4.27,z:(rnd()-.5)*4,born:.41+rnd()*2.13,h:4.22+.76*rnd(),r:.006+.041*rnd(),v:rnd()-.5}
 })
 const item=new T.Object3D()
 scene.add(chips);chips.frustumCulled=false;chips.visible=false
 return (t:number)=>{
  chips.visible=t>.4&&t<4.1
  if(!chips.visible)return
  chips.position.copy(passage.point(8))
  samples.forEach(({x,z,born,h,r,v},i)=>{
   const a=t-born,fall=Math.sqrt(h/5),b=Math.max(0,a-fall)
   const size=a<0?0:r*(1-ease(b,.28,.62))
   item.scale.set(size,.55*size,1.6*size)
   item.rotation.set(i+a*6,v*23,i*.43+a*9)
   item.position.set(x+a*v,Math.max(0,h-5*a*a)+Math.max(0,1.92*b-5*b*b)+Math.max(0,.5-x)*-.258+.025,z)
   item.updateMatrix();chips.setMatrixAt(i,item.matrix)
  })
  chips.instanceMatrix.needsUpdate=true
 }
}

// The inner portcullis faces the opposite way to the XII entrance.
// Local Y=0 is the threshold. Both chains slide with the grating.
function portcullis(a:Art,base:T.Group,high:boolean){
 const bars=new T.Group();base.add(bars)
 bars.position.x=91.63
 for(let i=-9;i<=9;i++){
  a.box(bars,0x231e21,0,2.52,i*.25,.135,5.25,.078,0,'iron')
  for(const y of [.27,2.39,3.54])a.box(bars,0x583f30,-.107,y,i*.25,.086,.093,.092,0,'iron',Math.PI/4)
 }
 for(const y of [.27,2.39,3.54,4.35])a.box(bars,0x3c2b21,-.062,y,0,.077,.156,4.92,0,'iron')
 for(const side of [-1,1]){
  const n=high?25:17
  for(let i=0;i<n;i++){
   const k=i/(n-1),y=1.09+3.46*k
   a.put(bars,'round',0x584330,-.16,y,side*(.06+2.25*k*k),.093,5.55/n,.093,0,'iron',side*Math.atan(1.3*k))
   if(i%2===0)a.put(bars,'ball',0x8c6941,-.169,y,side*(.06+2.25*k*k),.159,.168,.168,0,'iron')
  }
 }
 return (t:number)=>{
  bars.visible=t>=0
  if(bars.visible)bars.position.y=4.98*(1-ease(t,0,.46))+.09*Math.sin(Math.PI*ease(t,.46,.64))
 }
}

export function* vigil(w:World,base:T.Group,a:Art,sound:ReturnType<typeof vaultAudio>,text:Names,
  lantern:T.PointLight,rim:T.PointLight){
 const map=yield* weathering(w.high)
 const {head,animate}=visage(w.high,map)
 yield
 const boss=legion(base,w.high,head)
 const {rig}=boss
 const dirt=w.reduced?undefined:mortar(base,w.high),gate=portcullis(a,base,w.high)
 const shadow=new T.Group();base.add(shadow)
 a.put(shadow,'pool',0x090507,0,0,0,3.8,1,3.15,0,'shade')
 let runner=chase(0),time=-1,glance=0,at=0,stepAt=0,lead=0
 const shot=shotClock(w.audio?.ctx)
 const {camera}=w
 const target=vec(),portrait=vec()
 let taunting=false
 const check=[{label:text.back,run:()=>{glance=1.38;w.actions=resume}}]
 const resume=[{label:text.ahead,run:()=>{glance=0;w.actions=check}}]
 function reset(){
  // The vault can finish streaming while the player is already in the
  // lift, the showroom or the workbench. Only clear the guard's choices.
  if(w.actions===check||w.actions===resume)w.actions=undefined
  shot.finish(true)
  glance=0;time=-1;taunting=false
  rig.visible=shadow.visible=false
  rim.intensity=0
  lead=0;dirt?.(-1);gate(-1)
 }
 function start(d:number){
  reset();runner=chase(d);at=d;gate(1)
  w.actions=check
 }
 function pose(f:Frame,d:number,shift:number,stride:number,awaken:number,attack:number){
  at=d
  const p=passage.point(at),h=passage.heading(at)
  rig.visible=shadow.visible=true
  rig.position.copy(along(p,h,0,shift))
  rig.rotation.y=time>=0?h+Math.PI:yaw(w.pos,rig.position)
  rig.scale.setScalar(.722+.278*ease(at,rung+10,rung+21))
  shadow.position.copy(rig.position);shadow.position.y+=.031
  shadow.rotation.set(Math.asin((passage.point(at+.2).y-passage.point(at-.2).y)/.4),h,0,'YXZ')
  const reach=w.mild?.38*attack:attack
  const poseTime=time>=0?time:f.time
  const speech=time>=0&&!w.reduced&&w.audio?.ctx.state==='running'
   ?w.audio.linePower?.('legion')??0:0
  const timbre=speech>0?w.audio?.lineTimbre?.('legion')??0:0
  boss.animate(poseTime,stride,awaken,reach,w.mild,w.reduced)
  animate(poseTime,awaken,reach,w.mild,w.reduced,speech,timbre)
 }
 const {pause:pauseWake,resume:resumeWake}=shot
 function begin(f:Frame){
  time=0;w.cinematic=true
  w.hud(text.firstBone,'');w.line('legion',3.3)
  shot.start(f,offset=>sound.wake(offset,w.mild))
 }
 function awaken(f:Frame){
  if(time<0)return
  time=shot.read(f)
  if(f.skip||time>=riseDuration){
   if(f.skip)w.line('',0)
   shot.finish(f.skip) // Let the last impact decay into the chase.
   start(8.72);lead=1.22
   pose(f,8.72,0,0,1,0)
   w.cinematic=false;w.say(text.flee,2.28)
   return
  }
  const beat=emergence(time)
  pose(f,beat.at,0,0,beat.arise,beat.reach)
  dirt?.(w.mild?-1:time);gate(w.reduced?1:time)
  const face=head.getWorldPosition(target)
  const portrait=Math.min(1,camera.aspect)
  if(w.reduced){
   camera.position.set(85.1,1.37,.17);camera.lookAt(89.6,2.16,0)
  }else{
   // Dolly in under the crest, keeping the living eye just above centre.
   const glide=ease(time,.05,2.56),zoom=beat.close*(w.mild?.29:1)
   const away=T.MathUtils.lerp(5.03-glide*1.04,1.26+.54*(1-portrait),zoom)
   const y=T.MathUtils.lerp(.69+glide*.91,face.y-.50,zoom)
   camera.position.set(face.x-away,y,-.55+.67*glide-.16*zoom)
   face.y-=(.21+.79*beat.arise)*(1-zoom)+.072*zoom
   camera.lookAt(face)
  }
 }
 function follow(f:Frame,s:number,count:number){
  if(!w.actions)w.actions=check
  if(glance>0){
   glance=Math.max(0,glance-f.dt)
   if(!glance)w.actions=check
  }
  lead=Math.max(0,lead-f.dt)
  const frame=runner.step(f.dt*(1-ease(lead,0,1.22)),s,count,.722+.278*ease(at,rung+10,rung+21),w.mild)
  const {at:d,stride,reach,contact,left,strike}=frame
  // Leave the plinths to the outside of each stride.
  let shift=0
  for(let i=0;i<shards.length;i++)shift+=(i%2?1:-1)*.52*(1-ease(Math.abs(shards[i]-d),.4,6))
  pose(f,d,shift,stride,1,reach)
  const dist=rig.position.distanceTo(w.pos)
  if(contact&&f.time>stepAt){
   const bearing=Math.sin(w.yaw-yaw(w.pos,rig.position))
   sound.tread(left,dist,bearing*(glance?-1:1),w.mild)
   stepAt=f.time+.124
  }
  return {strike,dist}
 }
 function taunt(seconds:number,speech?:{power:number;timbre:number},still=w.reduced){
  const t=Math.max(0,seconds)
  taunting=true;at=passage.size-2.6
  rig.visible=shadow.visible=true
  rig.position.copy(passage.point(at))
  rig.rotation.y=-Math.PI/2;rig.scale.setScalar(1)
  shadow.position.copy(rig.position);shadow.position.y+=.031;shadow.rotation.set(0,rig.rotation.y,0)
  const shout=ease(t,.84,1.16)*(1-ease(t,1.86,2.2))
  const cry=shout*(still?1:speech?.power??(.94+.06*Math.cos((t-1.16)*22)))
  const {hand,tip}=boss.taunt(t,cry,w.mild,still)
  animate(t,1,cry,w.mild,still,still?0:speech?.power,speech?.timbre)
  const face=head.getWorldPosition(portrait)
  return {face,hand,tip,cry}
 }
 function lights(){
  if(!rig.visible)return
  if(taunting){
   rim.position.copy(rig.position).add(vec(-1.92,5.48,1.74))
   rim.color.setHex(0xff8238);rim.intensity=w.mild?3.6:6.4
   return
  }
  const h=passage.heading(at)
  if(time>=0){
   const face=head.getWorldPosition(target)
   rim.position.copy(face).add(vec(1.43,.21,-.85))
   rim.color.setHex(0x88ccff);rim.intensity=9.4
   lantern.position.copy(face).add(vec(-1.13,-.39,.89))
   lantern.color.setHex(0xff9253);lantern.intensity=3.38+1.09*Math.sin(time*5)
  }else{
   rim.position.copy(along(rig.position,h,1.27,.75))
   rim.position.y+=3.07*rig.scale.x
   rim.color.setHex(0xff5221);rim.intensity=w.mild?6:11.2
  }
 }
 function beforeRender(){
  // Only the lens turns. Steering, forward movement and the player's real
  // yaw are never reversed and return instantly on a second tap.
  if(glance<=0||!rig.visible||w.cinematic)return
  target.copy(rig.position);target.y+=3.72*rig.scale.x
  camera.lookAt(target)
 }
 reset()
 function sentinel(f:Frame,n:number,u:number,strike:number,side:number){
  const arc=stillSweep(u),distance=passage.size-7.9+strike*3
  const p=passage.point(passage.size),h=passage.heading(passage.size)
  pose(f,distance,side*(1-strike)*(n===0?.85:n===1?1.2:.26),f.time*2,ease(u,.26,.81),strike)
  rig.position.y-=n===0?2.9*(1-ease(u,0,.7)):0
  const eye=along(p,h,-.62,arc*side*1.2)
  // The lens has left the player at the cable. Track this shot, including
  // a cold resume, instead of turning back towards the prior player pose.
  rig.rotation.y=yaw(eye,rig.position)
  camera.position.copy(eye);camera.position.y+=1.62+arc*(n===2?2.8:.36)
  const focus=head.getWorldPosition(portrait);focus.y-=1
  camera.lookAt(focus)
  if(n===1&&!w.reduced)camera.rotateZ(arc*side*.18)
  rim.position.copy(focus);rim.position.z+=.6;rim.intensity=6+strike*13
 }
 function stillSweep(u:number){return w.reduced?0:Math.sin(u*Math.PI)}
 return {sentinel,head,begin,awaken,pauseWake,resumeWake,start,follow,taunt,reset,lights,beforeRender,playing:()=>time>=0}
}
