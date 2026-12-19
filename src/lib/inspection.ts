import * as T from 'three'
import {stride} from './lift.ts'
import {liftCover} from './travel-book.ts'

// Work in the inspector's camera axes. The two angled links and the pop
// filter can swing outside the default crop when the mic is tilted. Bound
// each rigid part separately and refresh only the flexing lead's bounds.
function fitArm(root:T.Group,camera:T.PerspectiveCamera){
 const parts:{mesh:T.Mesh,box:T.Box3,version:number}[]=[]
 root.traverse(mesh=>{
  if(mesh instanceof T.Mesh)parts.push({mesh,box:new T.Box3(),version:-1})
 })
 const corner=new T.Vector3(),margin=1.05/Math.tan(T.MathUtils.degToRad(camera.fov*.5))
 return ()=>{
  root.updateMatrixWorld()
  let distance=1.84
  for(const part of parts){
   const {mesh,box}=part,pos=mesh.geometry.attributes.position
   const version=pos instanceof T.BufferAttribute?pos.version:pos.data.version
   if(part.version!==version){
    box.makeEmpty()
    for(let i=0;i<pos.count;i++)box.expandByPoint(corner.fromBufferAttribute(pos,i))
    part.version=version
   }
   for(let k=0;k<8;k++){
    corner.set(k&1?box.max.x:box.min.x,k&2?box.max.y:box.min.y,k&4?box.max.z:box.min.z).applyMatrix4(mesh.matrixWorld)
    distance=Math.max(distance,corner.z+margin*Math.max(Math.abs(corner.x)/camera.aspect,Math.abs(corner.y)))
   }
  }
  camera.position.z=distance
 }
}

