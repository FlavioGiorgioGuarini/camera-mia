import {sceneFetch} from './scene-fetch'
import {readSceneGLB} from './scene-glb'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from '../base'
import {award} from '../awards-game'
import type {World,Frame} from './api'
import {horse} from './rome-horse'

const {smoothstep}=T.MathUtils
// The inner face of Porta XII is at x=92. Looking back is optional.
export function facesGate(pos:T.Vector3,yaw:number,pitch:number){
 const dx=90.91-pos.x,dz=-pos.z
 return dx>1.3 && Math.abs(pitch)<.72 &&
   (-Math.sin(yaw)*dx-Math.cos(yaw)*dz)>.69*Math.hypot(dx,dz)
}

export function encore(w:World,seen:boolean,onSeen:()=>void,restore:()=>void){
 const {camera,audio}=w
 const abort=new AbortController()
 let actor:ReturnType<typeof horse>|undefined
 let score:AudioBuffer|undefined,voice:AudioBufferSourceNode|undefined
 let ready=false,started=false,time=-1,elapsed=0,start=0
 const origin=new T.Vector3(),initial=new T.Quaternion(),back=new T.Quaternion()
 const lens=new T.Vector3(),target=new T.Vector3()
 const container=new T.Group()
 container.name='Porta XII · encore'
 container.position.set(90.91,.013,0)
 container.rotation.y=-Math.PI/2
 container.visible=false
 w.scene.add(container)

 async function read(file:string){
  for(let i=0;i<2;i++){
   const ac=new AbortController()
   const cancel=()=>ac.abort()
   if(abort.signal.aborted)throw new Error('Cancelled')
   abort.signal.addEventListener('abort',cancel,{once:true})
   const limit=setTimeout(cancel,i?16000:9000)
   try{
    const response=await sceneFetch(base+'crossing/'+file,{signal:ac.signal,cache:i?'reload':'default'})
    if(!response.ok)throw Error(file+' '+response.status)
    return file.endsWith('.glb')?await readSceneGLB(response,ac.signal):await response.arrayBuffer()
   }catch(error){if(i||abort.signal.aborted)throw error}
   finally{clearTimeout(limit);abort.signal.removeEventListener('abort',cancel)}
  }
  throw Error(file)
 }
 function release(group:T.Group){
  group.removeFromParent()
  const maps=new Set<T.Texture>()
  group.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   if(o instanceof T.SkinnedMesh)o.skeleton.dispose()
   o.geometry.dispose()
   for(const m of Array.isArray(o.material)?o.material:[o.material]){
    for(const t of Object.values(m))if(t instanceof T.Texture)maps.add(t)
    m.dispose()
   }
  })
  for(const t of maps){
   const image=t.image
   if(typeof ImageBitmap!=='undefined'&&image instanceof ImageBitmap)image.close()
   t.dispose()
  }
 }
 function prime(){
  if(seen||started||abort.signal.aborted)return
  started=true
  const mesh=read('rome-horse.glb').then(bytes=>new GLTFLoader().parseAsync(bytes,'')).then(({scene})=>{
   if(abort.signal.aborted){release(scene);return}
   actor=horse(scene)
   container.add(actor.root)
  })
  const music=audio?read('rome-encore.mp3').then(bytes=>audio.ctx.decodeAudioData(bytes))
    .catch(error=>{if(!abort.signal.aborted)console.warn('Porta XII audio',error)}):undefined
  void Promise.all([mesh,music]).then(([,clip])=>{
   if(!abort.signal.aborted){score=clip||undefined;ready=!!actor}
  }).catch(error=>{if(!abort.signal.aborted)console.warn('Porta XII guest',error)})
 }
 function resume(){
  if(time<0||!audio||!score||voice||time>=score.duration)return
  voice=audio.ctx.createBufferSource()
  voice.buffer=score
  voice.connect(audio.musicBus)
  start=audio.ctx.currentTime;elapsed=time
  voice.start(0,time)
 }
 function pause(){
  if(!voice)return
  voice.stop();voice.disconnect();voice=undefined
 }
 function dispose(){
  abort.abort();pause()
  if(actor)release(actor.root)
  actor=undefined;score=undefined
  container.removeFromParent()
 }
 function tick(f:Frame){
  if(seen||!ready||!actor)return false
  if(time<0){
   if(!facesGate(w.pos,w.yaw,w.pitch))return false
   origin.copy(camera.position);initial.copy(camera.quaternion)
   back.setFromEuler(new T.Euler(-.13,Math.PI/2,0,'YXZ'))
   w.cinematic=true;w.music('');w.say('',0);w.hud('')
   time=0;container.visible=true
   resume()
  }else{
   time+=f.mediaDt??f.dt
   if(voice&&audio?.ctx.state==='running')time=Math.max(time,elapsed+audio.ctx.currentTime-start)
  }
  if(f.skip||time>=15){
   if(time>=1.5)award('encore')
   w.cinematic=false;w.yaw=Math.PI/2;w.pitch=-.13
   seen=true;time=-1;dispose();restore();onSeen()
   return true
  }
  actor.pose(time,w.reduced)
  // Fit both the raised hand and the eyes in portrait. Dolly in, then uncover the route.
  const enter=w.reduced?1:smoothstep(time,0,1.52)
  const leave=w.reduced?0:smoothstep(time,12.95,15)
  const width=Math.min(1,camera.aspect)
  const distance=.42+(.59/width)/Math.tan(camera.fov*Math.PI/360)
  const drift=w.reduced?0:Math.sin(time*.42)
  lens.set(90.91-distance-.07*drift,1.56+.04*drift,-.13+.14*drift)
  target.set(90.91,1.61,-.085)
  camera.position.copy(origin).lerp(lens,enter*(1-leave))
  camera.lookAt(target)
  camera.quaternion.slerp(initial,1-enter).slerp(back,leave)
  return true
 }
 return {prime,tick,dispose,pause,resume,active:()=>time>=0}
}
