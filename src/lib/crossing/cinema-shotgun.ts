import * as T from 'three'
import type {DuelFrame} from './cinema-duel'
import {pivot,studio,tau} from './cinema-sculpt'
import {release} from './scene-release'

const {sin,cos,PI,max,min}=Math
const smooth=(a:number,b:number,x:number)=>T.MathUtils.smoothstep(x,a,b)
const axis=new T.Vector3(0,0,-1)

// A small amount of fixed fill keeps the hands legible in a black auditorium.
// Grain is anchored to the stock and steel, never to the screen.
function finish(mesh:T.Mesh,high:boolean) {
 const wood=mesh.name==='Pump',glove=mesh.name==='Gauntlet'
 const material=new T.MeshStandardMaterial({vertexColors:true,
   roughness:glove?.92:wood?.72:.46,metalness:glove||wood?.01:.29,fog:false})
 material.onBeforeCompile=shader=>{
   shader.vertexShader='varying vec3 propLocal;\n'+shader.vertexShader.replace(
     '#include <begin_vertex>','#include <begin_vertex>\npropLocal=position;')
   shader.fragmentShader='varying vec3 propLocal;\n'+shader.fragmentShader
    .replace('#include <color_fragment>',`#include <color_fragment>
      vec3 q=propLocal;
      float grain=fract(sin(dot(floor(q*118.),vec3(21.241,38.17,27.75)))*4291.169);
      float worn=smoothstep(.039,.201,diffuseColor.r-diffuseColor.b);
      float gouge=sin(q.x*193.+q.y*163.+2.*sin(q.z*7.)+grain*.8);
      diffuseColor.rgb*=.82+grain*.37+worn*.29*gouge;
      ${high?`float fleck=fract(sin(dot(floor(q*vec3(91.,91.,26.)),vec3(11.13,71.69,23.41)))*3657.5);
      diffuseColor.rgb+=step(.956,fleck)*.078;
      float rustPatch=sin(q.y*32.+q.z*12.+sin(q.x*79.))*sin(q.x*35.+q.z*17.+grain*1.35);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.17,.057,.024),smoothstep(.72,.97,rustPatch)*.45);`:''}`)
    .replace('#include <opaque_fragment>',`
      float edge=pow(1.-clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.);
      float fillLight=max(0.,dot(normal,normalize(vec3(-.42,.82,.22))));
      outgoingLight+=diffuseColor.rgb*(.41+fillLight*.72)+edge*vec3(.11,.081,.05);
      #include <opaque_fragment>`)
 }
 material.customProgramCacheKey=()=>high?'gateFine':'gateCoarse'
 mesh.material=material
}

// A coarse shape for a slow or unavailable network. Removed as one owned
// subtree as soon as the Blender model is ready.
function proxy(parent:T.Group) {
 const group=pivot(parent)
 const {layer}=studio(false),m=layer(group,'wet')
 m.append(new T.CylinderGeometry(.151,.151,2.52,12).rotateX(PI/2).translate(0,0,-1.785),0x6a6261)
 m.append(new T.CylinderGeometry(.111,.111,2.31,10).rotateX(PI/2).translate(0,-.25,-1.645),0x493733)
 m.append(new T.BoxGeometry(.48,.561,1.34).translate(0,-.078,-.127),0x49434a)
 m.append(new T.BoxGeometry(.054,.072,2.19).translate(0,.162,-1.725),0x2a252b)
 m.append(new T.BoxGeometry(.32,.44,.974).translate(0,-.256,.952),0x773b24)
 m.append(new T.BoxGeometry(.074,.141,.129).translate(0,.201,-2.841),0xe2865a)
 for(let k=0;k<11;k++)m.append(new T.CylinderGeometry(.227,.227,.093,10).rotateX(PI/2)
  .translate(0,-.23,-2.285+.1*k),k%2?0x7f4025:0x9e542d)
 m.finish()
 return group
}

function cartridge(parent:T.Group,spent:boolean) {
 const shell=pivot(parent),{layer}=studio(false),m=layer(shell,'wet')
 const slice=(c:number,z:number,r:number,d:number)=>{
  m.append(new T.CylinderGeometry(r,r,d,12).rotateX(PI/2).translate(0,0,z),c)
 }
 slice(spent?0x8c362b:0xde351e,0,.073,.352)
 slice(0xc28b47,.143,.078,.093)
 slice(0xffcb71,.193,.089,.023)
 slice(0x463332,.209,.029,.012)
 slice(spent?0x19121a:0x671a19,-.181,.061,.017)
 slice(0xf5c990,-.066,.074,.021)
 m.finish()
 return shell
}

