import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from './catalog'

// The CC0 prop is split at the two axles. Its line through the seven
// guides uses the blank's morph, the loose end stays in world space.
export async function spinning(parent:T.Group){
 const {scene}=await new GLTFLoader().loadAsync(base+'models/rod.glb')
 const pole=scene.getObjectByName('Blank') as T.Mesh
 const knob=scene.getObjectByName('Crank')!,spool=scene.getObjectByName('Spool')!
 const tip=scene.getObjectByName('LineGuide')!.position.z
 if(!pole?.morphTargetInfluences||!knob||!spool||!Number.isFinite(tip))throw Error('Rod rig')
 scene.traverse(n=>{
  n.layers.set(1)
  if(n instanceof T.Mesh){
   n.raycast=()=>{}
   n.material.envMapIntensity=1.65
   n.material.map.anisotropy=4
  }
 })
 // An engraved green band around the bail spindle keeps its motion legible.
 const band=new T.Mesh(new T.TorusGeometry(.023,.0021,8,36),new T.MeshStandardMaterial({color:0x26c885,roughness:.27,metalness:.63}))
 band.position.z=-.011;band.layers.set(1);spool.add(band)
 parent.add(scene)
 return (out:T.Vector3,angle:number,tension:number)=>{
  knob.rotation.x=angle
  spool.rotation.z=-angle*3.3
  spool.position.z=-.0525486+Math.sin(angle)*.003
  pole.morphTargetInfluences![0]=tension
  out.set(.029*tension,-.246*tension,tip+.025*tension)
 }
}
