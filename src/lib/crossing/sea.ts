import {award,unlock} from '../awards-game'
import {undertow,underAt,endAt} from './undertow'
import {breakerSound,undertowSound} from './undertow-sound'
import {lantern} from './lantern'
import {oarWake} from './scull'
import {hull} from './hull'
import {ferryman} from './ferryman'
import {ferry} from './ferry'
import {lanternTargets,passenger} from './ferry-look'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import type {Factory,Level,World} from './api'
import dialogue from './dialogue.json'
import {base} from '../catalog'

import {noise,sky,openWater} from './ocean'
import {canvasSail,spareSail,trimSkiff} from './rigging'
const skyFragment=noise+sky+`
varying vec3 v;uniform float tm;
void main(){
 vec3 d=normalize(v);float l=max(dot(d,sun),0.);
 vec2 p=d.xz/(max(.0,d.y)+.062)*.77;
 float f=fbm(p+vec2(tm*.022,.06*tm)+fbm(p*2.7));
 vec3 c=sky(d);
 c=mix(c,mix(vec3(.018,.035,.057),vec3(.25,.36,.405),f)*(.23+.52*pow(l,4.)),smoothstep(.29,.69,f)*smoothstep(.00,.2,d.y)*1.3);
 c+=vec3(1.,.51,.24)*pow(l,430.)*(1.-smoothstep(.38,.56,f)*.89);
 c+=vec3(1.,.81,.51)*smoothstep(.99979,.99985,l)*(1.-smoothstep(.33,.51,f)*.95);
 c*=.93+.064*n(gl_FragCoord.xy);c*=1.-.69*smoothstep(65.,74.,tm);gl_FragColor=vec4(c,1.);
}`
// The mercury is still being drawn during loading. Allow a paint and
// cancellation between independent parts of the scene. The rig and all
// audio nodes are attached only after the last possible interruption.
export const create:Factory=w=>{
 let active:Level|undefined
 return {
  opening:assemble(w,level=>active=level),
  get ready(){return active?.ready},
  warmup(r){active?.warmup?.(r)},
  pause(){active?.pause?.()},
  dispose(){active?.dispose?.()},
  tick(f){active?.tick(f)}
 }
}
// The translated lines share start marks. Several recordings continue past
// the printed end, so keep that same caption and speaker while PCM is active.
function ferrySpeech(w:World,translation?:string[]){
 let line=-1,deadline=0
 return (t:number)=>{
  const idx=dialogue.findIndex(([a,b])=>t>=+a&&t<+b)
  if(idx>=0&&idx!==line){
   line=idx
   const [,end,who,words]=dialogue[line]
   // Bound the meter by the next line even when resuming after a long frame.
   deadline=Math.min(+end+.38,Number(dialogue[line+1]?.[0]??Infinity))
   w.say((who==='guide'?'CODEX  /  ':'')+(translation?.[line]??words),deadline-t)
  }
  if(line<0)return
  const [,end,who]=dialogue[line]
  const power=w.audio?.vocalPower?.()??0
  if(t>=deadline||t>=+end&&power<.045){
   // Clear once. Repeating the text would restart a local synthesized voice.
   line=-1;w.say('',0)
   return
  }
  if(who==='guide')return power
 }
}
function* assemble(w:World,accept:(value:Level)=>void):Generator<void,void>{
 const s=w.scene,c=w.camera,copy=ferry(w.lang??(w.it?"it":"en"))
 w.cinematic=true;w.music('sea')
 const tm={value:0},uniforms={tm}
 const skybox=new T.Mesh(new T.SphereGeometry(218,32,24),new T.ShaderMaterial({uniforms,side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:skyFragment}))
 s.add(skybox)
 const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
 const boat=new T.Group();s.add(boat)
 const {wood,tar,bronze,linen,ready}=hull(boat,base,w.high)
 boat.add(spareSail(linen,tar,bronze,w.high))
 function mesh(p:T.Object3D,g:T.BufferGeometry,m:T.Material,x=0,y=0,z=0){
  const a=new T.Mesh(g,m);a.position.set(x,y,z);p.add(a);return a
 }
 yield
 const {body:lamp,light,tick:swing}=lantern(boat,w.high)
 const blue=new T.PointLight(0x66e9e9,1.9,4.1)
 blue.position.set(0,1.32,-1.04);boat.add(blue)
 const moon=new T.DirectionalLight(0xffd0a6,2.7);moon.position.set(-5,2,-5)
 const fill=new T.HemisphereLight(0xacd4ec,0x44636f,1.26)
 s.add(fill,moon)
 // A weathered brass ferry automaton. In place of a face, an impossible orrery.
 const g=new T.Group(),rower=new T.Group();boat.add(rower);rower.add(g);g.position.set(.03,1.44,-1.22)
 const silver=new T.MeshStandardMaterial({color:0x476367,metalness:.6,roughness:.3,emissive:0x09292e})
 const halo=new T.MeshBasicMaterial({color:0x71edeb,transparent:true,opacity:.6,blending:T.AdditiveBlending,depthWrite:false})
 const crown=new T.Group();g.add(crown)
 yield
 const blade=new T.Vector3(),heel=new T.Vector3()
 const pose=ferryman(rower,g,crown,wood,bronze,silver,w.high)
 yield
 const orbits=Array.from({length:5},(_,i)=>mesh(crown,new T.TorusGeometry(.248+i*.018,i===4?.008:.003,8,96),i%2?bronze:halo))
 for(let i=0;i<9;i++)mesh(g,new T.TorusGeometry(.07+i*.016,.013,6,36),i%3?silver:halo,0,-.214-i*.035,0).rotation.x=1.57
 const filaments:T.BufferGeometry[]=[]
 for(let i=0;i<84;i++){
  const a=i/84*2*Math.PI
  filaments.push(new T.TubeGeometry(new T.CatmullRomCurve3(Array.from({length:9},(_,j)=>{
   const rad=.104+j*.039
   return v(rad*Math.cos(a+.15*j),-.34-j*.096+Math.sin(a*7+j)*.024,rad*.24*Math.sin(a+.08*j))
  })),22,.004,4))
 }
 const veil=halo.clone();veil.opacity=.089;veil.color.setHex(0x7bbec5)
 mesh(g,mergeGeometries(filaments),veil);filaments.forEach(x=>x.dispose())
 yield
 const skiff=new T.Group(),trim=trimSkiff(),toSkiff=new T.Matrix4()
 const mastLight=new T.Vector4()
 const waves=openWater(s,boat,toSkiff,w.high,tm,mastLight)
 yield
 const dive=undertow(s,c,boat,lamp,light,w.high)
 yield
 const wake=oarWake(w)
 const foam=w.audio&&breakerSound(w.audio.ctx,w.audio.fx)
 const echo=w.audio&&undertowSound(w.audio.ctx,w.audio.fx)
 // A second skiff signals across the swells. Answer the lantern before it fades.
 s.add(skiff)
 // Tapered hull, stays, a reefed sail and an old cage lantern on the other boat.
 const framing:T.BufferGeometry[]=[]
 const stay=(p:T.Vector3[],r:number)=>framing.push(new T.TubeGeometry(new T.CatmullRomCurve3(p),20,r,5))
 for(const side of [-1,1]){
  const skin=new T.PlaneGeometry(1,1,24,4),p=skin.attributes.position
  for(let i=0;i<p.count;i++){
   const x=p.getX(i)*2,k=p.getY(i)+.5
   p.setXYZ(i,1.71*x*(.84+.16*k),-.49+.71*k+.22*x*x,side*(.04+(.23+.35*k)*(1-x*x)))
  }
  skin.computeVertexNormals();framing.push(skin)
  stay([v(-1.69,.448,.04*side),v(0,.224,.62*side),v(1.69,.448,.04*side)],.038)
  stay([v(side*1.6,.416,0),v(side*.84,1.11,0),v(0,2.13,0)],.014)
  stay([v(side*.138,2.21,0),v(side*.15,2.4,0),v(side*.137,2.53,0)],.014)
 }
 for(const y of [2.209,2.554])framing.push(new T.CylinderGeometry(.152,.163,.053,10).translate(0,y,0))
 framing.push(new T.ConeGeometry(.186,.13,10).translate(0,2.635,0))
 for(const y of [.64,1.35,2.053])stay([v(0,y,-.035),v(.042,y,0),v(0,y,.051),v(-.054,y,.073)],.009)
 mesh(skiff,mergeGeometries(framing),tar);framing.forEach(g=>g.dispose())
 mesh(skiff,new T.CylinderGeometry(.026,.05,2.4,8),wood,0,1.05,0)
 const {sail,billow}=canvasSail(w.high)
 mesh(skiff,sail,linen)
 const flare=new T.MeshBasicMaterial({color:0xffe6a8})
 const bulb=mesh(skiff,new T.SphereGeometry(.14,16,8),flare,0,2.4,0)
 const bitmap=document.createElement('canvas');bitmap.width=bitmap.height=128
 const ctx=bitmap.getContext('2d')!,shade=ctx.createRadialGradient(64,64,1,64,64,64)
 shade.addColorStop(0,'#fffbd9');shade.addColorStop(.14,'#ffc460a0');shade.addColorStop(1,'#ff630000')
 ctx.fillStyle=shade;ctx.fillRect(0,0,128,128)
 const bmap=new T.CanvasTexture(bitmap)
 const flareSprite=new T.Sprite(new T.SpriteMaterial({map:bmap,opacity:.91,blending:T.AdditiveBlending,depthWrite:false,transparent:true}))
 bulb.add(flareSprite);flareSprite.scale.set(2.83,2.83,1)
 const lampGlow=flareSprite.clone();lampGlow.material=flareSprite.material.clone()
 lampGlow.material.opacity=.6;lampGlow.position.z=.087;lamp.add(lampGlow)
 const head=passenger(),lights=lanternTargets(c,lamp,bulb,rower)
 const gaze={turn:head.turn,hit:lights.hit,signal:-1}
 w.gaze=gaze
 const mastPoint=new T.Vector3()
 const calls=[10,20,30,40,50,59]
 let answer=-1,heard=-1,received=0,lastResponse=-5,entered=false
 function signals(t:number,dt:number,press:boolean){
  const window=calls.findIndex(x=>t>=x&&t<x+4.4)
  const ready=window>=0&&answer!==window&&received<3
  const returning=received===3?T.MathUtils.smoothstep(t,lastResponse,lastResponse+10):0
  skiff.position.set(6.7+returning*16,0,-18-returning*23)
  // Leave daylight between the signal mast and the ferryman in portrait.
  skiff.position.x*=1-.272*portrait
  const motion=w.reduced?.14:1
  trim(skiff,t,dt,motion)
  skiff.updateMatrixWorld()
  toSkiff.copy(skiff.matrixWorld).invert()
  billow(t,motion)
  bulb.visible=ready||received===3
  flareSprite.material.opacity=ready?.79+.17*Math.sin(5.6*t):.45
  if(ready&&heard!==window){w.sound('pulse',lights.pan(bulb));heard=window}
  if(ready&&press){
   answer=window;received++;lastResponse=t;w.sound('chime',lights.pan(lamp))
   if(received===1)unlock(1)
   award('jade',received)
  }
  swing(t,dt,lastResponse,received===3,w.reduced)
  lampGlow.scale.setScalar(.32+light.intensity*.078)
  lampGlow.material.color.copy(light.color)
  const active=ready&&answer!==window
  gaze.signal=active?window:-1
  const jade=received===3
  if(jade){flare.color.setHex(0x84f0e2);flareSprite.material.color.copy(flare.color)}
  bulb.getWorldPosition(mastPoint)
  mastLight.set(mastPoint.x,mastPoint.y,mastPoint.z,(active?flareSprite.material.opacity:jade?-.49:0)*(1-T.MathUtils.smoothstep(t,62,68)))
  if(active)w.hud('',copy.signals[0]+'   ·   '+received+'/3',copy.signals[1])
  else if(t-lastResponse<3)w.hud('',received===3?copy.signals[2]:'✓   '+received+'/3')
  else if(t<5)w.hud('',copy.look)
  else w.hud('')
 }
 const speech=ferrySpeech(w,copy.speech)
 let storm=false,hit=false
 const destination=v(0,0,0)
 // Frame both signalling boats even in a portrait viewport or after rotation.
 let lastAspect=0,portrait=0
 function frameSea(){
  if(lastAspect===c.aspect)return
  lastAspect=c.aspect
  portrait=1-T.MathUtils.smoothstep(c.aspect,.54,1.05)
  c.fov=T.MathUtils.lerp(55,83,portrait)
  c.updateProjectionMatrix()
 }
 accept({ready,
 warmup(){
  // Pose the opening frame behind the mercury, without starting dialogue,
  // sound effects, timers or interaction. The wave wall is still hidden.
  frameSea()
  const motion=w.reduced?.14:1
  waves(0,0,motion,-underAt)
  signals(0,0,false)
  pose(0,false,motion,blade,heel)
  wake.tick(0,0,blade,heel)
  view(0,motion,77.6)
 },
 pause(){foam?.pause();echo?.pause()},
 dispose(){wake.dispose();foam?.dispose();echo?.dispose()},
 tick(f){
  if(f.skip){
   // A final answer and Skip can arrive together between two renders.
   if(f.pressed&&gaze.signal>=0)signals(f.time,f.dt,true)
   w.beacon=received===3?'jade':undefined
   w.done();return
  }
  if(!entered&&f.dt>0){entered=true;unlock(0)}
  frameSea()
  const t=tm.value=f.time,impact=77.6,sw=w.reduced?.14:1
  const spoken=speech(t)
  if(t>67&&!storm){storm=true;w.music('wave');w.sound('rush',-.6)}
  const under=t-underAt
  foam?.tick(under+6.84,false)
  echo?.tick(under,received===3)
  const quiet=.67*T.MathUtils.smoothstep(under,-6.8,-1.7)+.33*T.MathUtils.smoothstep(under,-.32,.56)
  w.audio?.immersion?.(quiet)
  waves(t,f.dt,sw,under)
  if(under>=0){
   skybox.visible=rower.visible=skiff.visible=false
   blue.intensity=0;moon.intensity=1.36;moon.color.setHex(0x85e2ff)
   fill.intensity=.89;fill.color.setHex(0x579baa);fill.groundColor.setHex(0x112a36)
   dive(under,received===3,w.reduced,w.mild)
   if(t>=endAt-.95)w.beacon=received===3?'jade':'amber'
   lampGlow.scale.setScalar(.43);lampGlow.material.color.copy(light.color)
   if(t>=endAt)w.done()
   return
  }
  view(t,sw,impact)
  if(t>=68)w.gaze=undefined
  else head.face(c,t,f.dt,!!f.looking,w.reduced)
  signals(t,f.dt,f.pressed)
  moon.intensity=2.7-2.27*T.MathUtils.smoothstep(t,65,73)
  g.position.y=1.46+Math.sin(t*1.23)*.045
  const level=spoken??0
  pose(t,spoken!==undefined,sw,blade,heel,level)
  orbits.forEach((m,i)=>{m.rotation.x=Math.sin(t*.3+i*8)*.89;m.rotation.y=Math.cos(t*.5+i*2)*.75;m.rotation.z=t*.24*sw})
  blue.intensity=.17+.16*level
  if(t>impact-1.6&&!hit){hit=true;w.sound('rush',.21);w.sound('impact')}
  wake.tick(t,f.dt,blade,heel)
 }})
 function view(t:number,sw:number,impact:number){
  const push=T.MathUtils.smoothstep(t,3,44)-T.MathUtils.smoothstep(t,61,71)
  const rise=T.MathUtils.smoothstep(t,70.5,76.8)
  const crash=T.MathUtils.smoothstep(t,impact-.69,impact+.63)
  const travel=push*sw
  c.position.set(.16-.39*travel+portrait*(-.39+.32*travel),
    1.24+.16*travel,1.51-.74*travel+portrait*(.37+.39*travel))
  boat.localToWorld(c.position);c.position.y-=crash*4
  destination.set(0,1.12+.25*push*sw+rise*2.54,-1.15);boat.localToWorld(destination)
  c.lookAt(destination);c.rotateZ(sw*(.39*boat.rotation.z+crash*1.35))
 }
}
