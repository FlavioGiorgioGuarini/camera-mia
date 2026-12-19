import {sceneFetch} from './scene-fetch'
import type {ClubFrame} from './club-track'
import * as T from 'three'
import {inkMaterial} from './club-print'
import {witness} from './club-witness'
import type {World} from './api'
import {GLTFLoader,type GLTF} from 'three/addons/loaders/GLTFLoader.js'
import {base} from '../base.ts'
import {choreography,paintShader,poseBank} from './club-pose.ts'
import {entryRig} from './club-preview.ts'
import {danceFloor as floor} from './club-rig.ts'
const {cos,sin,PI}=Math
const TAU=2*PI
const smooth=T.MathUtils.smoothstep
const guests=[{x:-7.68,z:-6.03},{x:-7.68,z:-11.85}]
const colors=[0xf03563,0x33e2ea,0xff8420,0x768dff,0xd559ed,0xe6e5db,0x74e99c,0xffcf46,0x2d99ff]

// A stable scatter keeps the central gantry, the soloist's lift and the
// speaker stacks clear. Scale tiers use the same seed. No frame-time RNG.
function cast(high:boolean){
 let seed=91337
 const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const occupied:{x:number,z:number}[]=[]
 const gap=high?1.57:1.9
 const allowed=(x:number,z:number)=>(x+2.36)**2+(z+15.86)**2>=3.86&&guests.every(g=>(x-g.x)**2+(z-g.z)**2>2.65)&&(z>=-18.3||x<=-4.69)
 const dancers=Array.from({length:high?76:44},(_,index)=>{
  let x=0,z=0,best=-1
  for(let n=0;n<47;n++){
   const u=-3.13-8.96*rng(),v=3.63-25.24*rng()
   if(!allowed(u,v))continue
   let near=Infinity
   for(const p of occupied)near=Math.min(near,(p.x-u)**2+(p.z-v)**2)
   if(near>best){x=u;z=v;best=near}
   if(best>=gap*gap)break
  }
  occupied.push({x,z})
  // Most follow the decks. Small pockets dance side-on or turn to a friend.
  const partner=occupied.length>1&&rng()<.22
  let pointX=-13.21,pointZ=-9
  if(partner){
   let near=Infinity
   for(const p of occupied){
    const d=(p.x-x)**2+(p.z-z)**2
    if(d>0&&d<near){near=d;pointX=p.x;pointZ=p.z}
   }
  }
  const rest=Math.atan2(pointX-x,pointZ-z)+.76*(rng()-.5)
  const target=Math.atan2(-1.25-x,-15.53-z)
  const arc=Math.atan2(sin(target-rest),cos(target-rest))
  return {index,x,z,height:.93+.135*rng(),color:colors[Math.floor(colors.length*rng())],
   rest,arc,delay:.017*Math.abs(x+6.6)+.008*Math.abs(z+10)+.041*rng(),
   phase:TAU*rng(),energy:.65+.35*rng()}
 })
 // Resolve the late arrivals against neighbours once, without a dynamic
 // collision solver. Retain the exclusion zones at the walls and the lift.
 for(let pass=0;pass<9;pass++)for(let i=1;i<dancers.length;i++){
  const a=dancers[i]
  for(let j=0;j<i;j++){
   const b=dancers[j],dx=b.x-a.x,dz=b.z-a.z,d2=dx*dx+dz*dz
   if(d2>=gap*gap||d2<.0001)continue
   const scale=(gap/Math.sqrt(d2)-1)*.52
   const x1=T.MathUtils.clamp(a.x-dx*scale,-12.09,-3.13),z1=T.MathUtils.clamp(a.z-dz*scale,-21.61,3.63)
   const x2=T.MathUtils.clamp(b.x+dx*scale,-12.09,-3.13),z2=T.MathUtils.clamp(b.z+dz*scale,-21.61,3.63)
   if(allowed(x1,z1)){a.x=x1;a.z=z1}
   if(allowed(x2,z2)){b.x=x2;b.z=z2}
  }
 }
 return dancers
}

type Dancer=ReturnType<typeof cast>[number]
type Motion=(m:ClubFrame,turn:number,drive:number)=>void

