import {sceneFetch} from './crossing/scene-fetch'
import {readSceneGLB} from './crossing/scene-glb'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from './base'

// Camera-space view model. The Blender muzzle points towards +Z in glTF,
// with the rear display at -2.72 and the tip at +8.04 in authored units.
export async function loadRifle(signal:AbortSignal,light=false){
 const response=await sceneFetch(base+'abyss/rifle.glb',{signal})
 if(!response.ok)throw Error('Rifle '+response.status)
 const data=await readSceneGLB(response,signal)
 signal.throwIfAborted()
 const loader=new GLTFLoader()
 // Resize during decode, before texture upload. The 24 square maps then
 // take ~72 MiB with mipmaps instead of ~176 MiB on low-memory devices.
 if(light)loader.register(parser=>{
  if(parser.textureLoader instanceof T.ImageBitmapLoader)
   parser.textureLoader.setOptions({premultiplyAlpha:'none',resizeWidth:768,resizeHeight:768,resizeQuality:'high'})
  return {name:'CM_rifle_texture_budget'}
 })
 const {scene}=await loader.parseAsync(data,'')
 const root=new T.Group()
 root.name='AbyssRifle'
 root.add(scene)
 scene.rotation.y=Math.PI
 const surfaces=new Set<T.MeshStandardMaterial>(),geometry=new Set<T.BufferGeometry>()
 scene.traverse(o=>{
  if(!(o instanceof T.Mesh))return
  geometry.add(o.geometry)
  for(const mat of Array.isArray(o.material)?o.material:[o.material])surfaces.add(mat)
 })
 const lights=[...surfaces].filter(m=>m.emissiveMap||m.name==='Emitter')
  .map(material=>({material,power:material.emissiveIntensity}))

 let removed=false
 function dispose(){
  if(removed)return
  removed=true
  signal.removeEventListener('abort',dispose)
  root.removeFromParent()
  const images=new Set<T.Texture>()
  for(const mat of surfaces){
   for(const value of Object.values(mat))if(value instanceof T.Texture)images.add(value)
   mat.dispose()
  }
  for(const texture of images){
   texture.dispose()
   if(typeof ImageBitmap!=='undefined'&&texture.image instanceof ImageBitmap)texture.image.close()
  }
  for(const g of geometry)g.dispose()
  root.clear()
 }
 if(signal.aborted){dispose();signal.throwIfAborted()}
 signal.addEventListener('abort',dispose,{once:true})

 function tick(t:number,recoil:number,charge:number){
  if(removed)return
  // Interpolate between tested 9:19.5, square and 16:9 shoulder positions.
  // Keep the rear display on screen and leave the reticle unobstructed.
  const aspect=root.parent instanceof T.PerspectiveCamera?root.parent.aspect:16/9
  const portrait=T.MathUtils.clamp((1-aspect)*2,0,1)
  const wide=T.MathUtils.clamp((aspect-1)*9/7,0,1)
  const breath=Math.sin(t*1.94)*(1-.8*charge)
  const sway=Math.sin(t*1.21)*(1-.8*charge)
  root.scale.setScalar(.058-.014*portrait+.010*wide)
  root.position.set(
    .066-.034*portrait+.067*wide+.002*sway-.005*charge,
   -.139+.011*portrait-.011*wide+.0028*breath+.005*recoil+.007*charge,
   -.385+.015*portrait-.035*wide+.027*recoil-.008*charge)
  root.rotation.set(
   .091+.013*portrait-.014*wide+.003*breath+.061*recoil+.012*charge,
   .106-.054*portrait+.084*wide+.002*sway-.012*recoil-.009*charge,
   -.060+.010*portrait-.006*wide-.006*sway+.046*recoil+.024*charge,'YXZ')
  for(const {material,power} of lights){
   material.emissiveIntensity=power*(1+.70*charge+.38*recoil)
  }
 }
 tick(0,0,0)
 return {root,tick,dispose}
}
