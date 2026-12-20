import * as T from 'three'
import {finish,relief} from './patina'
import {graphics} from './graphics-profile'

// Shared linear maps. The source colours, lettering and baked surface normals
// stay on the original materials. Microfacets are only added to bare solids.
type Kind='steel'|'grain'
export function surface(root:T.Object3D,kind?:Kind){
 if(typeof window==='undefined')return
 const low=innerWidth<800||graphics()==='auto'
 const map=(name:string)=>relief('materials/'+name+(low?'-s':''),1,low)
 root.traverse(n=>{
  if(!(n instanceof T.Mesh)||!n.geometry.attributes.uv)return
  const m=n.material
  if(!(m instanceof T.MeshStandardMaterial)||m.normalMap||m.roughnessMap||m.transparent||m.emissiveMap||m.roughness>.87)return
  if(m.name==='Black oak desktop'){finish(m,'ebony',low);return}
  if(m.name==='Cushion leather'){finish(m,'hide',low);return}
  if(!kind&&m.metalness>.55&&m.roughness<.36){finish(m,'alloy',low);return}
  const mat=kind||(m.metalness>.48?'steel':'grain')
  const brushed=mat==='steel'
  m.roughness=Math.min(1.7,m.roughness/(brushed?.47:.37))
  m.normalMap=map(mat+'-n');m.roughnessMap=map(mat+'-r')
  // At inspection distance, moulded ABS has a much shallower relief
  // than the textured grip. Keep smooth lacquer and anodised panels legible.
  m.normalScale.setScalar(brushed?.44:T.MathUtils.clamp(m.roughness*.61,.24,.89))
  m.needsUpdate=true
 })
}
