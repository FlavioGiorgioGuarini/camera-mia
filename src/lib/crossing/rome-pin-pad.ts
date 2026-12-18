import {sceneFetch} from './scene-fetch'
import * as T from 'three'
import {graphics} from '../graphics-profile'
import {keypadDetail} from './rome-keypad-detail'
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
 const detail=keypadDetail(maps,async(name,signal)=>{
  const response=await fetch(base+'crossing/garage/keypad-maps/'+name+'.png',{signal,priority:'low'})
  if(!response.ok)return
  return createImageBitmap(await response.blob(),{colorSpaceConversion:'none'})
 })
 function blur(){detail.blur()}
 function focus(){
  if(signal.aborted||typeof createImageBitmap==='undefined')return
  const network=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection
  if(network?.saveData)return
  const mode=graphics()
  void detail.focus(ready,mode==='ultra'||mode==='cinematic')
 }

 async function load(){
  const root=base+'crossing/garage/'
  async function bytes(file:string){
   const response=await sceneFetch(root+file,{signal})
   if(!response.ok)throw Error('Keypad HTTP '+response.status)
   const data=await response.arrayBuffer()
   signal.throwIfAborted()
   return data
  }
  const loader=import('three/addons/loaders/GLTFLoader.js')
  async function packed(){
   const [{GLTFLoader},data]=await Promise.all([loader,bytes('keypad-panel.glb')])
   return new GLTFLoader().parseAsync(data,'')
  }
  const {scene}=await packed().catch(async()=>{
   // A previous cached release may only have the external tiles.
   signal.throwIfAborted()
   const {GLTFLoader}=await loader
   const manager=new T.LoadingManager()
   manager.setURLModifier(url=>url.replace('/keypad-maps/','/keypad-preview/').replace(/\.png$/,'.webp'))
   return new GLTFLoader(manager).parseAsync(await bytes('keypad.glb'),root)
  })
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
 const intersection=new T.Vector3()
 const wall=new T.Plane(new T.Vector3(-1,0,0),panel.x)
 function aimed(camera:T.Camera,x:number,y:number){
  camera.updateWorldMatrix(true,false)
  ray.setFromCamera(ndc.set(x,y),camera)
  const hit=ray.ray.intersectPlane(wall,intersection)
  return !!hit&&Math.abs(hit.y-panel.y)<.86&&Math.abs(hit.z-panel.z)<.65
 }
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
 return {dispose,press,tick,pick,aimed,focus,blur}
}
