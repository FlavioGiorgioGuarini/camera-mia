import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from './catalog'

// The CC0 prop is split at the two axles. Its line through the seven
// guides uses the blank's morph, the loose end stays in world space.
export async function spinning(parent:T.Group){
 const {scene}=await new GLTFLoader().loadAsync(base+'models/rod.glb')
 const pole=scene.getObjectByName('Blank') as T.Mesh
 const knob=scene.getObjectByName('Crank')!,spool=scene.getObjectByName('Spool')!
 const tip=scene.getObjectByName('LineGuide')?.position.clone()
 if(!pole?.morphTargetInfluences||!knob||!spool||!tip||!Number.isFinite(tip.z))throw Error('Rod rig')
 const seat=spool.position.z,crank=knob.rotation.x,rotor=spool.rotation.z
 scene.traverse(n=>{
  n.layers.set(1)
  if(n instanceof T.Mesh){
   n.raycast=()=>{}
   for(const material of [n.material].flat()){
    material.envMapIntensity=1.65
    if(material.map)material.map.anisotropy=4
   }
  }
 })
 // Eight notches and a single brass index make the turns readable. Trade
 // cross-section segments for engraving, keeping the original 576 faces.
 const ring=new T.TorusGeometry(.023,.0021,6,48)
 const {position,uv}=ring.attributes,ink=new T.Color(),paint:number[]=[]
 for(let i=0;i<position.count;i++){
  const j=Math.round(uv.getX(i)*48)%48,cut=j%6===0
  const radius=cut?.968:1
  position.setXY(i,position.getX(i)*radius,position.getY(i)*radius)
  ink.setHex(j===1||j===2?0xf9cd7d:cut?0x0a4438:j%6===1?0x90ecd0:0x26c885)
  paint.push(ink.r,ink.g,ink.b)
 }
 ring.setAttribute('color',new T.Float32BufferAttribute(paint,3))
 const band=new T.Mesh(ring,new T.MeshStandardMaterial({vertexColors:true,roughness:.27,metalness:.63}))
 band.raycast=()=>{}
 band.position.z=-.011;band.layers.set(1);spool.add(band)
 parent.add(scene)
 return (out:T.Vector3,angle:number,tension:number)=>{
  knob.rotation.x=crank+angle
  spool.rotation.z=rotor-angle*3.3
  spool.position.z=seat+Math.sin(angle*.5)*.003
  const flex=T.MathUtils.clamp(tension,0,1)
  pole.morphTargetInfluences![0]=flex
  out.set(tip.x+.029*flex,tip.y-.246*flex,tip.z+.025*flex)
 }
}
