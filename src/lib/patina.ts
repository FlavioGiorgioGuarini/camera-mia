import * as T from 'three'
import {base} from './base'
import {isParking} from './park-maps.ts'
import {rememberOak} from './oak.ts'

// These maps belong to the whole visit, including the small 3D reader.
// Do not dispose of a shared finish when changing the displayed object.
const cache=new Map<string,T.Texture>()
const loader=new T.TextureLoader()
const maps=new T.ImageLoader()
const pending=new Set<()=>void>()
// A late image must never dispose a GPU allocation from the previous
// context. Keep the CPU undercoat and cache entry available for retries.
export function retireUndercoats(){
 for(const retire of pending)retire()
}
// A tiny periodic height field keeps roughness and normal coherent until
// the full map is decoded. These are linear data maps, not albedo values.
function undercoat(family:string,normal:boolean){
 const size=32,texels=size*size,out=new Uint8ClampedArray(texels*4)
 const level:Record<string,number>={steel:.47,grain:.37,alloy:.41,ebony:.66,hide:.62,cotton:.8}
 const comb=family==='alloy'||family==='steel'||family==='ebony'
 const fibres=family==='cotton'
 const heights=new Float32Array(texels)
 let seed=12670
 for(let i=0;i<texels;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const x=i%size,y=Math.floor(i/size)
  let grain=(seed/4294967296-.5)
  if(comb)grain=.22*grain+.39*Math.sin(y*Math.PI*.75+.7*Math.sin(x*Math.PI/16))
  if(fibres)grain=.15*grain+.46*Math.cos(x*Math.PI/2)*Math.cos(y*Math.PI/2)
  heights[i]=grain
 }
 for(let i=0;i<texels;i++){
  const p=4*i
  if(normal){
   const row=i&~31
   out[p]=128+18*(heights[row+((i-1)&31)]-heights[row+((i+1)&31)])
   out[p+1]=128+18*(heights[(i+texels-size)%texels]-heights[(i+size)%texels])
   out[p+2]=254
  }else out[p]=out[p+1]=out[p+2]=255*(level[family]??.5)+heights[i]*28
  out[p+3]=255
 }
 return new ImageData(out,size,size)
}
export function loadFinish(tex:T.Texture<ImageData|HTMLImageElement|ImageBitmap>,file:string,onRelease?:()=>void,prepareUpload=false){
 function release(){
  if(isParking(tex))return
  pending.delete(retire)
  tex.removeEventListener('dispose',release)
  onRelease?.()
 }
 function retire(){
  tex.removeEventListener('dispose',release)
  tex.dispose()
  tex.addEventListener('dispose',release)
 }
 pending.add(retire)
 tex.addEventListener('dispose',release)
 const url=base+file+'.webp'
 maps.load(url,async image=>{
  // Avoid making texSubImage2D also decode a full WebP on the first draw.
  // The texture may have been disposed while the decoder was busy.
  if(image.decode)try{await image.decode()}catch{if(!image.naturalWidth)return}
  if(!pending.has(retire))return
  let bitmap:ImageBitmap|undefined
  if(prepareUpload&&typeof createImageBitmap==='function'){
   // WebGL ignores UNPACK_FLIP_Y_WEBGL on ImageBitmap sources. Let the
   // decoder do this work before the first frame instead of during upload.
   try{bitmap=await createImageBitmap(image,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})}
   catch{/* Keep the decoded HTML image on unsupported browsers. */}
  }
  if(!pending.delete(retire)){bitmap?.close();return}
  rememberOak(url,image)
  // Reallocate immutable storage while preserving every material reference.
  retire()
  if(bitmap){
   // The original image belongs to the room and may be borrowed by the
   // boat. Restore it without a version bump for future context recovery.
   const temporary=bitmap
   const previous=tex.onUpdate
   function releaseUpload(){
    tex.removeEventListener('dispose',releaseUpload)
    tex.onUpdate=previous
    tex.image=image
    temporary.close()
   }
   tex.onUpdate=t=>{releaseUpload();previous?.(t)}
   tex.addEventListener('dispose',releaseUpload)
  }
  tex.image=bitmap??image;tex.needsUpdate=true
 },undefined,()=>{pending.delete(retire)}) // The undercoat stays available offline.
}
export function relief(file:string,repeat:number,lite:boolean){
 const old=cache.get(file)
 if(old)return old
 const id=file.split('/').pop()!
 const tex=new T.Texture<ImageData|HTMLImageElement>(undercoat(id.split('-')[0],/-n(-s)?$/.test(id)))
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.repeat.set(repeat,repeat)
 tex.anisotropy=lite?2:4
 tex.needsUpdate=true
 cache.set(file,tex)
 loadFinish(tex,file,()=>{
  if(cache.get(file)===tex)cache.delete(file)
 })
 return tex
}
export function stock(id:string,repeat=1){
 if(!id.startsWith('reflection'))return relief('finish/'+id,repeat,id.includes('-s-'))
 const old=cache.get(id)
 if(old)return old
 const tex=loader.load(base+'finish/'+id+'.webp')
 tex.colorSpace=T.SRGBColorSpace
 tex.mapping=T.EquirectangularReflectionMapping
 cache.set(id,tex)
 return tex
}
export function polish(m:T.MeshStandardMaterial,lite:boolean){
 m.envMap=stock(lite?'reflection-s':'reflection')
 m.envMapIntensity=1.36
 m.needsUpdate=true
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
 m.needsUpdate=true
 if(kind==='alloy'&&m.metalness>.74)polish(m,lite)
 return m
}
