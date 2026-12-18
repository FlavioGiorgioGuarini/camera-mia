import * as T from 'three'
import {base} from '../base'
import {freeCar} from './rome-fleet'

const aliases:Record<string,string>={
 '⌫':'Back',Backspace:'Back','×':'Back',Back:'Back',
 '↵':'Enter',Enter:'Enter','#':'Hash','*':'Star'
}
type Button={mesh:T.Mesh;rest:number;age:number;normal:T.MeshStandardMaterial}

export function entryPad(shop:T.Object3D){
 const pad=new T.Group()
 pad.name='GarageKeypad'
 pad.position.set(4.88,1.53,3.64)
 pad.rotation.y=-Math.PI/2
 shop.add(pad)
 const request=new AbortController()
 const keys=new Map<string,Button>()
 let pressed:T.MeshStandardMaterial|undefined
 let queued=''
 const {signal}=request

 async function load(){
  const [response,{GLTFLoader}]=await Promise.all([
   fetch(base+'crossing/garage/keypad.glb',{signal}),
   import('three/addons/loaders/GLTFLoader.js')
  ])
  if(!response.ok)throw Error('Keypad HTTP '+response.status)
  const data=await response.arrayBuffer()
  if(signal.aborted)return
  const {scene}=await new GLTFLoader().parseAsync(data,base+'crossing/garage/')
  if(signal.aborted){freeCar(scene);return}
  pad.add(scene)
  scene.traverse(obj=>{
   if(!(obj instanceof T.Mesh)||!obj.name.startsWith('Key')||!(obj.material instanceof T.MeshStandardMaterial))return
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
 void load().catch(error=>{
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
  request.abort()
  for(const button of keys.values())button.mesh.material=button.normal
  keys.clear()
  pressed?.dispose()
  freeCar(pad)
  pad.clear()
 }
 return {dispose,press,tick,pick}
}
