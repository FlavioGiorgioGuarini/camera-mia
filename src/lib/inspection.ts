import * as T from 'three'
import {stride} from './lift'

// Render the same object and materials as the desk. A small viewport on the existing
// context avoids keeping another WebGL renderer alive when the card is dismissed.
export function inspection(renderer:T.WebGLRenderer, source:T.Group, label:string, reduced:boolean) {
 const id=source.userData.id,arm=id==='mic',phone=id==='phone',ring=id==='ring',caseOnly=id==='buds',headset=id==='ath'||id==='aiaiai'
 const stage=new T.Scene(), copy=new T.Group(), camera=new T.PerspectiveCamera(33,1.58,.003,arm?4:1)
 // Keep the pivot centred on the physical part, without bringing along
 // the desk cable or copying the position of a headset in mid-lift.
 const shell=(source.getObjectByName('headset')??source).clone()
 shell.position.set(arm?.18:0,arm?-.264:caseOnly?-.009:headset?-.004:0,headset?.037:0)
 shell.rotation.set(phone?Math.PI/2:0,0,0);copy.add(shell)

 // The boom cable shares a live vertex buffer. Match its moving joints
 // to the source before rendering the inspector, including while sliding.
 const joints:[T.Object3D,T.Object3D][]=[]
 if(id==='tape'){
  for(const name of ['supply','takeup'])joints.push([source.getObjectByName(name)!,shell.getObjectByName(name)!])
 }
 if(arm){
  const pair=(a:T.Object3D,b:T.Object3D)=>{
   if(a!==source&&a instanceof T.Group)joints.push([a,b])
   a.children.forEach((v,i)=>pair(v,b.children[i]))
  }
  pair(source,shell)
 }
 const key=new T.DirectionalLight(0xffe6c6,2.4), rim=new T.DirectionalLight(0x9abaff,3.8)
 key.position.set(-1,1,1.5);rim.position.set(2,.5,-1)
 stage.add(copy,key,rim,new T.HemisphereLight(0xfaf4f0,0x535f83,1.06))
 stage.background=new T.Color(0x0d1017)
 camera.position.z=arm?1.84:phone?.318:ring?.059:caseOnly?.127:headset?.397:.174
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})!
 canvas.width=790;canvas.height=500;canvas.className='inspect3d'
 canvas.setAttribute('aria-label',label);canvas.setAttribute('role','img')
 const initial=phone?-.073:headset?1.19:caseOnly?.39:ring?.189:.107
 let pitch=initial,yaw=phone?(source.userData.phoneBack?Math.PI+.11:.11):headset?-.72:(source.userData.turn??0)*stride(id),dirty=true
 copy.rotation.order='YXZ';copy.rotation.x=pitch;copy.rotation.y=yaw
 let held:number|undefined,x=0,y=0
 canvas.onpointerdown=e=>{
  if(held!==undefined)return
  held=e.pointerId;canvas.setPointerCapture(held);x=e.clientX;y=e.clientY
 }
 canvas.onpointermove=e=>{
  if(e.pointerId!==held)return
  yaw+=(e.clientX-x)*.019;pitch=T.MathUtils.clamp(pitch+(e.clientY-y)*.016,-1.47,1.47)
  x=e.clientX;y=e.clientY;dirty=true
 }
 canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(held===e.pointerId)held=undefined}
 if(id==='tape'||ring||phone){
  canvas.tabIndex=0
  canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowDown ArrowUp')
  canvas.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.21:.21
   else if(e.key==='ArrowDown'||e.key==='ArrowUp')pitch=T.MathUtils.clamp(pitch+(e.key==='ArrowDown'?.15:-.15),-1.47,1.47)
   else return
   e.stopPropagation();e.preventDefault();dirty=true
  }
 }
 let lastDisplay=-1
 const viewport=new T.Vector4()
 function draw(dt:number,env:T.Texture|null){
  for(const [a,b] of joints){
   if(!a.quaternion.equals(b.quaternion)){b.quaternion.copy(a.quaternion);dirty=true}
  }
  if(phone&&lastDisplay!==source.userData.displayTick){lastDisplay=source.userData.displayTick;dirty=true}
  if(!dirty&&stage.environment===env)return
  stage.environment=env
  const factor=reduced||held!==undefined?1:1-Math.exp(-dt*12)
  copy.rotation.y+=(yaw-copy.rotation.y)*factor
  copy.rotation.x+=(pitch-copy.rotation.x)*factor
  dirty=Math.abs(yaw-copy.rotation.y)+Math.abs(pitch-copy.rotation.x)>.0005
  const gl=renderer.domElement,ratio=renderer.getPixelRatio()
  const w=Math.min(gl.width,Math.floor(gl.height*1.58),790),h=Math.floor(w/1.58)
  renderer.getViewport(viewport)
  try {
   renderer.setViewport(0,0,w/ratio,h/ratio)
   renderer.setScissor(0,0,w/ratio,h/ratio);renderer.setScissorTest(true)
   renderer.render(stage,camera)
   ctx.drawImage(gl,0,gl.height-h,w,h,0,0,790,500)
  } finally {
   renderer.setScissorTest(false);renderer.setViewport(viewport)
  }
 }
 return {canvas,draw,rotate:(count:number)=>{
  // Keep the text answer, physical side and puzzle progress in sync even after a drag.
  if(headset||caseOnly||arm){yaw+=Math.PI/3;pitch=initial;dirty=true;return}
  const goal=phone?count*Math.PI+.11:count*stride(id)
  const turns=Math.round((yaw-goal)/(2*Math.PI))
  yaw=goal+turns*2*Math.PI;pitch=initial;dirty=true
 }}
}
