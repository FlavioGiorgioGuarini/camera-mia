import * as T from 'three'
import {base} from '../base'
import {panel} from './rome-basket'
import {freeCar} from './rome-fleet'

const aliases:Record<string,string>={
 '⌫':'Back',Backspace:'Back','×':'Back',Back:'Back',
 '↵':'Enter',Enter:'Enter','#':'Hash','*':'Star'
}
type Button={mesh:T.Mesh;rest:number;age:number;normal:T.MeshStandardMaterial}

export function entryPad(shop:T.Object3D){
 const pad=new T.Group()
 pad.name='GarageKeypad'
 pad.position.set(panel.x,panel.y,panel.z)
 pad.rotation.y=-Math.PI/2
 shop.add(pad)
 const request=new AbortController()
 const keys=new Map<string,Button>()
 let pressed:T.MeshStandardMaterial|undefined
 let queued=''
 const {signal}=request
 const maps=new Map<string,T.Texture>()
 let zoom:AbortController|undefined
 // Preserve the model and all UVs. Stream the original tiles in order of
 // importance only while inspecting, cancelling when the lift is called.
 async function refine(s:AbortSignal){
  if(typeof createImageBitmap==='undefined')return
  for(const [name,map] of [...maps].sort(([a],[b])=>Number(b.startsWith('1006'))-Number(a.startsWith('1006')))){
   if(s.aborted||signal.aborted)return
   try{
    const r=await fetch(base+'crossing/garage/keypad-maps/'+name+'.png',{signal:s,priority:'low'})
    if(!r.ok)continue
    const image=await createImageBitmap(await r.blob(),{colorSpaceConversion:'none'})
    if(s.aborted||signal.aborted){image.close();return}
    const previous=map.image
    map.image=image;map.needsUpdate=true
    if(previous instanceof ImageBitmap)previous.close()
    maps.delete(name)
   }catch{if(s.aborted)return}
  }
 }
 function blur(){zoom?.abort();zoom=undefined}
 function focus(){
  blur();zoom=new AbortController()
  const s=zoom.signal
  void ready.then(()=>refine(s))
 }

 async function load(){
  const [response,{GLTFLoader}]=await Promise.all([
   fetch(base+'crossing/garage/keypad.glb',{signal}),
   import('three/addons/loaders/GLTFLoader.js')
  ])
  if(!response.ok)throw Error('Keypad HTTP '+response.status)
  const data=await response.arrayBuffer()
  if(signal.aborted)return
  const manager=new T.LoadingManager()
  manager.setURLModifier(url=>url.replace('/keypad-maps/','/keypad-preview/').replace(/\.png$/,'.webp'))
  const {scene}=await new GLTFLoader(manager).parseAsync(data,base+'crossing/garage/')
  if(signal.aborted){freeCar(scene);return}
  pad.add(scene)
  scene.traverse(obj=>{
   if(!(obj instanceof T.Mesh)||!(obj.material instanceof T.MeshStandardMaterial))return
   const mat=obj.material,n=mat.name==='Legends'?'1006':mat.name.match(/^Panel(100[1-8])$/)?.[1]
   if(n&&mat.map)maps.set(n+'_Base_color',mat.map)
   if(n&&mat.metalnessMap)maps.set(n+'_MR',mat.metalnessMap)
   if(!obj.name.startsWith('Key'))return
   if(!pressed){
    // All buttons share the same texture pair, including the lit state.
    pressed=obj.material.clone()
    pressed.name='PressedKey'
    pressed.emissiveMap=null
    pressed.emissive.setHex(0x268b77)
    pressed.color.setScalar(1.6)
   }
   keys.set(obj.name.slice(3),{mesh:obj,rest:obj.position.z,age:1,normal:obj.material})
  })
  if(queued)press(queued)
  queued=''
 }
 const ready=load().catch(error=>{
  // The keyboard and on-screen controls remain available if the model fails.
  if(!signal.aborted)console.warn('Garage keypad',error)
 })

 function press(key:string){
  if(signal.aborted)return
  const label=/^[0-9]$/.test(key)?key:aliases[key]
  if(!label)return
  if(!pressed){queued=key;return}
  const button=keys.get(label)
  if(!button)return
  button.age=0
  button.mesh.material=pressed
  button.mesh.position.z=button.rest-.001
 }
 function tick(dt:number){
  for(const button of keys.values()){
   if(button.age>=.19)continue
   const t=button.age+=Math.max(0,dt)
   const down=T.MathUtils.smoothstep(t,0,.033)*(1-T.MathUtils.smoothstep(t,.076,.19))
   button.mesh.position.z=button.rest-.004*down
   if(t>=.143)button.mesh.material=button.normal
  }
 }
 const ray=new T.Raycaster(),ndc=new T.Vector2()
 function pick(camera:T.Camera,x:number,y:number):string|undefined{
  if(signal.aborted||!keys.size||Math.abs(x)>1||Math.abs(y)>1)return
  camera.updateWorldMatrix(true,false)
  pad.updateWorldMatrix(true,true)
  ray.setFromCamera(ndc.set(x,y),camera)
  const hit=ray.intersectObject(pad,true)[0]?.object
  if(!hit)return
  const label=hit.name.slice(3)
  if(keys.get(label)?.mesh!==hit)return
  if(label==='Back')return '⌫'
  if(label==='Enter')return '↵'
  if(/^[0-9]$/.test(label))return label
 }
 function dispose(){
  if(signal.aborted)return
  request.abort();blur();maps.clear()
  for(const button of keys.values())button.mesh.material=button.normal
  keys.clear()
  pressed?.dispose()
  freeCar(pad)
  pad.clear()
 }
 return {dispose,press,tick,pick,focus,blur}
}
