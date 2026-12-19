import {sceneFetch} from './scene-fetch'
import {readSceneGLB} from './scene-glb'
import * as T from 'three'
import {base} from '../base'

const {clamp,smoothstep,damp}=T.MathUtils
const {sin,atan2,hypot}=Math

/** Colosseum cameo. Time is the current scene clock in seconds. */
export function witness(parent:T.Group){
 const root=new T.Group()
 root.name='Porta XII witness'
 // The right pier begins beyond z=2. The moving leaves are hinged at x=92.
 root.position.set(94.35,.004,1.39);root.rotation.y=1.986
 parent.add(root)
 const abort=new AbortController(),local=new T.Vector3()
 let head:T.Object3D|undefined,spine:T.Object3D|undefined,jaw:T.Object3D|undefined
 let face:T.SkinnedMesh|undefined,disposed=false,last=-1,turn=0,pitch=0,voice=0
 function clear(group:T.Group){
  group.removeFromParent()
  group.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
   o.geometry.dispose()
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    m.map?.image?.close?.();m.map?.dispose();m.dispose()
   }
  })
 }
 async function load(){
  const [{GLTFLoader},response]=await Promise.all([
   import('three/addons/loaders/GLTFLoader.js'),
   sceneFetch(base+'crossing/garage/bruno.glb',{signal:abort.signal})
  ])
  if(!response.ok)throw Error('Witness HTTP '+response.status)
  const data=await readSceneGLB(response,abort.signal)
  if(disposed)return
  const {scene}=await new GLTFLoader().parseAsync(data,'')
  if(disposed){clear(scene);return}
  head=scene.getObjectByName('Head')
  spine=scene.getObjectByName('Spine')
  jaw=scene.getObjectByName('Jaw')
  scene.traverse(o=>{
   if(!(o instanceof T.SkinnedMesh))return
   face=o
   if(o.material instanceof T.MeshStandardMaterial){
    // Retain the painted facial shadows when the player blocks the key light.
    const m=o.material
    m.emissiveMap=m.map;m.emissive.set(0xffe6ce);m.emissiveIntensity=.33
   }
  })
  if(!head||!spine||!jaw||!face){clear(scene);throw Error('Missing witness joint')}
  // A dark mouth interior behind the baked upper and lower teeth closes
  // the small gap at the back of the model's jaw when speaking.
  const inside=new T.Mesh(new T.SphereGeometry(1,12,8),new T.MeshBasicMaterial({color:0x240a0c}))
  inside.scale.set(.023,.013,.008)
  inside.position.set(0,.058,.044)
  head.add(inside)
  root.add(scene)
  const canvas=document.createElement('canvas')
  canvas.width=canvas.height=96
  const g=canvas.getContext('2d')
  if(!g)return
  const shade=g.createRadialGradient(48,48,0,48,48,48)
  shade.addColorStop(0,'rgba(0,0,0,.91)');shade.addColorStop(.52,'rgba(0,0,0,.5)');shade.addColorStop(1,'rgba(0,0,0,0)')
  g.fillStyle=shade;g.fillRect(0,0,96,96)
  const shadow=new T.Mesh(new T.PlaneGeometry(.91,.67),new T.MeshBasicMaterial({
   map:new T.CanvasTexture(canvas),transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2
  }))
  shadow.rotation.x=-Math.PI*.5;shadow.position.y=.018;root.add(shadow)
 }
 void load().catch(e=>{if(!disposed)console.warn('Porta XII',e)})
 function tick(t:number,camera:T.PerspectiveCamera,reduced:boolean,mouth=0){
  if(!head||!spine||!jaw||!face||disposed)return
  root.worldToLocal(camera.getWorldPosition(local))
  const dt=last<0||t<last?.14:clamp(t-last,0,.12)
  last=t
  const distance=hypot(local.x,local.z)
  const attention=(1-smoothstep(distance,6,14))*smoothstep(local.z,-.6,.6)
  const movement=reduced?0:1
  const breath=movement*sin(t*1.65),pause=movement*attention*(.5+.5*sin(t*.98))
  turn=damp(turn,clamp(atan2(local.x,local.z),-.83,.83)*attention,6,dt)
  pitch=damp(pitch,clamp(atan2(1.69-local.y,Math.max(.5,distance)),-.24,.33)*attention,5,dt)
  spine.rotation.set(.006*breath,.115*turn,-.022,'YXZ')
  spine.position.y=1.04+.0032*breath
  // Lower the chin before the glance and hold a slight, skeptical head tilt.
  head.rotation.set(.054+pitch+.034*pause-.01*breath,.885*turn+.018*movement*sin(t*.67),.097+.02*pause,'YXZ')
  if(face.morphTargetInfluences)face.morphTargetInfluences[0]=.31+.25*attention+.22*pause
  voice=damp(voice,clamp(mouth,0,1),30,dt)
  jaw.rotation.x=.126*voice
 }
 return {tick,ready:()=>!!face,dispose(){disposed=true;abort.abort();clear(root)}}
}
