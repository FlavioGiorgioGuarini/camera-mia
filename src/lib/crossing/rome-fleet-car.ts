import * as T from 'three'
import type {World} from './api'
import {arcades,beads} from './rome-diablo'
import {beat,standard,type Score,type CueSheet} from './rome-overdrive'
import {fleet,freeCar,loadModel,respray,specs,type Build,type CarId} from './rome-fleet'
import {fitKit} from './rome-kit'
import {overtake} from './rome-overtake'

const {sin,cos,PI}=Math
const {lerp:mix,clamp,smoothstep:ease,damp}=T.MathUtils
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const labels=['FL','FR','RL','RR']
const sports:CarId[]=['dodge','ferrari','diablo']
const visualCap=(id:CarId)=>Number.isFinite(specs[id].cap)?specs[id].cap:specs[id].base*3

// A small auxiliary display mounted above the steering hub. The source
// instrument cluster and its materials stay untouched behind it.
function display(car:T.Group,eye:T.Vector3,hub:T.Vector3,id:CarId,c:CueSheet){
 const surface=document.createElement('canvas')
 surface.width=512;surface.height=152
 const g=surface.getContext('2d')
 if(!g)return ()=>{}
 const tex=new T.CanvasTexture(surface)
 tex.colorSpace=T.SRGBColorSpace;tex.generateMipmaps=false;tex.minFilter=T.LinearFilter
 const d=clamp(eye.z-hub.z-.107,.174,.385)
 const panel=new T.Mesh(new T.PlaneGeometry(d*.55,d*.55*152/512),
  new T.MeshBasicMaterial({map:tex,toneMapped:false,transparent:true,depthWrite:false}))
 panel.name='Telemetry';panel.position.copy(eye).add(vec(0,-d*.435,-d))
 panel.lookAt(eye);panel.renderOrder=5;car.add(panel)
 let frame=-1
 const {base}=specs[id],cap=visualCap(id)
 return (visible:boolean,t:number,kph:number,gear:number,rpm:number,reduced:boolean)=>{
  panel.visible=visible&&t>=c.dashboard
  if(!panel.visible)return
  const next=Math.floor(t*30)
  if(frame===next)return
  frame=next
  const test=sin(PI*ease(t,c.needles,c.ignition)),bad=kph>base
  const ink=bad?'#ff3e1e':'#c6faff'
  const value=bad?base:Math.round(Math.max(kph,base*test))
  g.clearRect(0,0,512,152);g.fillStyle='#070e14';g.strokeStyle=bad?'#cf351a':'#597580'
  g.beginPath();g.roundRect(3,3,506,146,19);g.fill();g.lineWidth=5;g.stroke()
  const lit=Math.round(32*Math.max(test,clamp(rpm/9000,0,1)))
  for(let n=0;n<32;n++){
   g.fillStyle=n>=lit?'#21313a':n>25?'#ff421c':n>19?'#f4af42':'#47e6c6'
   g.fillRect(19+15*n,15,12,12)
  }
  g.fillStyle=ink;g.textAlign='right';g.font='bold 92px monospace'
  g.fillText(String(value).padStart(3,'0'),219,120)
  g.font='bold 24px monospace';g.fillText('km/h',290,117)
  g.fillStyle=bad?'#ffb285':'#82c4cf';g.fillText(bad?'ERR':'RPM',477,64)
  g.font='bold 34px monospace';g.fillText(bad?'---':String(Math.round(rpm)),477,117)
  g.font='bold 42px monospace';g.fillText(gear?String(gear):'N',285,76)
  if(bad){
   const stress=clamp((kph-base)/Math.max(1,cap-base),0,1)
   g.strokeStyle='#ffdfc8';g.lineWidth=2
   for(let i=0;i<11;i++){
    const a=2*PI*i/11
    g.beginPath();g.moveTo(185,65)
    for(let j=1;j<=4;j++){
     const r=j*(17+8*sin(i*25)+12*stress),b=a+.18*sin(j*6.9+i)
     g.lineTo(185+r*cos(b),65+r*sin(b))
    }
    g.stroke()
   }
   if(!reduced){const y=33+Math.floor(t*32)%15*6;g.drawImage(surface,10,y,460,8,19,y,460,8)}
  }
  tex.needsUpdate=true
 }
}

