import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {earthSeam} from '../src/lib/crossing/return-earth.ts'
import {returnAtmosphere} from '../src/lib/crossing/return-atmosphere.ts'
const hook=registerHooks({resolve(name,context,next){
 if(name==='../catalog')return {url:'data:text/javascript,export const base="/"',shortCircuit:true}
 return next(/^\.\/[a-z-]+$/.test(name)?name+'.ts':name,context)
}})
const {planet}=await import('../src/lib/crossing/orbit.ts')
hook.deregister()
const load=T.TextureLoader.prototype.load,requests=[]
T.TextureLoader.prototype.load=url=>{requests.push(url);return new T.Texture()}

// Compare the seven live meshes, excluding the retired 50.42 cloud meshes.
// Count shared rock faces once in storage but twice when drawing the cut.
function budget(sphere){
 let triangles=0,bytes=0,draws=0
 const seen=new Set()
 sphere.traverseVisible(o=>{
  if(!o.isMesh||o.geometry.parameters?.radius===50.42)return
  draws++
  const g=o.geometry
  triangles+=g.index.count/3
  if(seen.has(g))return
  seen.add(g)
  bytes+=Object.values(g.attributes).reduce((sum,a)=>sum+a.array.byteLength,g.index.array.byteLength)
 })
 return {triangles,bytes,draws}
}
const zero=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
const triangle=new T.Triangle(a,b,c),local=new T.Vector3(),v=new T.Vector3()
const point=new T.Vector3(),closest=new T.Vector3(),rounded=new T.Vector3()
const toFloat=p=>p.set(Math.fround(p.x),Math.fround(p.y),Math.fround(p.z))
function inspect(geometry,eye,legacy){
 const pos=geometry.attributes.position,index=geometry.index
 let minRadius=Infinity,maxError=0,samples=0
 for(let i=0;i<index.count;i+=3){
  a.fromBufferAttribute(pos,index.getX(i))
  b.fromBufferAttribute(pos,index.getX(i+1))
  c.fromBufferAttribute(pos,index.getX(i+2))
  assert(triangle.getNormal(point).dot(a)>0,'inverted or collapsed hull')
  minRadius=Math.min(minRadius,triangle.closestPointToPoint(zero,closest).length())
  triangle.getMidpoint(local)
  v.subVectors(eye,local).normalize()
  if(local.dot(v)>=0)continue
  const exact=point.crossVectors(eye,v).length()
  if(exact<50||exact>50.82)continue
  // Emulate the previous fixed radius and the new tangent projection
  // at the far triangle centroid, rounding inputs to float precision.
  toFloat(v)
  toFloat(rounded.copy(local))
  const impact=legacy?50.82*Math.sqrt(1-rounded.normalize().dot(v)**2):
   rounded.addScaledVector(v,-Math.fround(rounded.dot(v))).length()
  maxError=Math.max(maxError,Math.abs(impact-exact))
  samples++
 }
 return {minRadius,maxError,samples}
}

for(const high of [false,true]){
 const seam=earthSeam(high),{sphere,split}=planet(new T.Group(),false,high,seam)
 const halves=sphere.children.filter(o=>o.isGroup)
 const original=halves.map(g=>g.children.find(o=>o.geometry?.parameters?.radius===50.82).geometry)
 const before=budget(sphere),files=requests.length
 assert.equal(files,high?4:2)
 returnAtmosphere(sphere,high,new T.Vector3(15,8,7),seam.air)
 const after=budget(sphere)
 assert.equal(requests.length,files)
 assert.equal(after.draws,before.draws)
 assert(after.triangles<before.triangles*.65&&after.bytes<before.bytes*.65)
 const surface=sphere.getObjectByName('Earth · surface').material
 const depth=surface.uniforms.cloudDepth.value
 assert(Math.abs(depth-((50.42/50)**2-1))<1e-10)
 assert(surface.vertexShader.includes('wind+drift(normalize(toEye*mat3(modelMatrix))'))
 assert(!high||surface.vertexShader.includes('castUV=wind+drift(normalize(key*mat3(modelMatrix))'))
 // Validate cloud shell intersections at normal, oblique and grazing incidence.
 for(let i=0;i<=100;i++){
  const mu=i/100,travel=depth/(Math.sqrt(mu*mu+depth)+mu)
  assert(Math.abs(Math.hypot(travel*Math.sqrt(1-mu*mu),1+mu*travel)*50-50.42)<1e-7)
 }
 let previous=0,error=0,minimum=Infinity,probes=0
 for(const [distance,opening,turn] of [[133.32,1,0],[203.16,.5,0],[58,0,.84]]){
  sphere.rotation.set(0,turn,.13)
  sphere.position.z=-distance
  split(opening)
  sphere.updateMatrixWorld(true)
  let visible=0
  for(const [i,g] of halves.entries()){
   const eye=g.worldToLocal(new T.Vector3())
   const halo=g.getObjectByName('Earth · limb')
   assert(halo.material.fragmentShader.includes('radial-v*dot(radial,v)'))
   assert.deepEqual(Object.keys(halo.geometry.attributes),['position'])
   const old=inspect(original[i],eye,true),next=inspect(halo.geometry,eye,false)
   // After rotation during the dive, one half can lie entirely behind
   // the surface. Both hulls must agree on which halves are exposed.
   assert.equal(old.samples>0,next.samples>0)
   if(next.samples>0)visible++
   minimum=Math.min(minimum,next.minRadius)
   previous=Math.max(previous,old.maxError)
   error=Math.max(error,next.maxError)
   probes+=next.samples
  }
  assert.equal(visible,turn===0?2:1)
 }
 assert(minimum>=50.82,'hull clipped outer atmosphere')
 assert(previous>.01&&error<.00002)
 console.log('PASS · atmospheric limb',{high,before,after,minimum,probes,previous,error})
}
T.TextureLoader.prototype.load=load