function instances(parent:T.Group,gltf:GLTF,kind:'biped'|'ob',dancers:Dancer[],high:boolean,contacts:T.InstancedBufferAttribute){
 const {scene,animations}=gltf
 const bank=poseBank(scene,animations[0],kind,high?4:2)
 // Streamed groups compact the preview in arbitrary order. A dancer keeps
 // the original choreography row across both compaction and LOD handover.
 const rows=new T.InstancedBufferAttribute(new Uint8Array(dancers.length),1)
 function assign(){
  dancers.forEach((v,i)=>{
   rows.setX(i,v.index%bank.dip.length)
   if(!bank.feet)contacts.setXYZW(v.index,2,2,2,2)
  })
  rows.needsUpdate=true
  if(!bank.feet)contacts.needsUpdate=true
 }
 assign()
 const parts:T.InstancedMesh[]=[]
 scene.traverse(o=>{
  if(!(o instanceof T.SkinnedMesh))return
  const mat=o.material as T.MeshStandardMaterial
  paintShader(mat,bank.map,kind)
  o.geometry.setAttribute('clubRow',rows)
  const part=new T.InstancedMesh(o.geometry,mat,dancers.length)
  part.name=kind+' · '+mat.name
  part.frustumCulled=false
  part.instanceMatrix.setUsage(T.DynamicDrawUsage)
  dancers.forEach((v,i)=>part.setColorAt(i,new T.Color(v.color)))
  parts.push(part);parent.add(part)
 })
 const dummy=new T.Object3D()
 let last:ClubFrame|undefined,lastTurn=0,lastDrive=0
 const update:Motion=(m,turn,drive)=>{
  if(!dancers.length||last===m&&lastTurn===turn&&lastDrive===drive)return
  last=m;lastTurn=turn;lastDrive=drive
  bank.update(m,drive)
  for(let i=0;i<dancers.length;i++){
   const d=dancers[i],lock=smooth(turn,d.delay,.69+d.delay)
   const step=sin(m.beat*PI+d.phase)*drive*d.energy
   const row=rows.getX(i),yaw=d.rest+lock*d.arc
   dummy.position.set(d.x,floor-(kind==='ob'?.017:0)-bank.dip[row]*d.height,d.z)
   dummy.rotation.set(0,yaw+(bank.feet ? .085 : .19)*step,0)
   dummy.scale.setScalar(d.height)
   dummy.updateMatrix()
   if(bank.feet){
    const right=bank.feet.right[row],left=bank.feet.left[row],e=dummy.matrix.elements
    // Pivot on the right tread in the neutral clip, rather than the
    // airborne pelvis. The scripted turn still rotates the entire stance.
    const c=cos(yaw)*d.height,s=sin(yaw)*d.height
    const x=-.252815*c-.029303*s,z=.252815*s-.029303*c
    e[12]+=x-right.x*e[0]-right.z*e[8]
    e[14]+=z-right.x*e[2]-right.z*e[10]
    contacts.setXYZW(d.index,x,z,e[12]-d.x+left.x*e[0]+left.z*e[8],e[14]-d.z+left.x*e[2]+left.z*e[10])
   }
   for(const part of parts)part.setMatrixAt(i,dummy.matrix)
  }
  for(const part of parts)part.instanceMatrix.needsUpdate=true
  if(bank.feet)contacts.needsUpdate=true
 }
 if(!parts.length)throw Error('Missing club mesh')
 function replace(spots:Dancer[]){
  // Keep the other instances on screen until their own exact GLB is ready.
  const taken=new Set(spots)
  dancers=dancers.filter(d=>!taken.has(d))
  assign()
  last=undefined
  for(const p of parts){
   p.count=dancers.length
   dancers.forEach((v,i)=>p.setColorAt(i,new T.Color(v.color)))
   if(p.instanceColor)p.instanceColor.needsUpdate=true
   p.visible=p.count>0
  }
 }
 return {update,replace,dispose:bank.dispose}
}

