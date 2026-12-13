import * as T from 'three'
import {base} from './base'
import {finish} from './patina'

// Shared linear maps. The source colours, lettering and baked surface normals
// stay on the original materials. Microfacets are only added to bare solids.
type Kind='steel'|'grain'
const grain=new Map<string,T.Texture>()
const loader=new T.TextureLoader()
export function surface(root:T.Object3D,kind?:Kind){
 if(typeof window==='undefined')return
 const low=innerWidth<800
 function map(name:string){
  const key=name+(low?'-s':'')
  let tex=grain.get(key)
  if(!tex){
   tex=loader.load(base+'materials/'+key+'.webp')
   tex.wrapS=tex.wrapT=T.RepeatWrapping
   tex.anisotropy=low?2:4
   grain.set(key,tex)
  }
  return tex
 }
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
  m.normalScale.setScalar(brushed?.61:1.75)
  m.needsUpdate=true
 })
}
