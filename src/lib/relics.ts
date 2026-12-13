import {signet} from './leon'
import {surface} from './finish'
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {station,label} from './awards'

type Point=[number,number,number]
const pi=Math.PI
function sculpture(id:string,wake:()=>void){
 const group=new T.Group()
 const alloy=(color:number,metalness=.7,roughness=.29)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const silver=alloy(0xccdadb,.9,.27),dark=alloy(0x1b2529,.54,.32),jade=alloy(0x0c674d,.55,.3),ivory=alloy(0xe4ddca,.11,.44)
 const glow=new T.MeshBasicMaterial({color:0x5af6a3,toneMapped:false})
 const move:((time:number)=>void)[]=[]
 function mesh(g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0,p=group){
  const n=new T.Mesh(g,m);n.position.set(x,y,z);p.add(n);return n
 }
 const box=(m:T.Material,x:number,y:number,z:number,w:number,h:number,d:number,r=.014,p=group)=>mesh(new RoundedBoxGeometry(w,h,d,2,r),m,x,y,z,p)
 function ring(m:T.Material,r:number,wire:number,z:number,p=group){
  return mesh(new T.TorusGeometry(r,wire,8,90),m,0,0,z,p)
 }
 function disc(m:T.Material,r:number,h:number,z:number,p=group){
  const n=mesh(new T.CylinderGeometry(r,r,h,96),m,0,0,z,p);n.rotation.x=pi/2;return n
 }
 function tube(m:T.Material,r:number,pts:Point[],p=group){
  return mesh(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(q=>new T.Vector3(...q))),36,r,7),m,0,0,0,p)
 }
 function print(s:string,y:number,z:number,w:number,h:number,light=false,p=group){
  const paper=label(896,180,x=>{
   x.fillStyle=light?'#e4e6d9':'#101d1c';x.fillRect(0,0,896,180)
   x.font='bold 92px monospace';x.textAlign='center';x.fillStyle=light?'#0c1312':'#82ffbb';x.fillText(s,448,122,822)
  })
  return mesh(new T.PlaneGeometry(w,h),paper,0,y,z,p)
 }
 if(id==='thm'||id==='boot'){
  const device=station(id,true,wake)
  device.g.scale.setScalar(.91);group.add(device.g);move.push(device.tick)
 }else if(id==='1'){
  box(silver,0,-.08,0,1.52,1.92,.095,.07)
  box(jade,0,-.08,.04,1.45,1.86,.05,.045)
  box(dark,0,.843,0,.47,.29,.16)
  const clip=ring(silver,.139,.028,0);clip.position.y=1.05
  const badge=label(720,930,x=>{
   x.fillStyle='#061d18';x.fillRect(0,0,720,930);x.fillStyle='#82ffb1'
   x.font='bold 32px monospace';x.fillText('BARI    /    IT    +    01',44,82)
   x.strokeStyle='#7bfbc5';x.lineWidth=2
   for(let i=0;i<38;i++){x.beginPath();x.ellipse(360,343,256,61+i*2,i*.044,0,pi*2);x.stroke()}
   x.font='bold 78px Arial';x.fillStyle='#fcfff6';x.fillText('Flavio Giorgio',46,664,632);x.fillText('Guarini',46,753)
   for(let i=0;i<118;i++)x.fillRect(48+i*5.2,819,1+Math.sin(i*8)*1.1+1,60)
  })
  mesh(new T.PlaneGeometry(1.38,1.78),badge,0,-.08,.071)
  const bar=box(glow,0,0,.075,1.22,.006,.003)
  move.push(t=>bar.position.y=.158+.42*Math.cos(t*1.35))
 }else if(id==='3'){
  for(let i=0;i<12;i++){
   const r=.25+.063*i
   const c=ring(i%3===0?glow:silver,r,.011,.64-.49*r*r)
   move.push(t=>c.position.z=.64-.49*r*r+.025*Math.sin(t*2+i*.43))
  }
  const lens=mesh(new T.SphereGeometry(1,72,48),new T.MeshPhysicalMaterial({color:0x68dcd6,roughness:.16,clearcoat:1,transparent:true,opacity:.32,depthWrite:false}))
  lens.scale.z=.58
  ring(silver,1.012,.045,0)
  disc(jade,.65,.065,-.25);disc(dark,.28,.1,-.16)
  for(let i=0;i<28;i++){
   const a=pi*i/14
   const at=(d:number,z:number,off=0):Point=>[d*Math.cos(a+off),d*Math.sin(a+off),z]
   tube(i%2?jade:ivory,.011,[at(.73,.24),at(.77,.39),at(1.04,.17,.07),at(1.06,-.045,.09),at(.85,-.13,.14)])
  }
 }else if(id==='4'){
  disc(dark,1.085,.087,0)
  for(let i=0;i<33;i++)ring(i%7===0?jade:dark,.414+.02*i,.007,.048)
  disc(ivory,.39,.11,0);ring(glow,.395,.016,.06)
  disc(dark,.045,.133,0)
  print('NOCTURNE',.136,.064,.60,.126,true);print('FGG   31',-.145,.064,.47,.085,true)
  const arm=new T.Group();group.add(arm);arm.position.set(.995,.77,.145)
  tube(silver,.035,[[0,0,0],[-.068,-.62,.083],[-.34,-1.13,0]],arm)
  box(jade,-.345,-1.12,-.024,.129,.19,.12,.02,arm).rotation.z=-.42
  const spindle=disc(silver,.154,.14,.012,arm)
  spindle.rotation.x=pi/2;move.push(t=>arm.rotation.z=-.09+.14*Math.sin(.64*t))
 }else if(id==='5'){
  box(dark,0,-.056,0,2.38,1.42,.77,.126)
  tube(silver,.057,[[-.38,.59,0],[-.365,.917,0],[.365,.917,0],[.38,.59,0]])
  box(dark,0,.957,0,.71,.149,.158,.06)
  for(const d of [-1,1]){
   box(silver,d*.835,-.056,0,.096,1.438,.792)
   for(const e of [-1,1]){
    box(silver,d*1.065,e*.54-.06,0,.266,.33,.79,.06)
    box(jade,d*.63,.526,e*.412,.226,.194,.075)
   }
  }
  print('IT  /  OPS',.133,.39,1.203,.251)
  for(let i=0;i<9;i++){
   const light=box(glow,-.525+i*.135,-.145,.391,.095,.035,.025)
   move.push(t=>light.visible=i<5+4*Math.sin(t*1.95))
  }
 }else if(id==='6'){
  for(let i=0;i<3;i++){
   const stack=new T.Group();stack.rotation.y=.27*Math.sin(i*4);group.add(stack)
   stack.position.y=-.73+i*.285
   for(const side of [-1,1])box(i===1?jade:dark,0,side*.123,0,1.93,.041,1.26,.019,stack)
   box(ivory,0,0,0,1.873,.23,1.182,.01,stack)
   box(i===1?jade:dark,0,0,.594,1.94,.274,.112,.049,stack)
   print(['L–8   /   ENGINEERING','L–20  /   MEDIA','AP   /   LAS PALMAS'][i],0,.652,1.09,.19,i===2,stack)
  }
  const cap=mesh(new T.CylinderGeometry(.56,.49,.43,48),dark,0,.217,0)
  box(dark,0,.45,0,1.49,.08,1.49).rotation.y=.63
  disc(silver,.065,.09,0).position.y=.494
  tube(glow,.018,[[0,.54,0],[.19,.542,.62],[.275,.49,.935],[.275,.164,.946]])
  const tassel=mesh(new T.CylinderGeometry(.039,.071,.241,14),jade,.275,.068,.95)
  move.push(t=>{tassel.rotation.z=.137*Math.cos(t*2);cap.rotation.y=t*.07})
 }else if(id==='7'){
  const earth=new T.Group();group.add(earth)
  mesh(new T.SphereGeometry(.92,56,36),jade,0,0,0,earth)
  for(let i=-5;i<6;i++)ring(silver,Math.sqrt(.926**2-(i*.15)**2),.006,0,earth).position.z=i*.15
  for(let i=0;i<12;i++)ring(silver,.927,.006,0,earth).rotation.y=i*pi/12
  const route=ring(glow,1.078,.014,0,earth);route.rotation.x=1.27
  const point=mesh(new T.SphereGeometry(.063,18,14),glow,0,0,0,earth)
  ring(silver,1.13,.041,0).rotation.z=-.38
  earth.rotation.x=pi*.37
  move.push(t=>{earth.rotation.z=.2*t;point.position.set(1.078*Math.cos(t),.32*Math.sin(t),1.032*Math.sin(t))})
 }else if(id==='8'){
  // Keep the millimetre geometry of the studio object. Only the display
  // scale changes in this viewer, including the scale of the patina.
  const casting=new T.Group()
  signet(casting,false)
  casting.scale.setScalar(83)
  const finishes=new Set<T.MeshStandardMaterial>()
  casting.traverse(o=>{if(o instanceof T.Mesh)finishes.add(o.material)})
  for(const finish of finishes)finish.bumpScale*=casting.scale.x
  group.add(casting)
 }else{
  const mic=new T.Group();group.add(mic);mic.position.y=.23
  mesh(new T.CapsuleGeometry(.411,.61,9,38),silver,0,0,0,mic)
  for(let i=-5;i<6;i++)ring(dark,.407,.028,0,mic).rotateX(pi/2).position.y=i*.065
  box(jade,0,0,.404,.17,.722,.052,.022,mic)
  box(glow,0,0,.437,.046,.428,.016,.006,mic)
  tube(silver,.05,[[-.538,.41,0],[-.532,-.35,0],[0,-.655,0],[.532,-.35,0],[.538,.41,0]])
  for(const side of [-1,1])mesh(new T.CylinderGeometry(.104,.104,.21),dark,.49*side,.226,0).rotation.z=pi/2
  mesh(new T.CylinderGeometry(.05,.074,.38),silver,0,-.842,0)
  mesh(new T.CylinderGeometry(.399,.48,.105,48),dark,0,-1.04,0)
  move.push(t=>mic.rotation.x=-.1+.193*Math.sin(t*1.2))
 }
 surface(group)
 return {group,move}
}
function free(root:T.Object3D){
 const materials=new Set<T.Material>()
 root.traverse(n=>{
  if(n instanceof T.Mesh){
   n.geometry.dispose()
   for(const m of [n.material].flat())materials.add(m)
  }
 })
 for(const m of materials){if('map' in m&&m.map instanceof T.Texture)m.map.dispose();m.dispose()}
}
export function relics(host:HTMLElement,description:string,fallback:()=>void){
 const canvas=document.createElement('canvas'),gl=canvas.getContext('webgl2',{alpha:true,antialias:true})
 if(!gl)throw new Error('WebGL')
 const r=new T.WebGLRenderer({canvas,context:gl,alpha:true,antialias:true})
 r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=1.15;canvas.setAttribute('aria-label',description)
 const s=new T.Scene(),eye=new T.PerspectiveCamera(32,1,.05,30)
 eye.position.set(0,.14,6);eye.lookAt(0,0,0)
 const studio=new RoomEnvironment(),filter=new T.PMREMGenerator(r),env=filter.fromScene(studio,.03)
 studio.dispose();filter.dispose()
 s.environment=env.texture;s.environmentIntensity=.78
 const key=new T.DirectionalLight(0xfffbf0,1.45),rim=new T.DirectionalLight(0x66ffd1,2.95)
 key.position.set(-2,3,3);rim.position.set(1,2,-1)
 s.add(key,rim)
 const light=label(256,256,x=>{
  const g=x.createRadialGradient(128,128,0,128,128,128)
  g.addColorStop(0,'#000000ee');g.addColorStop(1,'#00000000');x.fillStyle=g;x.fillRect(0,0,256,256)
 })
 light.transparent=true;light.depthWrite=false
 const shadow=new T.Mesh(new T.PlaneGeometry(3,.47),light);shadow.position.y=-1.263;s.add(shadow)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let obj:ReturnType<typeof sculpture>|undefined,frame=0,last=0,clock=0,age=0,lost=false,current=''
 let yaw=0,pitch=0,a=0,b=0,velX=0,velY=0,lastTouch=0,grab:number|undefined,x=0,y=0,closed=false
 const draw=(time:number)=>{
  frame=0
  if(!obj||closed||document.hidden)return
  const dt=Math.max(0,Math.min(.06,(time-last)/1000))
  last=time;clock+=dt;age+=dt
  if(grab===undefined&&!reduced){
   const decay=Math.exp(-dt*7)
   yaw+=velX*(1-decay)/7
   pitch=T.MathUtils.clamp(pitch+velY*(1-decay)/7,-1.47,1.47)
   velX*=decay;velY*=decay
  }
  const k=reduced?1:1-Math.exp(-dt*12)
  a+=(yaw-a)*k;b+=(pitch-b)*k
  const enter=reduced?0:Math.exp(-age*7)
  const u=reduced?0:clock
  obj.group.rotation.set(b+.07*Math.sin(u)+enter*.34,a+.145*Math.sin(u*.87)-enter*.68,0,'YXZ')
  obj.group.position.y=.045*Math.sin(u*1.35)-enter*.25
  obj.group.scale.setScalar(1-.17*enter)
  obj.move.forEach(fn=>fn(u))
  shadow.scale.x=.9-.06*Math.sin(u*1.35)
  r.render(s,eye)
  if(!reduced)wake()
 }
 function wake(){if(!frame&&!closed&&!lost&&!document.hidden)frame=requestAnimationFrame(draw)}
 function resize(){
  const w=Math.max(host.clientWidth,1),h=Math.max(host.clientHeight,1)
  r.setPixelRatio(Math.min(2,devicePixelRatio,1440/Math.max(w,h)))
  r.setSize(w,h,false);eye.aspect=w/h
  eye.position.z=Math.max(5.42,5.43/eye.aspect);eye.far=Math.max(30,eye.position.z+5)
  eye.updateProjectionMatrix();wake()
 }
 const obs=new ResizeObserver(resize);obs.observe(host)
 canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cancelAnimationFrame(frame);frame=0;if(!closed)fallback()})
 canvas.onpointerdown=e=>{if(grab!==undefined)return;velX=velY=0;lastTouch=e.timeStamp;grab=e.pointerId;x=e.clientX;y=e.clientY;canvas.setPointerCapture(grab)}
 canvas.onpointermove=e=>{
  if(grab!==e.pointerId)return
  const rate=14/Math.max(8,e.timeStamp-lastTouch)
  lastTouch=e.timeStamp
  velX=T.MathUtils.clamp((e.clientX-x)*rate,-6,6)
  velY=T.MathUtils.clamp((e.clientY-y)*rate,-4,4)
  yaw+=(e.clientX-x)*.014;pitch=T.MathUtils.clamp(pitch+(e.clientY-y)*.014,-1.47,1.47)
  x=e.clientX;y=e.clientY;wake()
 }
 canvas.onpointerup=e=>{if(e.pointerId===grab){if(e.timeStamp-lastTouch>75)velX=velY=0;grab=undefined}}
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(e.pointerId===grab){velX=velY=0;grab=undefined}}
 const visible=()=>{if(!document.hidden){last=performance.now();wake()}}
 document.addEventListener('visibilitychange',visible)
 host.append(canvas);resize()
 return {
  mount(next:HTMLElement){
   if(host===next)return
   obs.disconnect();host=next;host.append(canvas);obs.observe(host);resize()
  },
  set(id:string){
   if(current===id)return
   current=id
   velX=velY=0;grab=undefined
   if(obj){s.remove(obj.group);free(obj.group)}
   obj=sculpture(id,wake)
   s.add(obj.group);age=0;last=performance.now()
   a=yaw=id==='5'||id==='6'?-.29:.12;b=pitch=id==='6'?.235:id==='8'?.189:.052
   wake()
  },
  spin(){yaw+=pi*.5;wake()},
  close(){
   closed=true;cancelAnimationFrame(frame);obs.disconnect()
   document.removeEventListener('visibilitychange',visible)
   free(s);env.dispose();canvas.remove();r.dispose();r.forceContextLoss()
  }
 }
}
