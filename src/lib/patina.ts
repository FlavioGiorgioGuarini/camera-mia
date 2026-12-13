import * as T from 'three'
import {base} from './base'

// These maps belong to the whole visit, including the small 3D reader.
// Do not dispose of a shared finish when changing the displayed object.
const cache=new Map<string,T.Texture>()
const loader=new T.TextureLoader()
export function stock(id:string,repeat=1){
 const old=cache.get(id)
 if(old)return old
 const tex=loader.load(base+'finish/'+id+'.webp')
 if(id.startsWith('reflection')){
  tex.colorSpace=T.SRGBColorSpace
  tex.mapping=T.EquirectangularReflectionMapping
 }else{
  tex.wrapS=tex.wrapT=T.RepeatWrapping
  tex.repeat.set(repeat,repeat)
  tex.anisotropy=4
 }
 cache.set(id,tex)
 return tex
}
export function polish(m:T.MeshStandardMaterial,lite:boolean){
 m.envMap=stock(lite?'reflection-s':'reflection')
 m.envMapIntensity=1.36
}
export function finish(m:T.MeshStandardMaterial,kind:'alloy'|'ebony'|'hide'|'cotton',lite:boolean){
 const prefix=kind+(lite?'-s-':'-')
 const [strength,roughness,repeat]={
  alloy:[.28,.41,1],ebony:[.77,.66,1],hide:[.55,.62,1],cotton:[.63,.8,4]
 }[kind]
 m.normalMap=stock(prefix+'n',repeat)
 m.normalScale.setScalar(strength)
 m.roughnessMap=stock(prefix+'r',repeat)
 m.roughness/=roughness
 if(kind==='alloy'&&m.metalness>.74)polish(m,lite)
 return m
}