function guest(parent:T.Group,model:GLTF,name:string){
 const skull=name==='glitched-skull',slayer=name==='doom-eternal-slayer'
 const pivot=new T.Group()
 pivot.name=name;parent.add(pivot);pivot.add(model.scene)
 const pos=guests[slayer?1:0]
 const mixer=new T.AnimationMixer(model.scene)
 const pose=slayer?choreography(model.scene,'slayer'):null
 const clip=model.animations[skull?2:0]
 if(!slayer)mixer.clipAction(clip).play()
 model.scene.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  o.frustumCulled=false
  if(skull){
   // The three meshes are the red, green and blue separations of the
   // same skull. Alpha blending in arbitrary draw order hides two plates.
   o.material.depthWrite=false;o.material.blending=T.AdditiveBlending
   o.material.side=T.FrontSide
  }
 })
 const update:Motion=(m,turn,drive)=>{
  const time=m.beat,half=time*PI
  if(!slayer)mixer.setTime((time%(skull?8:16))/(skull?8:16)*clip.duration)
  if(skull){
   const glide=drive*(.25*sin(half*.5)+.28*m.hit)
   pivot.position.set(-9.45+.32*sin(half*.25)*drive,.08+glide,-12.63+.42*cos(half*.25)*drive)
   pivot.rotation.set((.25*m.hit-.05)*drive,1.22+sin(half*.25)*drive*.53,.27*drive*sin(half))
   pivot.scale.setScalar(1.7)
   return
  }
  pose?.reset()
  const dip=pose?.apply(m,2,drive)??0
  pivot.position.set(pos.x,floor-dip,pos.z)
  const face=Math.atan2(-1.25-pos.x,-15.53-pos.z)
  const rest=slayer?1.01:1.76
  pivot.rotation.y=rest+(face-rest)*turn+.24*sin(half*.5)*drive
 }
 return {update,dispose(){mixer.stopAllAction();mixer.uncacheRoot(model.scene)}}
}

function footprints(parent:T.Group,points:{x:number,z:number}[]){
 const plane=new T.PlaneGeometry(1.42,1.12)
 const contacts=new T.InstancedBufferAttribute(new Float32Array(points.length*4).fill(2),4).setUsage(T.DynamicDrawUsage)
 plane.setAttribute('treads',contacts)
 const shadow=new T.InstancedMesh(plane,new T.ShaderMaterial({
  transparent:true,depthWrite:false,
  vertexShader:`attribute vec4 treads;
   varying vec2 v; varying vec4 soles;
   void main(){
    v=uv-.5;
    soles=vec4(position.x,-position.y,position.x,-position.y)-treads;
    gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);
   }`,
  fragmentShader:`varying vec2 v; varying vec4 soles;
   void main(){
    float d=min(dot(soles.xy,soles.xy),dot(soles.zw,soles.zw));
    float contact=1.-smoothstep(.002,.047,d);
    float shade=.74*(1.-smoothstep(.07,.5,length(v)));
    gl_FragColor=vec4(.008,.002,.013,mix(shade,.95,contact));
   }`
 }),points.length)
 const matrix=new T.Matrix4().makeRotationX(-PI/2)
 points.forEach(({x,z},i)=>shadow.setMatrixAt(i,matrix.setPosition(x,floor+.003,z)))
 // Shade the additive light pools too, independent of camera depth sorting.
 shadow.renderOrder=1
 parent.add(shadow)
 return contacts
}

