import * as T from 'three'
import {host} from './mars-costume'
import {offering} from './mars-props'
import {glove} from './mars-glove'
import {encounterText} from './mars-lines'
import {group,put,ease,V,random} from './orbit'
import type {World,Frame} from './api'
import type {visitors} from './visitors'

import type {appearances} from './mars-guests'
export function meetings(court:T.Group,w:World,model:Awaited<ReturnType<typeof visitors>>,attach:Awaited<ReturnType<typeof appearances>>,done:(t:number)=>void){
 const lines=encounterText(w.lang)
 const root=group(court,0,0,-6.36),camera=w.camera
 const cast=[false,true].map(smoke=>{
  const person=host(root,model,smoke,w.high)
  const item=offering(smoke,w.high);root.add(item.g)
  item.g.visible=false
  return {person,item,smoke}
 })
 const cameo=attach(root)
 const hand=glove(root,w.high)
 hand.g.visible=false
 const lamp=put(root,new T.PointLight(0xffe6c1,0,4),.34,2.4,1.3)
 const edge=put(root,new T.PointLight(0x71fff2,0,4),-.69,2.2,-.44)
 const rand=random(31),points=[]
 for(let i=0;i<(w.high?1180:420);i++)points.push((rand()-.5)*5,rand()*3.8,rand()*3-1.6)
 const dust=new T.Points(new T.BufferGeometry().setAttribute('position',new T.Float32BufferAttribute(points,3)),new T.PointsMaterial({color:0xffcb7d,size:.0031,transparent:true,opacity:.48,depthWrite:false,blending:T.AdditiveBlending}))
 root.add(dust);dust.visible=false
 let index=-1,phase:'invite'|'choice'|'handover'|'decline'='invite'
 let time=0,total=0,greeted=false,responded=false,transfer=false
 const grip=V(),eye=V(),held=V(),look=V(),source=V()
 // At contact, use the same local frame for both sides of the pinch.
 // One face of the cut icosahedron has normal (0, .93417, .35682).
 const stoneFace=new T.Quaternion().setFromAxisAngle(V(1,0,0),-.364864)
 const palm=new T.Quaternion().setFromAxisAngle(V(0,1,0),.17)
 const seated=palm.clone().multiply(stoneFace)
 const paperGrip=new T.Quaternion().setFromEuler(new T.Euler(.02,.086,.18)).invert().multiply(palm)
 const easeIn=(x:number)=>ease(x,0,1)
 function reset(){
  cameo.reset()
  cast.forEach(({person,item},k)=>{
   person.g.visible=true;person.g.position.set(k?2.16:-2.16,0,0)
   item.g.visible=false
  })
  hand.g.visible=dust.visible=false;lamp.intensity=edge.intensity=0;index=-1;w.focus=undefined
 }
 reset()
 function begin(smoke:boolean){
  if(index!==-1)return
  index=smoke?1:0;phase='invite';time=total=0
  greeted=responded=transfer=false
  w.cinematic=true;w.actions=undefined;w.trip=0
  w.say('',0)
  edge.color.setHex(smoke?0xff6123:0x00edff)
  lamp.color.setHex(smoke?0xffcea5:0xb0deff)
  dust.material.color.copy(edge.color)
  dust.visible=true
  cast[1-index].person.g.visible=false
  w.sound('click')
 }
 function finish(){
  const timeLeft=phase==='handover'&&transfer?(index?6:8):0
  w.say('',0);w.line('',0)
  reset();w.cinematic=false;w.trip=0;w.actions=undefined
  done(timeLeft)
 }
 function decide(yes:boolean){
  if(index<0||phase!=='choice')return
  phase=yes?'handover':'decline';time=0
  w.actions=undefined;w.say('',0)
  w.sound('click')
 }
 function tick(f:Frame){
  if(index<0){
   cast.forEach(({person},k)=>{
    const x=(k?1:-1)*(.58+1.58*ease(camera.aspect,.47,1.53))
    person.g.position.x=x
    person.g.rotation.y=Math.atan2(w.pos.x-x,w.pos.z-root.position.z)
    person.pose(f.time+k*2,0,undefined,.12*Math.sin(f.time+k),w.reduced)
   })
   return false
  }
  if(f.skip){finish();return true}
  const {person,item,smoke}=cast[index]
  const reduced=w.reduced
  time+=f.dt;total+=f.dt
  const t=reduced?0:total
  const pass=phase==='handover'?time:0
  const withdrawal=phase==='decline'?easeIn(time/.9):ease(pass,1.37,2.78)
  const arrive=ease(total,0,1.6)
  const advance=ease(total,.39,2.2)
  const extend=advance*(1-withdrawal)
  const touch=ease(pass,.27,1.1),pull=ease(pass,1.42,2.33)
  const rise=ease(pass,2.46,3.54),glint=ease(pass,3.05,3.64)
  const low=Math.max(0,1-ease(pass,2.4,3.5))
  const breath=.009*Math.sin(1.91*t)
  if(total>.37&&!greeted){
   greeted=true
   w.line(smoke?'second':'first',5)
  }
  if(phase==='invite'&&total>=2.67){
   phase='choice';time=0
   w.actions=[{label:lines.take,run:()=>decide(true)},{label:lines.leave,run:()=>decide(false)}]
   w.say(smoke?lines.second:lines.first,Number.POSITIVE_INFINITY)
  }
  if(!transfer&&pass>=1.32){transfer=true;w.sound(smoke?'click':'chime',.13)}
  if(!responded&&pass>=3.55){responded=true;w.line(smoke?'guest2':'guest1',smoke?2.45:3.3)}
  const speaking=w.audio?.face?.(smoke?'smoke':'prism')
  person.g.position.set((smoke?-1:1)*.39*(1-arrive),0,-.47*(1-arrive))
  person.g.rotation.y=(smoke?.44:-.44)*(1-arrive)+.027*Math.sin(t*.92)
  person.pose(t,extend,speaking,(smoke?-.08:.07)+.055*Math.sin(t*.72),reduced)
  person.skull.rotation.x+=.1*extend-.081*ease(pass,3.2,4.6)
  person.grip.getWorldPosition(grip)
  root.worldToLocal(grip)
  if(!transfer)source.copy(grip)
  const narrow=1-ease(camera.aspect,.47,1.19)
  const focus=advance*low
  const dist=1.62+narrow*.24+.57*(1-arrive)-.18*focus
  eye.set(.036+.073*focus,1.84-.117*focus+breath,dist)
  w.focus=eye.z+.14
  const faceY=smoke?2.09:2.012
  if(reduced)eye.set(.05,1.79,1.63+narrow*.47)
  look.set(-.018,faceY-.059,.17)
  look.lerp(grip,(.52-narrow*.13)*focus)
  camera.position.copy(eye).add(root.position)
  camera.lookAt(look.add(root.position))
  if(!reduced)camera.rotateZ(.009*Math.sin(t*.9)+.036*Math.sin(glint*Math.PI))
  held.copy(source)
  if(transfer){
   held.lerp(V(.082,1.66,eye.z-.415),pull)
   held.y-=.046*Math.sin(pull*Math.PI)
   held.lerp(V(.013,eye.y-.045,eye.z-.147),rise)
  }
  item.g.visible=rise<.96&&withdrawal<.93||transfer&&rise<.96
  item.g.position.copy(held)
  if(smoke)item.g.rotation.set(.02,.086+.73*rise,.18-.35*pull)
  else{
   // Stop free rotation as the glove arrives. A fixed departure pose
   // avoids changing the direction of the slerp during a long dialogue.
   const spin=reduced?0:t-Math.max(0,pass-.27)
   item.g.rotation.set(.17*spin,.79*spin,spin*.46)
   if(touch)item.g.quaternion.slerp(seated,touch)
  }
  item.g.scale.setScalar((smoke?1.12:1.28)*(1-ease(rise,.64,.98)))
  item.tick(t,pull,reduced)
  hand.g.visible=pass>.23&&pass<4.2
  if(hand.g.visible){
   hand.g.position.copy(held).add(V(.31,-.23,.12).multiplyScalar(1-touch))
   hand.g.position.add(V(.26,-.43,-.12).multiplyScalar(ease(pass,3.15,4.2)))
   if(smoke){
    hand.g.quaternion.copy(item.g.quaternion).multiply(paperGrip)
    if(touch<1)hand.g.rotateZ(-.26*(1-touch))
   }else{
    hand.g.rotation.set(-.06*pull,.17-.2*pull,-.26*(1-touch)+.13*rise)
    if(touch===1)item.g.quaternion.copy(hand.g.quaternion).multiply(stoneFace)
   }
   hand.close(ease(pass,.85,1.29)*(1-.55*ease(pass,3.15,4.2)),smoke)
  }
  const trip=(smoke?.52:.94)*glint*(w.mild?.17:1)
  w.trip=trip
  lamp.intensity=(smoke?2.62:2.27)*(.68+.32*arrive)
  edge.intensity=(smoke?6.7:5.82)*(.86+.14*Math.sin(t*1.6))
  dust.rotation.y=t*.049;dust.position.y=.065*Math.sin(t*.7)
  w.hud(smoke?'VESPER':'NACRE',smoke?lines.smoke:lines.prism)
  if(transfer)cameo.display(index,pass,person.g)
  if(pass>=7.05||phase==='decline'&&time>=1.05)finish()
  return true
 }
 return {begin,tick,reset}
}
