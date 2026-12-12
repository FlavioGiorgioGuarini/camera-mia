import * as T from 'three'

// Render the same object and materials as the desk. A small viewport on the existing
// context avoids keeping another WebGL renderer alive when the card is dismissed.
export function inspection(renderer:T.WebGLRenderer, source:T.Group, label:string, reduced:boolean) {
 const stage=new T.Scene(), copy=source.clone(), camera=new T.PerspectiveCamera(33,1.58,.001,1)
 const ring=source.userData.id==='ring'
 copy.position.set(0,0,0);copy.rotation.set(0,0,0)
 const key=new T.DirectionalLight(0xffe6c6,2.4), rim=new T.DirectionalLight(0x9abaff,3.8)
 key.position.set(-1,1,1.5);rim.position.set(2,.5,-1)
 stage.add(copy,key,rim,new T.HemisphereLight(0xfaf4f0,0x535f83,1.06))
 stage.background=new T.Color(0x0d1017)
 camera.position.z=ring?.062:.182
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})!
 canvas.width=790;canvas.height=500;canvas.className='inspect3d'
 canvas.setAttribute('aria-label',label);canvas.setAttribute('role','img')
 let pitch=.129,yaw=0,dirty=true
 copy.rotation.x=pitch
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
 const viewport=new T.Vector4()
 function draw(dt:number,env:T.Texture|null){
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
  const goal=count*(ring?Math.PI/3:Math.PI)
  const turns=Math.round((yaw-goal)/(2*Math.PI))
  yaw=goal+turns*2*Math.PI;pitch=ring?.18:.104;dirty=true
 }}
}