function flash(parent:T.Group,high:boolean) {
 const burst=pivot(parent,0,.014,-3.074)
 const {layer}=studio(high),m=layer(burst,'lit')
 m.mass(0xfff3bb,0,0,-.131,.154,.16,.29)
 for(let i=0;i<(high?13:7);i++) {
  const a=tau*i/(high?13:7),d=.223+.253*(.5+.5*cos(i*27.3))
  m.append(new T.ConeGeometry(.079,d,4).rotateX(-.52).translate(0,d*.37,-.061)
    .rotateZ(a),i%2?0xffdb72:0xfd8839)
 }
 m.finish()
 // Local powder glow, a sub-screen additive quad. No screen flash or
 // extra point lights to recompile the auditorium's materials.
 const halo=new T.Mesh(new T.PlaneGeometry(1.43,1.43),new T.ShaderMaterial({
  transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,
  vertexShader:`varying vec2 p;
   void main(){p=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
  fragmentShader:`varying vec2 p;
   void main(){float a=max(0.,1.-length(p));gl_FragColor=vec4(1.,.51,.15,a*a*.81);}`,
 }))
 burst.add(halo)
 const haze=pivot(parent,0,.026,-3.12)
 const smoke=new T.MeshBasicMaterial({transparent:true,opacity:.146,color:0xdfbe98,depthWrite:false})
 for(let i=0;i<(high?6:3);i++) {
  const wisp=new T.Mesh(new T.IcosahedronGeometry(.098+.028*i,0),smoke)
  wisp.position.set(.131*sin(i*7),.069*i,-.118*i)
  haze.add(wisp)
 }
 return {burst,haze,smoke}
}

export function shotgun(scene:T.Scene,high:boolean) {
 const root=pivot(scene)
 root.name='CINE XVII · Proiettore'
 root.visible=false
 const aim=pivot(root), gun=pivot(aim)
 const {burst,haze,smoke}=flash(gun,high)
 const spent=cartridge(gun,true), fresh=cartridge(gun,false)
 const forward=new T.Vector3()
 let pump:T.Object3D|undefined, glove:T.Object3D|undefined, bolt:T.Object3D|undefined
 let started=false
 async function load() {
  started=true
  const standIn=proxy(gun)
  const controller=new AbortController()
  const abort=()=>controller.abort()
  root.addEventListener('removed',abort)
  try {
   const {GLTFLoader}=await import('three/addons/loaders/GLTFLoader.js')
   const response=await fetch(import.meta.env.BASE_URL+'models/cinema-shotgun.glb',{signal:controller.signal})
   if(!response.ok)throw Error('Projector '+response.status)
   const {scene:model}=await new GLTFLoader().parseAsync(await response.arrayBuffer(),'')
   if(controller.signal.aborted||!root.parent){release(model);return}
   const previous=new Set<T.Material>()
   model.traverse(o=>{
    if(!(o instanceof T.Mesh))return
    if(Array.isArray(o.material))o.material.forEach(m=>previous.add(m))
    else previous.add(o.material)
    finish(o,high)
   })
   previous.forEach(m=>m.dispose())
   pump=model.getObjectByName('Pump')
   glove=model.getObjectByName('Gauntlet')
   bolt=model.getObjectByName('Shutter')
   gun.add(model)
   release(standIn)
  } catch(e) {
   if(!controller.signal.aborted)console.warn('CINE XVII · using low detail projector',e)
  } finally {root.removeEventListener('removed',abort)}
 }

 let last:DuelFrame['phase']|undefined,fired=-100,lastTime=-1
 function hide(){
  root.visible=false
  last=undefined;fired=-100;lastTime=-1
 }
 function frame(camera:T.PerspectiveCamera,f:DuelFrame,reduced:boolean,mild:boolean) {
  const {phase,fraction:u,time:t}=f
  if(phase==='won'){hide();return}
  if(!started)void load()
  if(t<lastTime||phase==='intro')fired=-100
  if(last!==phase&&(phase==='cut'||phase==='death'||phase==='hush'||phase==='evolve'&&f.extra>1))fired=t
  lastTime=t;last=phase
  const seconds=t-fired, shot=seconds<.7
  const motion=reduced?0:mild?.48:1
  const kick=(1-smooth(.027,.217,seconds))*(reduced?.14:mild?.55:1)
  const loadCycle=smooth(.162,.314,seconds)-smooth(.416,.607,seconds)
  const chamber=phase==='intro'?sin(PI*smooth(.48,.963,u)):0
  const slide=max(loadCycle,chamber)*(reduced?.42:1)
  const block=phase==='strike'&&f.response===0?sin(PI*u)**2:0
  const lean=(phase==='wind'||phase==='strike')?(f.response??0)*(phase==='strike'?1-smooth(.08,.81,u):1):0
  const raise=phase==='intro'?smooth(.19,.729,u):1
  const lower=phase==='death'||phase==='hush'?smooth(.65,1,u):phase==='evolve'&&f.extra===1?1-smooth(.22,.84,u):0
  const open=phase==='open'?smooth(0,.2,u)*(1-smooth(.91,1,u)):0
  root.visible=raise>0 && lower<1
  // The host may roll or orbit the view. Sample its actual transform after
  // the cut and pose the prop in that local basis, outside the near plane.
  camera.getWorldPosition(root.position)
  camera.getWorldQuaternion(root.quaternion)
  const aspect=camera.aspect
  const d=max(.316,camera.near*6)
  const slope=Math.tan(camera.fov*PI/360)/camera.zoom
  const h=d*slope,w=h*aspect
  const scale=h*min(.812,.425+aspect*.274)
  const sway=motion*(.009*sin(t*1.829)+.004*sin(t*3.48))
  const x=w*(.462+.033*lean*motion+.018*slide-.024*open+sway)
  const y=-h*(.562+(1-raise+lower)*1.14+.069*slide-.044*open+sway)
  const reach=d+3.06*scale
  forward.set((.123+.027*lean*motion-.033*open)*reach*slope*aspect-x,
    (-.175+.042*open)*reach*slope-y,-3.06*scale).normalize()
  aim.position.set(x,y,-d)
  aim.quaternion.setFromUnitVectors(axis,forward)
  aim.scale.setScalar(scale)
  // Recoil at the breech, guarded sweep when a head-on parry is requested.
  gun.position.set(-.192*block*motion,.081*block*motion,.217*kick-.056*open)
  gun.rotation.set(.268*kick+.041*slide+.053*block*motion,
    .246*block*motion-.063*loadCycle*motion,-.071+.432*slide*motion-.083*lean*motion+.918*block*motion,'YXZ')
  if(pump)pump.position.z=.408*slide
  if(glove)glove.position.z=.408*slide
  if(bolt)bolt.position.z=.279*slide
  // The outgoing case clears the left port as the shutter opens. A fresh
  // red cartridge rises into the empty gap a quarter beat behind it.
  spent.visible=shot&&!reduced&&seconds>=.209&&seconds<.646
  if(spent.visible) {
   const a=(seconds-.209)/.437
   spent.position.set(-.327-1.812*a, .04+3.71*a-3.98*a*a,-.14+.73*a)
   spent.rotation.set(a*6.849,a*3.821,a*5.442)
   spent.scale.setScalar(1-smooth(.827,1,a))
  }
  fresh.visible=shot&&seconds>=.281&&seconds<.516
  if(fresh.visible) {
   const a=smooth(.281,.509,seconds)
   fresh.position.set(-.201-.667*(1-a),.038-.369*(1-a),-.057-.392*(1-a))
   fresh.rotation.set(-.811*(1-a),.559*(1-a),-.431)
   fresh.scale.setScalar((reduced?.76:1)*smooth(.28,.326,seconds)*(1-smooth(.467,.516,seconds)))
  }
  burst.visible=!reduced&&seconds<.087
  if(burst.visible) {
   burst.scale.setScalar((mild?.69:1.324)*(1-smooth(.018,.087,seconds)))
   burst.rotation.z=seconds*15
  }
  haze.visible=!reduced&&seconds>.039&&seconds<.52
  if(haze.visible) {
   haze.position.set(-.43*seconds,.022+.724*seconds,-3.121-.341*seconds)
   haze.scale.setScalar(.674+1.191*seconds)
   smoke.opacity=.119*(1-smooth(.099,.52,seconds))
  }
 }
 return {frame,hide}
}