function shots(w:World,car:T.Group,eye:T.Vector3,hub:T.Vector3,rear:T.Vector3,cap:number,track:Score){
 const c=track.cues
 const cam=w.camera,p=vec(),q=vec(),side=Math.sign(eye.x)||-1
 const half=Math.abs(rear.x),length=new T.Box3().setFromObject(car).getSize(vec()).z*.5
 let prior=cam.zoom,applied=-1
 function restore(){
  if(cam.zoom===applied){cam.zoom=prior;cam.updateProjectionMatrix()}
  applied=-1
 }
 function move(t:number,kph:number,turn:number,chase:boolean,pass:number){
  if(chase&&t>=c.gameplay&&pass<0){restore();return}
  if(applied!==cam.zoom)prior=cam.zoom
  const quiet=w.reduced?0:w.mild?.42:1
  const phase=(a:number,b:number)=>mix(.5,ease(t,a,b),quiet)
  const speed=clamp(kph/cap,0,1),height=eye.y*.68,portrait=clamp(1-cam.aspect,0,.62)
  let fov=cam.fov
  if(pass>=0){
   // Track down the gap between the two lanes. The driver's arm remains
   // in view when the taller car crosses the camera's line of sight.
   const back=fleet.includes('diablo')?5.67:4.08
   const cross=ease(pass,.15,1.08)*(1-ease(pass,back,back+1.25))
   const sway=quiet*sin((pass-1.5)*PI/1.8)
   p.set(-2.24-.13*sway,2.18+.13*quiet*cos(pass*2),1.94+.74*portrait+.29*sway)
   q.set(-1.06,1.02,-.37)
   p.lerp(vec(-.4,1.85,4.6),1-cross);q.x*=cross
   fov=65+5*portrait
  }else if(t<c.macro){
   const u=phase(c.silhouette,c.macro)
   p.set(-1.8+.65*u,.38+.24*u,-2.14*length+.51*u-portrait)
   q.set(0,height*.85,-.24);fov=37-3*u
  }else if(t<c.paint){
   const u=phase(c.macro,c.paint)
   p.set(-.42+.41*u,height+.19-.13*u,-length-.45+.14*u)
   q.set(0,height*.77,-length+.17);fov=31
  }else if(t<c.orbit){
   const u=phase(c.paint,c.orbit)
   p.set(-half-.73,height+.07,.99-u);q.set(-half,height,.6-.97*u);fov=42
  }else if(t<c.rims){
   const u=phase(c.orbit,c.rims),a=(u-.5)*1.24,d=length+2.42+portrait
   p.set(d*sin(a),.58+1.04*u,-d*cos(a));q.set(0,height*.84,-.13);fov=38
  }else if(t<c.tailLights){
   const u=phase(c.rims,c.tailLights)
   p.set(half+1.07-.15*u,.26+.21*u,rear.z-.56+.76*u);q.copy(rear);fov=48
  }else if(t<c.popUp){
   const u=phase(c.tailLights,c.popUp)
   p.set(1.42-1.87*u,.35+.37*u,length+1.29+.69*u)
   q.set(.56-.65*u,height,length-.21);fov=41
  }else if(t<c.doorOpen){
   const u=phase(c.popUp,c.doorOpen)
   p.set(-.95+.64*u,height+.36-.31*u,-length-.72-1.23*u-portrait*.57)
   q.set(-.555+.466*u,height*.82,-length+.31);fov=36+7*u
  }else if(t<c.enter){
   const u=phase(c.doorOpen,c.enter)
   p.set(side*(2.87-.34*u),1.034+.62*u,2.86-1.12*u+portrait)
   q.set(side*.29,.83,-.18);fov=47
  }else if(t<c.doorClose){
   // Cut through the side window on cars with welded door panels.
   const u=w.reduced?1:ease(t,c.enter,c.doorClose)
   p.set(side*1.86,eye.y+.16,.5).lerp(eye,u)
   q.copy(hub);q.x+=side*.24;fov=63
  }else if(t<c.ignition){
   const u=ease(t,c.doorClose,c.dashboard),focus=ease(t,c.dashboard,c.needles)
   p.copy(eye);p.x-=side*.09*(1-u)
   q.copy(hub);q.y+=(eye.y-hub.y)*.25
   fov=62-19*focus
  }else{
   const advance=ease(t,c.ignition,c.gameplay),burst=Math.max(0,t-c.gameplay)
   const kick=quiet*Math.exp(-burst*6)*ease(t,c.acceleration,c.gameplay)
   p.copy(eye);p.x+=.018*turn*quiet;p.y+=.002*sin(t*34)*quiet*speed;p.z+=.035*kick
   q.copy(hub);q.y+=(eye.y-hub.y)*.25
   q.lerp(vec(eye.x*.54+turn*.43,eye.y-.69+.16*kick,-6.76),advance)
   fov=mix(43,cam.fov+5*speed*quiet+3*kick,advance)
  }
  if(t<c.ignition||pass>=0){
   const tan=Math.tan(fov*PI/360)*Math.max(1,1.32/Math.max(.49,cam.aspect))
   fov=Math.min(103,Math.atan(tan)*360/PI)-beat(t,track)*quiet*.43
  }
  cam.position.copy(p).applyQuaternion(car.quaternion).add(car.position)
  cam.lookAt(q.applyQuaternion(car.quaternion).add(car.position))
  applied=Math.tan(cam.fov*PI/360)/Math.tan(fov*PI/360)
  if(cam.zoom!==applied){cam.zoom=applied;cam.updateProjectionMatrix()}
 }
 return {move,restore}
}

