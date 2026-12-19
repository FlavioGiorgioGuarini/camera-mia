import {sceneFetch} from './scene-fetch'
import * as T from 'three'
import {graphics} from '../graphics-profile'
import {keypadDetail} from './rome-keypad-detail'
import {panelMaps} from './rome-keypad-sampling'
import {base} from '../base'
import {panel} from './rome-basket'
import {freeCar} from './rome-fleet'

const aliases:Record<string,string>={
 '⌫':'Back',Backspace:'Back','×':'Back',Back:'Back',
 '↵':'Enter',Enter:'Enter','#':'Hash','*':'Star'
}
type Button={mesh:T.Mesh;rest:number;age:number;normal:T.MeshStandardMaterial}

// Keep this on the shop wall when the high-detail keypad is released.
// The six lamps never contain the actual PIN, including after a retry.
export function pinLights(shop:T.Object3D){
 const strip=document.createElement('canvas')
 strip.width=768;strip.height=157
 const ctx=strip.getContext('2d')!
 const map=new T.CanvasTexture(strip)
 map.colorSpace=T.SRGBColorSpace
 const screen=new T.Mesh(new T.PlaneGeometry(1.15,.235),new T.MeshBasicMaterial({map}))
 screen.position.set(panel.x+.046,.873,panel.z)
 screen.rotation.y=-Math.PI/2
 shop.add(screen)
 let previous=-2
 return (count:number)=>{
  if(previous===count)return
  previous=count
  const ink=count<0?'#ffc36d':count===6?'#90ffb5':'#85ffd8'
  ctx.fillStyle='#062923'
  ctx.fillRect(0,0,768,157)
  ctx.strokeStyle=ctx.fillStyle=ink
  ctx.lineWidth=3
  ctx.strokeRect(7,7,754,143)
  ctx.font='bold 82px system-ui'
  ctx.direction='ltr'
  ctx.textBaseline='middle'
  ctx.fillText('PIN  /',41,74,222)
  ctx.lineWidth=6
  for(let i=0;i<6;i++){
   const x=315+78*i
   ctx.beginPath()
   ctx.arc(x,78,22,0,Math.PI*2)
   ctx.stroke()
   if(count<0){
    ctx.beginPath()
    ctx.moveTo(x-9,69);ctx.lineTo(x+9,87)
    ctx.moveTo(x+9,69);ctx.lineTo(x-9,87)
    ctx.stroke()
   }else if(i<count)ctx.fill()
  }
  map.needsUpdate=true
 }
}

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
 const detail=keypadDetail(maps,async(name,signal,edge)=>{
  const response=await fetch(base+'crossing/garage/keypad-detail/'+name+'-'+edge+'.webp',{signal,priority:'low'})
  if(!response.ok)return
  const blob=await response.blob()
  if(!signal.aborted)return createImageBitmap(blob,{colorSpaceConversion:'none'})
 })
 function blur(){
  queued=''
  tick(.2)
  detail.blur()
 }
 function focus(canvas:HTMLCanvasElement){
  if(signal.aborted||typeof createImageBitmap==='undefined')return
  const network=(navigator as Navigator & {connection?:{saveData?:boolean}}).connection
  if(network?.saveData)return
  void detail.focus(ready,panelMaps(graphics(),canvas.width,canvas.height))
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
