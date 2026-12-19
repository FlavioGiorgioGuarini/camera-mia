import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from './base'

// Start with the other studio assets. The motor and fixed platform in the
// GLB are separate nodes, independent of the static room batching pass.
export async function loadDyson(){
 const url=base+'room/dyson.glb'
 const loader=new GLTFLoader()
 for(let attempt=0;;attempt++){
  const controller=new AbortController()
  const timer=setTimeout(()=>controller.abort(),attempt?20000:8000)
  try{
   const response=await fetch(url,{signal:controller.signal,cache:attempt?'reload':'default'})
   if(!response.ok)throw Error('Dyson HTTP '+response.status)
   const {scene}=await loader.parseAsync(await response.arrayBuffer(),'')
   if(!scene.getObjectByName('oscillation'))throw Error('Missing Dyson motor')
   return scene
  }catch(error){
   if(attempt){console.warn('Dyson Hot+Cool',error);return}
  }finally{clearTimeout(timer)}
 }
}

export function mountDyson(table:T.Group,model:Promise<T.Group|undefined>,lite:boolean,reduced:boolean){
 const base=new T.Group()
 base.position.set(-.142,0,.298)
 // The GLB's wordmark and outlet face local -Z. Bisect the corner so
 // the full ±35° sweep stays inside the room (+X, -Z).
 base.rotation.y=-Math.PI/4
 base.scale.setScalar(.89)
 base.name='Dyson Hot+Cool'
 base.userData.id='fan'
 table.add(base)
 let swivel:T.Object3D|undefined,led:T.MeshBasicMaterial|undefined
 const ready=model.then(scene=>{
  if(!scene)return
  swivel=scene.getObjectByName('oscillation')
  scene.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   o.castShadow=o.receiveShadow=true
   if(o.material.map)o.material.map.anisotropy=lite?2:8
  })
  // Keep the indicator on the control strip, even with reduced motion.
  led=new T.MeshBasicMaterial({color:0x101927})
  const light=new T.Mesh(new T.SphereGeometry(.0036,12,8),led)
  // The power button is on the same side, 14 mm above the pivot.
  light.position.set(0,.024,-.0975)
  swivel?.add(light)
  base.add(scene)
 })
 let drive=0,phase=0
 function update(dusk:number,running:boolean,dt:number){
  if(reduced)drive=Number(running)
  else if(dt>0){
   // Integrate the whole exponential spin-up/coast interval. Sampling its
   // end speed over the full frame advances the motor too far at low FPS.
   const step=Math.min(dt,.1),rate=running?3.5:5.2,previous=drive
   drive=T.MathUtils.damp(drive,Number(running),rate,step)
   if(!running&&drive<.001)drive=0
   phase=(phase+1.04*(Number(running)*step+(previous-drive)/rate))%(Math.PI*2)
  }
  if(swivel)swivel.rotation.y=reduced?0:Math.sin(phase)*.61
  if(led)led.color.setRGB(.015+drive*.08,.024+drive*(1.15+dusk*.32),.036+drive*.88)
 }
 return {base,update,ready}
}
