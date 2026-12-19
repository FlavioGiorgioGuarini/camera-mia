import {sceneFetch} from './scene-fetch'
import * as T from 'three'
import {landing,sill} from './rome-landing'
import {base} from '../base'
import {arcades} from './rome-diablo'
import {freeCar} from './rome-fleet'

const {clamp}=T.MathUtils

// The FBX display is a still of floor 5 and an up arrow. Drive the same
// emissive surfaces with a descending dot matrix, keeping their original UVs.
function indicator(materials:Set<T.MeshStandardMaterial>){
 const screens=[...materials].filter(m=>m.name==='ElevatorScreen')
 const source=screens.map(m=>m.emissiveMap)
 const canvas=document.createElement('canvas')
 canvas.width=320;canvas.height=172
 const g=canvas.getContext('2d')
 if(!g)return {draw(_level:number){},dispose(){}}
 const texture=new T.CanvasTexture(canvas)
 texture.colorSpace=T.SRGBColorSpace;texture.flipY=false
 for(const screen of screens){screen.emissiveMap=texture;screen.emissiveIntensity=2.25}
 const digits=[
  [14,17,17,17,17,17,14],[4,12,4,4,4,4,14],[14,17,1,6,8,16,31],
  [30,1,1,14,1,1,30],[2,6,10,18,31,2,2],[31,16,16,30,1,17,14]
 ]
 let previous=-1
 function draw(level:number){
  if(!g||level===previous)return
  previous=level
  g.fillStyle='#070917';g.fillRect(0,0,320,172)
  const arrow=level?[17,10,4,0,17,10,4]:[0,0,0,31,0,0,0]
  for(const [offset,rows] of [[48,arrow],[183,digits[level]]] as const){
   for(let y=0;y<7;y++)for(let x=0;x<5;x++){
    g.fillStyle=rows[y]&(16>>x)?'#a6b0ff':'#10142a'
    g.fillRect(offset+x*19,21+y*19,15,15)
   }
  }
  texture.needsUpdate=true
 }
 return {draw,dispose(){screens.forEach((s,i)=>s.emissiveMap=source[i]);texture.dispose()}}
}

// Start before the keypad requests its external texture maps. Keep only the
// bytes until the PIN is accepted, so a walk past the pad allocates no rig.
export function cabinFile(lite=false){
 const controller=new AbortController()
 let percent=0
 async function download(){
  const expire=()=>controller.abort()
  let timer=setTimeout(expire,90000)
  try{
   const name=lite?'elevator-lite.glb':'elevator.glb'
   const response=await sceneFetch(base+'crossing/garage/'+name,{signal:controller.signal,priority:'high'})
   if(!response.ok||!response.body)throw Error('Elevator HTTP '+response.status)
   // The GLB length counts decoded bytes even if HTTP compression is enabled.
   const header=new Uint8Array(12),view=new DataView(header.buffer)
   let received=0,total=0
   const meter=new TransformStream<Uint8Array<ArrayBuffer>,Uint8Array<ArrayBuffer>>({
    transform(chunk,out){
     clearTimeout(timer);timer=setTimeout(expire,90000)
     if(received<12)header.set(chunk.subarray(0,12-received),received)
     received+=chunk.length
     if(received>=12){
      total=view.getUint32(8,true)
      if(view.getUint32(0,true)!==0x46546c67||received>total)throw Error('Invalid elevator GLB')
      percent=Math.floor(received*100/total)
     }
     out.enqueue(chunk)
    }
   })
   const data=await new Response(response.body.pipeThrough(meter)).arrayBuffer()
   if(!total||data.byteLength!==total)throw Error('Incomplete elevator GLB')
   return data
  }finally{clearTimeout(timer)}
 }
 // A prefetch failure can precede the PIN. Surface it through the normal retry UI.
 const result=download().then(data=>({data}),error=>({error}))
 return {result,percent:()=>percent,dispose:()=>controller.abort()}
}

export function elevator(parent:T.Group,initial?:ReturnType<typeof cabinFile>,lite=false){
 let file=initial??cabinFile(lite)
 let cabin:T.Group|undefined,mixer:T.AnimationMixer|undefined,reflections:T.Texture|undefined
 let sign:ReturnType<typeof indicator>|undefined,failed=false,disposed=false
 let surround:ReturnType<typeof landing>|undefined
 function dock(shop:T.Object3D,reveal:number,open:number){
  if(!cabin||!mixer||!reflections)return
  if(!surround){
   surround=landing(shop,reflections)
   shop.add(cabin)
   cabin.position.set(.023,.024,sill+1.0666)
   cabin.rotation.y=Math.PI
   sign?.draw(5)
  }
  surround.tick(reveal,open>=1)
  mixer.setTime(4.08*clamp(open,0,1))
 }
 function tick(t:number,metres:number){
  if(!cabin||!mixer)return
  if(surround){
   surround.dispose();surround=undefined
   parent.add(cabin);cabin.rotation.y=0
  }
  cabin.visible=t<4.36
  if(!cabin.visible)return
  cabin.position.set(-.023,metres+.024,-12.2666)
  sign?.draw(clamp(Math.ceil(metres/3),0,5))
  mixer.setTime(4.08*clamp((t-2.8)/1.11,0,1))
 }
 function release(){
  surround?.dispose();surround=undefined
  sign?.dispose();sign=undefined
  if(cabin){mixer?.stopAllAction();mixer?.uncacheRoot(cabin);freeCar(cabin)}
  reflections?.dispose();reflections=undefined;cabin=undefined;mixer=undefined
 }
 async function load(){
  const [{GLTFLoader},result]=await Promise.all([import('three/addons/loaders/GLTFLoader.js'),file.result])
  if(disposed)return
  if('error' in result)throw result.error
  const {scene,animations}=await new GLTFLoader().parseAsync(result.data,'')
  if(disposed){freeCar(scene);return}
  cabin=scene;mixer=new T.AnimationMixer(scene)
  for(const name of ['Door1','Door2']){
   const clip=T.AnimationClip.findByName(animations,name)
   if(!clip||!scene.getObjectByName(name))throw Error('Missing elevator clip '+name)
   mixer.clipAction(clip).play()
  }
  const materials=new Set<T.MeshStandardMaterial>()
  scene.traverse(o=>{if(o instanceof T.Mesh&&o.material instanceof T.MeshStandardMaterial)materials.add(o.material)})
  reflections=arcades(false)
  for(const m of materials){
   if(m.metalness>.35){m.envMap=reflections;m.envMapIntensity=.75}
   if(m.name==='LightEmis')m.emissiveIntensity=4
   if(m.name==='Buttons')m.emissiveIntensity=2.8
  }
  sign=indicator(materials)
  scene.name='Elevator cabin'
  parent.add(scene)
 }
 function start(){
  failed=false
  void load().catch(error=>{
   if(disposed)return
   failed=true;release();console.warn('Rome elevator',error)
  })
 }
 start()
 return {tick,dock,percent:()=>file.percent(),retry(){
  if(failed&&!disposed){file.dispose();file=cabinFile(lite);start()}
 },ready:()=>!!cabin,failed:()=>failed,dispose(){
  disposed=true;file.dispose();release()
 }}
}
