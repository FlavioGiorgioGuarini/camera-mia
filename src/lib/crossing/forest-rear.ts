import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import type {World} from './api'

// A wide-angle rear camera mounted above the roofline. The image is sampled in
// reverse along U so that a runner on the left shoulder stays on the left.
export function rearView(w:World,car:T.Group){
 const root=new T.Group(),shell=new T.Group()
 root.name='Rear glass';car.add(root);root.add(shell)
 const black=new T.MeshStandardMaterial({color:0x151a20,metalness:.27,roughness:.48})
 const trim=new T.MeshBasicMaterial({color:0x755752})
 const panel=(a:number,b:number,h:number,z:number,mat:T.Material)=>{
  const piece=new T.Mesh(new RoundedBoxGeometry(a,b,h,2,.011),mat)
  piece.position.z=z;shell.add(piece)
 }
 panel(.292,.108,.023,-.01,black)
 panel(.282,.098,.012,.001,trim)
 const stem=new T.Mesh(new T.CylinderGeometry(.009,.007,.128,8),black)
 stem.rotation.x=-.48;stem.position.set(0,.068,-.044);root.add(stem)
 const tell=new T.Mesh(new T.SphereGeometry(.0025,8,6),new T.MeshBasicMaterial({color:0x82e0af}))
 tell.position.set(.109,-.049,.006);shell.add(tell)
 const size=w.high?480:288
 const target=new T.WebGLRenderTarget(size,size/3,{depthBuffer:true,stencilBuffer:false})
 target.texture.name='Salt Road · behind'
 target.texture.repeat.x=-1;target.texture.offset.x=1
 const glass=new T.MeshBasicMaterial({map:target.texture,color:0xffffff,toneMapped:false})
 const face=new T.PlaneGeometry(.276,.092,24,8)
 const pos=face.attributes.position
 for(let i=0;i<pos.count;i++){
  const x=pos.getX(i),y=pos.getY(i)
  // Slightly convex with a pressed rounded seal.
  const dx=Math.max(0,Math.abs(x)-.127),dy=Math.max(0,Math.abs(y)-.035)
  const k=Math.max(0,1-.011/Math.max(.011,Math.hypot(dx,dy)))
  pos.setXYZ(i,x-Math.sign(x)*dx*k,y-Math.sign(y)*dy*k,.009-.001*(x/.138)**2)
 }
 const mirror=new T.Mesh(face,glass)
 shell.add(mirror)
 const rear=new T.PerspectiveCamera(35,3,.12,240)
 const aim=new T.Vector3(),eye=new T.Vector3()
 let next=-1,frameTime=0,pitch=.08,pan=0,focus=0,lastAspect=0,primed=false
 function idle(){
  root.position.set(-.073,1.431,-.455)
  shell.rotation.set(-.12,-.36,0);root.scale.setScalar(.85)
  mirror.visible=false;tell.visible=false
 }
 idle()
 function update(time:number,dt:number,x:number,z:number,braking:boolean,reach=0){
  mirror.visible=true;tell.visible=true
  const camera=w.camera
  const span=.39*Math.tan(camera.fov*Math.PI/360)
  const a=camera.aspect
  // Shift the mounting point along the visor rail in portrait. Projecting
  // from the driver's actual eye keeps the housing out of both HUD and road.
  const half=span*a
  // Keep the lower seal above the approaching figure. In wide views the
  // stalk sits farther toward the passenger, clear of the driver's sightline.
  root.scale.setScalar(Math.min(.8,half*4.1))
  const offset=Math.min(.276,Math.max(0,.78*half-.115))
  const localEye=car.worldToLocal(eye.copy(camera.position))
  root.position.set(localEye.x+offset,1.431,-.455)
  shell.rotation.set(-.216,-Math.atan2(offset,.39)*.84,0,'YXZ')
  tell.material.color.setHex(braking?0xff7345:0x82e0af)
  frameTime=time
  if(a!==lastAspect){lastAspect=a;next=-1}
  // The lens tilts toward the six-metre figure as it comes alongside.
  const behind=T.MathUtils.smoothstep(z,.25,3.2)
  const rise=.028+behind*Math.atan2(2.98+.26*reach,Math.hypot(z+1.6-.81*reach,x))
  const yaw=behind*Math.atan2(x,z+1.6)*.57
  const blend=next<0?1:1-Math.exp(-dt*8)
  pitch+=(rise-pitch)*blend;pan+=(yaw-pan)*blend
  focus+=((w.reduced||w.mild?0:reach)-focus)*blend
  const fov=35-17*focus
  if(Math.abs(rear.fov-fov)>.04){rear.fov=fov;rear.updateProjectionMatrix()}
  rear.position.set(car.position.x,1.88,car.position.z-1.6)
  rear.lookAt(aim.set(Math.sin(pan),Math.tan(pitch),Math.cos(pan)).add(rear.position))
 }
 function warmup(r:T.WebGLRenderer){
  if(primed)return
  // Compile the linear colour pass before control returns to the player.
  const prior=r.getRenderTarget()
  const visible=mirror.visible
  mirror.visible=false
  try{
   r.initRenderTarget(target);r.setRenderTarget(target)
   rear.position.set(0,1.88,92.4);rear.lookAt(0,3.8,100)
   r.compile(w.scene,rear)
   primed=true
  }finally{r.setRenderTarget(prior);mirror.visible=visible}
 }
 function draw(r:T.WebGLRenderer){
  if(!mirror.visible||frameTime<next)return
  next=frameTime+1/(w.high?30:18)-.001
  const previous=r.getRenderTarget()
  // Keep the car's spot in the light set. The elevated camera is clear
  // of the roof. Never sample the target while it is being written.
  mirror.visible=false
  try{
   // The torch owns its shadow updates. The initial pass still needs a
   // valid comparison texture if a checkpoint starts in the driver’s seat.
   r.setRenderTarget(target);r.render(w.scene,rear)
  }finally{
   r.setRenderTarget(previous)
   mirror.visible=true
  }
 }
 return {idle,update,draw,warmup,dispose(){glass.map=null;target.dispose()}}
}