function wheels(car:T.Group,id:CarId){
 const corners=labels.map((tag,i)=>{
  const wheel=car.getObjectByName('Wheel'+tag)
  if(!wheel)throw Error('Missing '+id+' wheel '+tag)
  const rest=wheel.position.clone(),caliper=car.getObjectByName('Brake'+tag)
  const radius=id==='ferrari'&&i>=2?.362:rest.y
  return {wheel,rest,caliper,radius,front:i<2}
 })
 return (distance:number,yaw:number,pitch:number,bank:number,bob:number)=>{
  for(const {wheel,rest,caliper,radius,front} of corners){
   const steer=front?yaw:0
   wheel.position.y=rest.y+rest.z*pitch-rest.x*bank-bob
   wheel.rotation.set(-distance/radius,steer,0,'YXZ')
   if(caliper){caliper.position.y=wheel.position.y;caliper.rotation.y=steer}
  }
 }
}

function lights(car:T.Group,id:CarId,env:T.Texture,high:boolean,c:CueSheet){
 const paint:T.MeshStandardMaterial[]=[],windows:T.MeshStandardMaterial[]=[]
 const head:T.MeshStandardMaterial[]=[],tail:T.MeshStandardMaterial[]=[]
 const polished:T.MeshStandardMaterial[]=[],seen=new Set<T.MeshStandardMaterial>()
 const lens=new T.Vector2()
 car.traverse(o=>{
  if(!(o instanceof T.Mesh)||!(o.material instanceof T.MeshStandardMaterial))return
  // The Daytona uses one atlas on both ends. Isolate each lens before
  // changing its emission, or braking would illuminate the front as well.
  const sp3=id==='ferrari'&&/^Object_(34|37|157|172)$/.test(o.name)
  const m:T.MeshStandardMaterial=sp3?(o.material=o.material.clone()):o.material
  if(seen.has(m))return
  seen.add(m)
  // The compacts bake both lamp clusters into one material. Use the
  // original lens coordinates to light each end without splitting the mesh.
  if((id==='twingo'&&m.name.endsWith('Lens'))||(id==='panda'&&m.name==='clearglass')){
   m.onBeforeCompile=shader=>{
    shader.uniforms.lampPower={value:lens}
    shader.vertexShader='varying float lampZ;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\n lampZ=position.z;')
    shader.fragmentShader='varying float lampZ; uniform vec2 lampPower;\n'+shader.fragmentShader.replace(
     '#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     totalEmissiveRadiance+=vec3(.85,.94,1.)*lampPower.x*step(1.38,-lampZ);
     totalEmissiveRadiance+=vec3(1.,.026,.007)*lampPower.y*step(1.31,lampZ);`)
   }
  }
  if(sp3){m.emissiveMap=m.map;(/_(34|37)$/.test(o.name)?head:tail).push(m)}
  else if(/^(headlights?|auxlight)$/i.test(m.name))head.push(m)
  else if(/^(stop|tailight|redglass|rearreflector)$/i.test(m.name))tail.push(m)
  const body=/^(body|carpaint|.*paint)$/i.test(m.name)
  if(body){paint.push(m);if(high)beads(m)}
  const glass=m.transparent&&/^(window|windshield|sideglass|glass_int|int_glass|clearglass|greenglass|.*glazing)$/i.test(m.name)
  if(glass){m.depthWrite=false;m.forceSinglePass=true;windows.push(m)}
  if(body||glass||m.metalness>.38){m.envMap=env;m.envMapIntensity=1.04;polished.push(m)}
 })
 const opacity=windows.map(m=>m.opacity)
 for(const m of head)if(id!=='dodge'||m.emissive.getHex()===0)m.emissive.set(0xdff4ff)
 for(const m of tail)m.emissive.set(0xff1606)
 return (t:number,pulse:number,inside:boolean,brake:boolean,rotation:number)=>{
  const low=ease(t,c.popUp,c.popUp+.51),red=ease(t,c.tailLights,c.tailLights+.25)
  lens.set(low*(3+.3*pulse),red*(brake?5.2:1.55))
  for(const m of polished)m.envMapRotation.y=rotation
  for(const m of paint)m.envMapIntensity=.14+ease(t,c.silhouette,c.macro)*(.84+.17*pulse)
  windows.forEach((m,i)=>{m.opacity=inside?Math.min(.055,opacity[i]):opacity[i]})
  for(const m of head)m.emissiveIntensity=low*(5+1.25*pulse)
  for(const m of tail)m.emissiveIntensity=red*(brake?10:2.1+.5*pulse)
 }
}

function rig(w:World,roads:T.Group,car:T.Group,build:Build,others:Map<CarId,T.Group>,track:Score){
 const c=track.cues
 const {id}=build,env=arcades(w.high),spec=specs[id],cap=visualCap(id)
 const find=(name:string)=>car.getObjectByName(name)
 const eye=find('DriverEye')?.position.clone()??(id==='panda'?vec(-.325,1.234,-.025):vec(-.347,1.165,-.025))
 const steering=find('SteeringWheel')??find('Steering'),lever=find('GearLever'),neutral=lever?.rotation.clone()
 const hub=steering?.position.clone()??eye.clone().add(vec(0,-.305,-.365))
 const doors=[find('DoorL')??find('door_hinge_L_1087'),find('DoorR')??find('door_hinge_R_1145')]
 const roll=wheels(car,id),illuminate=lights(car,id,env,w.high,c)
 const camera=shots(w,car,eye,hub,find('WheelRR')!.position,cap,track)
 const meter=display(car,eye,hub,id,c)
 const gesture=id==='twingo'?overtake(car):null
 const rivals=Array.from(others,([key,root],i)=>{
  const shine=lights(root,key,env,false,c),spin=wheels(root,key)
  root.visible=false;roads.add(root)
  return {root,spin,shine,at:1.5+1.8*i}
 })
 car.name=spec.name;car.visible=false;roads.add(car)
 let turn=0,pitch=0,bank=0,distance=0,lastGear=0,shift=-1
 function tick(t:number,kph:number,heading:number,steer:number,brake:boolean,gear:number,rpm:number,chase:boolean,dt:number){
  const elapsed=t-c.gameplay,pass=gesture&&elapsed>=0&&elapsed<7?elapsed:-1
  const inside=pass<0&&t>=c.doorClose&&(elapsed<0||!chase)
  const quiet=w.reduced?0:w.mild?.42:1,pulse=beat(t,track)*quiet
  const on=ease(t,c.ignition,c.acceleration),moving=ease(t,c.acceleration,c.gameplay)
  const ratio=clamp(kph/cap,0,1)
  turn=damp(turn,clamp(steer,-1,1),12,dt)
  pitch=damp(pitch,quiet*(brake?-.017:.012*moving*(1-ratio)),7,dt)
  bank=damp(bank,quiet*turn*(.027+.009*ratio)*moving,7,dt)
  const bob=quiet*(sin(t*36)*.0019*on+sin(t*21)*.0042*ratio)
  car.visible=true;car.position.copy(w.pos);car.position.y+=bob
  car.rotation.set(pitch,heading,bank,'YXZ')
  distance+=kph/3.6*dt
  roll(distance,-turn*mix(.34,.055,ratio),pitch,bank,bob)
  if(steering)steering.rotation.z=-turn*.78
  if(lastGear!==gear){shift=t;lastGear=gear}
  if(lever&&neutral){
   const grab=sin(PI*clamp((t-shift)/.26,0,1))
   lever.rotation.x=neutral.x+grab*(gear%2?.18:-.18)
   lever.rotation.z=neutral.z+grab*(gear%2?.08:-.08)
  }
  const lift=ease(t,c.doorOpen,c.enter-.24)*(1-ease(t,c.doorClose,c.dashboard))
  doors.forEach((hinge,i)=>{
   if(!hinge)return
   if(id==='ferrari')hinge.rotation.x=1.16*lift
   else hinge.rotation.set(-1.15*lift,(i?1:-1)*.16*lift,(i?-1:1)*.05*lift,'YXZ')
  })
  const yaw=quiet*(.94*sin(t*.78)*(1-moving)+distance*.04)+pulse*.017
  illuminate(t,pulse,inside,brake,yaw)
  meter(inside,t,kph,gear,rpm,w.reduced)
  gesture?.tick(elapsed,w.reduced)
  for(const {root,spin,shine,at} of rivals){
   const z=(pass-at)*8.1
   root.visible=pass>=0&&z<6&&z>-23
   if(!root.visible)continue
   root.rotation.y=heading
   root.position.set(-2.51,0,z).applyQuaternion(root.quaternion).add(w.pos)
   spin(distance-z,0,0,0,0);shine(t,pulse,false,false,yaw)
  }
  camera.move(t,kph,turn,chase,pass)
 }
 function hide(){car.visible=false;for(const {root} of rivals)root.visible=false;camera.restore()}
 // Park the same instance, including its garage paint. No shot, engine,
 // driver animation or audio clock may take over the pedestrian camera.
 function park(){
  hide()
  car.position.set(103.2,.018,-.63)
  car.rotation.set(0,PI/2+.51,0,'YXZ')
  for(const hinge of doors)hinge?.rotation.set(0,0,0)
  if(steering)steering.rotation.z=0
  if(lever&&neutral)lever.rotation.copy(neutral)
  roll(distance,0,0,0,0)
  illuminate(c.gameplay+8,0,false,false,.35)
  meter(false,0,0,0,0,true)
  gesture?.tick(9,true)
  car.visible=true
 }
 return {tick,hide,park,dispose(){hide();env.dispose()}}
}

export function fleetCar(w:World,roads:T.Group,build:Build,carry=new Map<CarId,T.Group>(),track:Score=standard,parking=false){
 let state:ReturnType<typeof rig>|undefined,disposed=false,failed=false
 const loaded=new Set<T.Group>(carry.values()),controller=new AbortController()
 const transfer={id:build.id,bytes:0,total:0,last:performance.now()}
 function release(){
  controller.abort();state?.dispose();state=undefined
  for(const group of loaded)freeCar(group)
  loaded.clear();carry.clear()
 }
 async function load(id:CarId){
  if(disposed||failed)return
  transfer.id=id;transfer.bytes=transfer.total=0;transfer.last=performance.now()
  const model=carry.get(id)??await loadModel(id,controller.signal,(bytes,total)=>{
   transfer.bytes=bytes;transfer.total=total;transfer.last=performance.now()
  })
  if(disposed||failed){freeCar(model);return}
  loaded.add(model);return model
 }
 async function prepare(){
  const car=await load(build.id)
  if(!car||disposed)return
  respray(car,build);fitKit(car,build)
  const others=new Map<CarId,T.Group>()
  if(build.id==='twingo'&&!parking){
   const ids=sports.filter(id=>fleet.includes(id))
   for(const id of ids){
    const rival=await load(id)
    if(!rival||disposed)return
    others.set(id,rival)
   }
  }
  state=rig(w,roads,car,build,others,track)
  if(parking)state.park()
 }
 void prepare().catch(e=>{if(!disposed){failed=true;release();console.warn('Rome fleet',build.id,e)}})
 return {
  transfer,ready:()=>!!state,failed:()=>failed,
  park(){parking=true;state?.park()},
  tick:(...args:Parameters<ReturnType<typeof rig>['tick']>)=>state?.tick(...args),
  drawMirrors:(_r:T.WebGLRenderer,_t:number,_dt:number)=>false,hide:()=>state?.hide(),
  dispose(){disposed=true;release()}
 }
}