// Render the same object and materials as the desk. A small viewport on the existing
// context avoids keeping another WebGL renderer alive when the card is dismissed.
export function inspection(renderer:T.WebGLRenderer, source:T.Group, label:string, reduced:boolean) {
 const id=source.userData.id,pair=id==='adam',arm=id==='mic',phone=id==='phone',ring=id==='ring',caseOnly=id==='buds',headset=id==='ath'||id==='aiaiai'
 const book=id==='passport',aspect=book?.96:1.58
 const stage=new T.Scene(), copy=new T.Group(), camera=new T.PerspectiveCamera(33,aspect,.003,arm?4:pair?2:1)
 // Keep the pivot centred on the physical part, without bringing along
 // the desk cable or copying the position of a headset in mid-lift.
 const shell=(source.getObjectByName('headset')??source).clone()
 shell.position.set(arm?.18:0,arm?-.264:caseOnly?-.009:headset?-.004:0,headset?.037:0)
 shell.rotation.set(phone?Math.PI/2:0,0,0);copy.add(shell)

 // Centre the two cabinets independently. Their geometry and materials
 // stay shared with the room. Keep every moving driver on its own pivot.
 const boxes:T.Object3D[]=[],drivers:{unit:T.Object3D,woofer:T.Object3D,roll:T.Mesh,copy:T.Mesh}[]=[]
 if(pair){
  for(const name of ['monitor-L','monitor-R']){
   const monitor=source.getObjectByName(name)!,speaker=shell.getObjectByName(name)!
   speaker.position.set(boxes.length?.19:-.19,0,0)
   boxes.push(speaker)
   drivers.push({unit:monitor.getObjectByName('diaphragm')!,woofer:speaker.getObjectByName('diaphragm')!,
    roll:monitor.getObjectByName('surround') as T.Mesh,copy:speaker.getObjectByName('surround') as T.Mesh})
  }
 }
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
 if(pair){
  stage.environmentIntensity=.19
  key.intensity=1.18;key.position.set(-2,1.3,1)
  rim.color.setHex(0x65bdff);rim.intensity=3.1
  const edge=new T.DirectionalLight(0x57efae,3.8)
  edge.position.set(-1.6,.37,-1);stage.add(edge)
 }
 camera.position.z=pair?.83:arm?1.84:phone?.318:ring?.059:caseOnly?.127:headset?.397:.174
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false})!
 canvas.width=book?960:790;canvas.height=book?1000:500;canvas.className='inspect3d'
 if(book){canvas.style.aspectRatio=String(aspect);canvas.style.maxHeight='55svh'}
 canvas.setAttribute('aria-label',label);canvas.setAttribute('role','img')
 let opened=book,opening=0,pause=book&&!reduced?.32:0
 function cover(value:boolean){
  if(!book)return
  opened=value;pause=0;dirty=true
 }
 const initial=book?-.037:pair?.078:phone?-.073:headset?1.19:caseOnly?.39:ring?.189:.107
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
 if(id==='tape'||ring||phone||pair||book||arm){
  canvas.tabIndex=0
  canvas.setAttribute('aria-keyshortcuts','ArrowLeft ArrowRight ArrowDown ArrowUp')
  canvas.onkeydown=e=>{
   if(e.key==='ArrowLeft'||e.key==='ArrowRight')yaw+=e.key==='ArrowLeft'?-.21:.21
   else if(e.key==='ArrowDown'||e.key==='ArrowUp')pitch=T.MathUtils.clamp(pitch+(e.key==='ArrowDown'?.15:-.15),-1.47,1.47)
   else return
   e.stopPropagation();e.preventDefault();dirty=true
  }
 }
 const reframe=arm?fitArm(copy,camera):undefined
 let lastDisplay=-1,lastSolo=-1
 const viewport=new T.Vector4()
 function draw(dt:number,env:T.Texture|null){
  for(const [a,b] of joints){
   if(!a.quaternion.equals(b.quaternion)){b.quaternion.copy(a.quaternion);dirty=true}
  }
  if(pair&&source.userData.solo!==lastSolo){lastSolo=source.userData.solo;dirty=true}
  for(const {unit,woofer,roll,copy:elastic} of drivers){
   if(unit.position.z!==woofer.position.z){
    woofer.position.z=unit.position.z
    elastic.morphTargetInfluences![0]=roll.morphTargetInfluences![0]
    dirty=true
   }
  }
  if(book&&opening!==Number(opened)){
   pause=Math.max(0,pause-dt)
   if(!pause){
    opening=reduced?Number(opened):T.MathUtils.clamp(opening+(opened?1:-1)*dt/.82,0,1)
    dirty=true
   }
  }
  if((phone||book)&&lastDisplay!==source.userData.displayTick){lastDisplay=source.userData.displayTick;dirty=true}
  if(!dirty&&stage.environment===env)return
  stage.environment=env
  const factor=reduced||held!==undefined?1:1-Math.exp(-dt*12)
  copy.rotation.y+=(yaw-copy.rotation.y)*factor
  copy.rotation.x+=(pitch-copy.rotation.x)*factor
  dirty=Math.abs(yaw-copy.rotation.y)+Math.abs(pitch-copy.rotation.x)>.0005
  reframe?.()
  if(pair){
   // The effective bounding depth increases as the pair turns, so pull
   // back to keep even the lower rear corners in frame in portrait.
   const ax=copy.rotation.x,ay=copy.rotation.y
   const gap=.154+.039*Math.abs(Math.sin(ay))+.045*Math.abs(Math.sin(ax))
   boxes.forEach((box,i)=>{
    const side=i?1:-1
    box.position.x=gap*side
    box.rotation.set(ax,ay-side*.13,0,'YXZ')
   })
   camera.position.z=.83+.096*Math.abs(Math.sin(ay))+.158*Math.abs(Math.sin(ax))
   shell.quaternion.copy(copy.quaternion).invert()
  }
  if(book){
   const u=T.MathUtils.smootherstep(opening,0,1)
   liftCover(shell,u)
   shell.position.y=.044*(1-u)
   // Follow the moving centre, pulling back as the lid swings toward us.
   const tilt=Math.abs(Math.sin(copy.rotation.x))+Math.abs(Math.sin(copy.rotation.y))
   camera.position.z=.269+.070*u+.104*Math.sin(Math.PI*u)+.084*tilt
  }
  const gl=renderer.domElement,ratio=renderer.getPixelRatio()
  const w=Math.min(gl.width,Math.floor(gl.height*aspect),canvas.width),h=Math.floor(w/aspect)
  renderer.getViewport(viewport)
  try {
   renderer.setViewport(0,0,w/ratio,h/ratio)
   renderer.setScissor(0,0,w/ratio,h/ratio);renderer.setScissorTest(true)
   renderer.render(stage,camera)
   ctx.drawImage(gl,0,gl.height-h,w,h,0,0,canvas.width,canvas.height)
  } finally {
   renderer.setScissorTest(false);renderer.setViewport(viewport)
  }
 }
 return {canvas,draw,cover,rotate:(count:number)=>{
  // Keep the text answer, physical side and puzzle progress in sync even after a drag.
  if(pair||headset||caseOnly||arm||book){yaw+=Math.PI/3;pitch=initial;dirty=true;return}
  const goal=phone?count*Math.PI+.11:count*stride(id)
  const turns=Math.round((yaw-goal)/(2*Math.PI))
  yaw=goal+turns*2*Math.PI;pitch=initial;dirty=true
 }}
}
