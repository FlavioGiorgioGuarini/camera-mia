// Three production geometry, materials and shader hooks. Only the canvas
// painting operations are stubbed. No renderer or device required.
import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'

const base=new URL('../src/lib/crossing/',import.meta.url)
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.startsWith(base.href)&&/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const {haze}=await import('../src/lib/crossing/forest-haze.ts')
const {woodland,groveAir}=await import('../src/lib/crossing/forest-land.ts')
hooks.deregister()

function env(high,touch=false){
 const scene=new T.Scene(),woods=new T.Group(),sky=new T.Group()
 scene.add(woods,sky)
 const camera=new T.PerspectiveCamera(),pos=new T.Vector3(0,0,38)
 const w={high,touch,scene,camera,pos,mild:false,reduced:false,cinematic:false,beam:115}
 const update=haze(w,sky,new T.Texture())
 const mist=sky.children.find(x=>x.isInstancedMesh)
 const rain=sky.children.find(x=>x.isLineSegments)
 const dome=sky.children.find(x=>x.geometry?.type==='SphereGeometry')
 const uniforms=rain.material.uniforms
 assert.equal(groveAir(woods),uniforms.wind)
 assert.equal(uniforms.wind.velocity,uniforms.gust)
 const advance=(dt,road=false)=>update({dt,light:true},road,.5)
 return {w,woods,sky,mist,rain,dome,uniforms,advance}
}
function materials(woods,high){
 const saved=globalThis.document
 const ctx=new Proxy({},{get:()=>()=>({addColorStop(){}})})
 globalThis.document={createElement:()=>({getContext:()=>ctx})}
 const mat=()=>new T.MeshStandardMaterial({map:new T.Texture(),normalMap:new T.Texture(),roughnessMap:new T.Texture()})
 try{woodland(woods,high,new T.Texture(),{pine:mat(),steel:mat(),earth:mat()})}
 finally{globalThis.document=saved}
 const materials=new Map()
 woods.traverse(o=>{
  const m=o.material
  if(!m)return
  const key=m.customProgramCacheKey()
  if(!key.startsWith('grove-')||materials.has(key))return
  const shader={...T.ShaderLib[m.isMeshLambertMaterial?'lambert':'standard'],uniforms:{}}
  m.onBeforeCompile(shader)
  materials.set(key,shader)
 })
 return materials
}
for(const [high,touch] of [[false,false],[true,false],[true,true]]){
 const {w,mist,sky,dome,rain,woods,uniforms:u,advance}=env(high,touch)
 const detailed=high&&!touch
 assert.equal(sky.children.filter(o=>o.material).length,3)
 assert.equal(rain.geometry.getAttribute('position').count,detailed?1760:480)
 assert.equal(mist.count,detailed?168:86)
 assert.equal(u.cloud.value.image.width,detailed?256:128)
 assert.equal(u.cloud.value.format,T.RedFormat)
 const shape=mist.geometry.getAttribute('position')
 let area=0
 for(let i=0;i<shape.count;i++){
  const j=(i+1)%shape.count
  const cross=shape.getX(i)*shape.getY(j)-shape.getX(j)*shape.getY(i)
  const length=Math.hypot(shape.getX(i)-shape.getX(j),shape.getY(i)-shape.getY(j))
  assert(Math.abs(cross/length-.5)<1e-6,'edge tangent to the circular glow')
  area+=cross*.5
 }
 assert(area>.82&&area<.83)
 assert.equal(mist.material.forceSinglePass,true)
 assert.equal(mist.material.uniforms,u)
 assert.equal(dome.material.uniforms,u)
 const ticks=60,dt=1/ticks
 const flow=new T.Vector2()
 let bursts=0,prev=0,peak=0
 const moon=sky.children.find(x=>x.isDirectionalLight)
 for(let i=0;i<55*ticks;i++){
  const before=moon.intensity
  flow.copy(u.drift.value)
  advance(dt)
  const glow=u.storm.value.z
  if(glow>0&&!prev)bursts++
  if(glow>0)assert(Math.abs(before-moon.intensity)<.00001)
  assert(Math.abs(glow-prev)<.05)
  peak=Math.max(peak,glow);prev=glow
  flow.addScaledVector(u.gust.value,dt)
  assert(flow.distanceTo(u.drift.value)<1e-7)
 }
 assert.equal(bursts,3)
 assert(Math.abs(peak-(touch?.52:1))<.001)
 assert.equal(u.wind.rain.value,Number(detailed))
 assert.equal(u.lamp.value,1)
 // Switching comfort on during a pulse extinguishes it immediately.
 for(let i=0;i<510;i++)advance(dt)
 assert(u.storm.value.z>0)
 w.reduced=true
 const time=u.wind.value,offset=u.drift.value.clone()
 for(let i=0;i<600;i++){
  advance(dt)
  assert.equal(u.storm.value.z,0)
 }
 assert.equal(u.wind.value,time)
 assert(u.drift.value.equals(offset))
 assert(!rain.visible&&!u.wind.rain.value)
 w.reduced=false
 for(const mode of ['mild','cinematic','road']){
  w.mild=mode==='mild';w.cinematic=mode==='cinematic'
  for(let i=0;i<600;i++){
   advance(dt,mode==='road')
   assert.equal(u.storm.value.z,0)
  }
  assert(rain.visible)
  if(w.mild)assert.equal(u.wind.rain.value,0)
  if(w.cinematic)assert.equal(u.lamp.value,0)
 }
 if(!touch){
  const hooks=materials(woods,high)
  assert.equal(hooks.size,4)
  for(const name of ['grove-needles','grove-rushes']){
   const shader=hooks.get(name)
   assert.equal(shader.uniforms.uAir,u.wind)
   assert.equal(shader.uniforms.uGust,u.gust)
   assert.match(shader.vertexShader,/mvPosition = instanceMatrix \* mvPosition;[\s\S]*mvPosition\.xz\+=uGust/)
  }
  const earth=hooks.get(high?'grove-soil-rain':'grove-soil')
  if(high){
   assert.equal(earth.uniforms.uRain,u.wind.rain)
   assert.match(earth.fragmentShader,/vViewPosition\.z<9\./)
  }else assert(!earth.fragmentShader.includes('ripple'))
  assert.match(hooks.get('grove-bark').fragmentShader,/float film=/)
 }
 console.log('PASS ·',touch?'phone':high?'high':'lite','· 3 sheets / 55s, comfort, road, gusts, materials, mist area',area.toFixed(4))
}