// Late decodes cannot join a closed scene. Attached meshes and their maps
// are owned by run.release. Unattached late arrivals must be freed here.
function discard(root:T.Group){
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  o.geometry.dispose()
  for(const value of Object.values(o.material))if(value instanceof T.Texture)value.dispose()
  o.material.dispose()
  if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
 })
}
export function dance(parent:T.Group,high:boolean,w:World){
 const mat=inkMaterial(),singer=witness(parent,mat,high)
 const loader=new GLTFLoader(),cancel=new AbortController()
 const parts:{update:Motion,dispose:()=>void}[]=[]
 const front=new T.PointLight(0xffe6d3,24,10)
 front.position.set(-4.4,.74,-8.7)
 parent.add(front)
 const dancers=cast(high)
 const robots=dancers.filter((_,i)=>i%3!==0)
 const heavy=dancers.filter((_,i)=>i%3===0).sort((a,b)=>b.x-a.x)
 let stopped:ClubFrame|undefined
 let music:ClubFrame={beat:0,low:0,air:0,hit:0,drive:0},turn=0
 const still={...music}
 const drive=()=>w.reduced?0:music.drive*(1-turn)
 let preview:ReturnType<typeof instances>|undefined
 let contacts:T.InstancedBufferAttribute
 async function load(name:string,spots?:Dancer[]){
  const signal=cancel.signal
  const controller=new AbortController(),close=()=>controller.abort()
  // Count idle time, not the duration of a healthy transfer on a slow link.
  let timeout=window.setTimeout(close,18000)
  signal.addEventListener('abort',close,{once:true})
  try{
   const url=base+'crossing/club/'+name+'.glb'
   const r=await sceneFetch(url,{signal:controller.signal})
   if(!r.ok)throw Error(name+' '+r.status)
   const reader=r.body?.getReader(),chunks:Uint8Array<ArrayBuffer>[]=[]
   if(reader)for(;;){
    const {value,done}=await reader.read()
    if(done)break
    clearTimeout(timeout);timeout=window.setTimeout(close,18000)
    chunks.push(value as Uint8Array<ArrayBuffer>)
   }
   const bytes=reader?await new Blob(chunks).arrayBuffer():await r.arrayBuffer()
   chunks.length=0
   clearTimeout(timeout)
   if(signal.aborted)return
   const model=await loader.parseAsync(bytes,'')
   if(signal.aborted){discard(model.scene);return}
   const part=spots?instances(parent,model,name==='biped'?'biped':'ob',spots,high,contacts):guest(parent,model,name)
   parts.push(part);part.update(music,turn,drive())
   if(spots){preview?.replace(spots);preview?.update(music,turn,drive())}
   else if(name!=='glitched-skull')footprints(parent,[guests[name==='mf-doom'?0:1]])
   return true
  }catch(e){if(!signal.aborted)console.warn('CINE XVII',name,e);return false}
  finally{clearTimeout(timeout);signal.removeEventListener('abort',close)}
 }
 async function start(){
  // The actual Biped skeleton, reduced geometry and source animation ship
  // with the chapter. No network request can leave the dance floor empty.
  const bytes=Uint8Array.from(atob(entryRig),c=>c.charCodeAt(0))
  const rig=await loader.parseAsync(bytes.buffer,'')
  if(cancel.signal.aborted){discard(rig.scene);return []}
  contacts=footprints(parent,dancers)
  preview=instances(parent,rig,'biped',dancers,high,contacts)
  preview.update(music,turn,drive())
  const jobs:[string,Dancer[]?][]=[['ob-lod',high?heavy.slice(3):heavy],['biped',robots],
    ['mf-doom'],['glitched-skull'],['doom-eternal-slayer']]
  if(high)jobs.push(['ob',heavy.slice(0,3)])
  const retried=new Set<string>()
  async function stream(){
   while(jobs.length&&!cancel.signal.aborted){
    const row=jobs.shift()!
    if(!await load(...row)&&!retried.has(row[0])){
     retried.add(row[0]);jobs.push(row)
    }
   }
  }
  void stream();void stream()
  return []
 }
 function move(seconds:number,amount:number,shot:number,frame:ClubFrame){
  turn=amount
  front.intensity=(1-turn)*(24+(w.reduced||w.mild?0:6*frame.hit))
  mat.uniforms.silence.value=turn
  mat.uniforms.beat.value=w.reduced?0:frame.hit*(1-turn)*(w.mild?.25:1)
  singer(w.reduced?0:seconds,shot,w.reduced,w.camera.position)
  if(turn===1)stopped??=frame
  else stopped=undefined
  music=w.reduced?still:stopped??frame
  preview?.update(music,turn,drive())
  for(const part of parts)part.update(music,turn,drive())
 }
 function dispose(){cancel.abort();preview?.dispose();for(const part of parts)part.dispose()}
 return {start,move,dispose}
}
