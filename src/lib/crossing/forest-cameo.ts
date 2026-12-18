import {sceneFetch} from './scene-fetch'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {visitor} from './forest-visitor'
import type {World,Frame} from './api'
import type {interference} from './forest-interference'

function discard(root:T.Group){
 root.removeFromParent()
 const resources=new Set<T.BufferGeometry|T.Material|T.Texture|T.Skeleton>()
 root.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  if(o instanceof T.SkinnedMesh)resources.add(o.skeleton)
  resources.add(o.geometry)
  for(const mat of Array.isArray(o.material)?o.material:[o.material]){
   resources.add(mat)
   for(const v of Object.values(mat))if(v instanceof T.Texture)resources.add(v)
  }
 })
 for(const r of resources){
  if(r instanceof T.Texture&&typeof ImageBitmap!=='undefined'&&r.image instanceof ImageBitmap)r.image.close()
  r.dispose()
 }
}

// A single, preloaded rig, staged just in front of the parked coupe.
export function cameo(w:World,base:string,fx:ReturnType<typeof interference>,lamp:T.PointLight,
 x:number,y:number,z:number){
 const request=new AbortController(),c=w.camera
 const tint=new T.Color(),source=new T.Vector3(),ease=T.MathUtils.smoothstep
 let actor:ReturnType<typeof visitor>|undefined
 let started=false,attempts=0,pending=false,t=0,fov=0,power=0
 let loaded=0,total=0
 async function download(){
  const packed=attempts===1&&typeof DecompressionStream!=='undefined'
  const res=await sceneFetch(base+(packed?'slender-web.glb.gz':'slender.glb'),{signal:request.signal})
  if(!res.ok)throw Error(String(res.status))
  total=Number(res.headers.get('content-length'))||0
  loaded=0
  // Count transferred bytes. Do not return control to the hunter while the
  // connection is slow, including a direct restore at the seventh page.
  const chunks:Uint8Array<ArrayBuffer>[]=[]
  if(res.body){
   const reader=res.body.getReader()
   for(;;){
    const part=await reader.read()
    if(part.done)break
    loaded+=part.value.byteLength;chunks.push(part.value)
   }
  }else chunks.push(new Uint8Array(await res.arrayBuffer()))
  const file=new Blob(chunks)
  // A CDN can already have removed the gzip encoding.
  const magic=new Uint8Array(await file.slice(0,2).arrayBuffer())
  if(packed&&magic[0]===31&&magic[1]===139)
   return new Response(file.stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()
  return file.arrayBuffer()
 }
 async function preload(){
  if(pending||actor||attempts>=2||request.signal.aborted)return
  pending=true;attempts++
  let model:T.Group|undefined
  try{
   const data=await download()
   if(request.signal.aborted)return
   const gltf=await new GLTFLoader().parseAsync(data,base)
   model=gltf.scene
   if(request.signal.aborted){discard(model);return}
   actor=visitor(model,gltf.animations)
   actor.root.position.set(x,y,z)
  }catch(e){
   if(model)discard(model)
   if(!request.signal.aborted)console.warn('Forest visitor',e)
  }finally{pending=false}
 }
 function dispose(){
  request.abort()
  if(actor){discard(actor.root);actor=undefined}
  if(started){
   c.fov=fov;c.updateProjectionMatrix()
   lamp.position.copy(source);lamp.color.copy(tint);lamp.intensity=power
   started=false
  }
 }
 function tick(f:Frame){
  const dt=f.mediaDt??f.dt
  if(!actor){
   void preload()
   if(f.skip)return 'skipped'
   if(!pending&&attempts>=2)return 'unavailable'
   const progress=loaded&&total?Math.min(99,Math.floor(loaded*100/total))+'%':loaded?(loaded/1e6).toFixed(1)+' MB':'···'
   w.hud('07 / 08',progress)
   return 'waiting'
  }
  if(!started){
   started=true;fov=c.fov;tint.copy(lamp.color);power=lamp.intensity;source.copy(lamp.position)
   w.hud('');w.say('',0);w.sound('pulse')
   w.scene.add(actor.root)
  }
  if(f.skip)return 'skipped'
  const calm=w.reduced||w.mild,old=t
  t+=dt
  actor.pose(t,calm)
  const recoil=ease(t,3.65,4.60)*(1-ease(t,5.17,6.41))
  const narrow=1-ease(c.aspect,.5,1.12)
  const enter=ease(t,.15,1.1),lunge=ease(t,2.88,3.38),shudder=calm?0:Math.sin(39*t)*lunge*(1-ease(t,3.5,4.1))
  c.position.set(x-.10*narrow*enter*(1-lunge),y+2.32+.06*enter-.12*lunge,z+3.45-1.5*enter-(calm?.22:.71)*lunge+(calm?.06:.52)*recoil)
  c.lookAt(x-(.105+.075*narrow)*enter*(1-lunge),y+1.94+.36*enter-.05*lunge,z+.42+.30*lunge)
  c.rotateZ(.047*shudder)
  c.fov=55-18*enter+18*narrow*enter+3*lunge;c.updateProjectionMatrix()
  lamp.position.set(x-.48,y+2.8,z+1.81)
  lamp.color.setHex(0xb7e6ff);lamp.intensity=3.5+1.1*enter+.5*shudder
  if(old<1.32&&t>=1.32)fx.say('visitor')
  if(old<2.37&&t>=2.37)fx.arrival()
  if(t<2.37)fx.snow(t,.22*(1-ease(t,0,.4)))
  else fx.signal(t-2.37)
  return t>=6.59?'finished':'playing'
 }
 return {preload,tick,dispose}
}
