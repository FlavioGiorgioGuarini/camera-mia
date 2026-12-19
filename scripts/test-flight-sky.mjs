import assert from 'node:assert/strict'
import * as T from 'three'
import {harbour,haze} from '../src/lib/crossing/flight-world.ts'

const deg=180/Math.PI
const V=(...xyz)=>new T.Vector3(...xyz)
const camera=new T.PerspectiveCamera(68,16/9,.04,350)
const sun=V(-.46,.16,-1).normalize()
const rates=[.19,.56,1.71,4.7]
for(const [high,touch] of [[false,false],[true,false],[true,true]]){
 const scene=new T.Scene(),view={touch,reduced:false,mild:false}
 const draw=harbour(scene,high,haze(),new T.Group(),view)
 const sky=scene.children.find(o=>o.renderOrder===-500)
 const city=scene.getObjectByName('Manhattan')
 const sea=city.parent.children.find(o=>o.renderOrder===-5)
 const mirror=scene.getObjectByName('Manhattan · riflesso')
 const key=scene.children.find(o=>o.isDirectionalLight&&o.position.z<0)
 const u=sky.material.uniforms
 assert(sun.equals(u.sunDirection.value))
 assert(Math.abs(key.position.x/key.position.z-sun.x/sun.z)<1e-8)
 assert.equal(sky.geometry.index.count,6)
 assert.equal(sea.geometry.index.count,6)
 assert(sky.material.vertexShader.includes('vec3(slope,-1.)*mat3(viewMatrix)'))
 assert(sky.material.fragmentShader.includes('length(ray-sunDirection)'))
 assert(!sky.material.fragmentShader.includes('clock'))
 for(const o of [sea,city,mirror].filter(Boolean)){
  assert.equal(o.material.uniforms.sunDirection,u.sunDirection)
  assert(o.material.fragmentShader.includes(o===sea?'sunDirection.x':'dot(ray,sunDirection)'))
 }
 if(mirror){
  assert(mirror.material.fragmentShader.includes('ray.y=-ray.y'))
  assert(mirror.material.fragmentShader.includes('swell(hit,fwidth(hit))'))
 }
 assert(sea.material.fragmentShader.includes('smoothstep(.22,.5,max(size.x,size.y))'))
 const bands=sea.material.fragmentShader.matchAll(/band\(p,span,vec2\([.\d]+,([.\d]+)\)/g)
 assert.deepEqual([...bands].map(m=>Number(m[1])),rates)
 // Freeze, resume and slow the exact same clock on the skyline, water,
 // reflected lamps and the static orbital portrait under reduced motion.
 for(const mesh of [sea,city,scene.getObjectByName('Luci sul fiume')])
  assert.equal(mesh.material.uniforms.weather,u.weather)
 draw(0,1,1.77,.16,0,0,0)
 draw(0,1,1.77,.16,0,0,0)
 assert.equal(u.weather.value,1)
 view.reduced=true
 draw(-80,10,.46,1,1,.6,0)
 assert.equal(u.weather.value,1)
 view.reduced=false
 view.mild=true
 for(let i=1;i<=120;i++)draw(-80,10+i/120,.46,1,1,.6,0)
 assert(Math.abs(u.weather.value-1.42)<1e-10)
}

// Round matrix and uniform inputs to Float32. This models the projection,
// not the driver's rasterizer. The old sun sat at (-.39,.128) in aspect-
// corrected NDC, regardless of camera attitude or focal length.
function ray(ndc){
 const p=Float32Array.from(camera.projectionMatrix.elements)
 const rotation=new T.Matrix3().setFromMatrix4(camera.matrixWorldInverse).transpose()
 rotation.elements=rotation.elements.map(Math.fround)
 return V(Math.fround((ndc.x+p[8])/p[0]),Math.fround((ndc.y+p[9])/p[5]),-1)
  .applyMatrix3(rotation).normalize()
}
function riverDepth(y){
 const r=ray({x:0,y})
 return r.y>=0?Infinity:-camera.position.y*r.z/r.y
}
let legacyDrift=0,driftAfter=0,rayError=0,offset=0,legacyOffset=0,poses=0
let samples=0,undersampled=0,retained=0,discarded=0
for(const [width,height] of [[960,540],[390,844]]){
 const narrow=width<height
 camera.fov=narrow?79:68
 camera.aspect=width/height
 camera.updateProjectionMatrix()
 for(const reduced of [false,true])for(const x of [0,-8.72,8.72])for(const y of [0,-4.25,4.25]){
  const z=-407*poses/36
  camera.position.set(x*.77,15.76+y*.59,z+(narrow?20.2:15.74))
  camera.lookAt(x*.44,camera.position.y+1.26+.54*y,z-34)
  camera.rotateZ(reduced?0:-.055*Math.sign(x))
  camera.updateMatrixWorld()
  const legacy=ray({x:-.39/camera.aspect,y:.128})
  const ndc=V(...sun.toArray().map(Math.fround)).add(camera.position).project(camera)
  const fixed=ray(ndc)
  const bearing=r=>Math.atan2(r.x,-r.z)
  const drift=r=>Math.abs(bearing(r)-bearing(sun))*deg
  legacyDrift=Math.max(legacyDrift,drift(legacy))
  driftAfter=Math.max(driftAfter,drift(fixed))
  rayError=Math.max(rayError,fixed.distanceTo(sun))
  // Cross-track error of a specular ray where it reaches the river.
  const miss=r=>Math.abs((r.x*-sun.z+r.z*sun.x)*camera.position.y/r.y)
  legacyOffset=Math.max(legacyOffset,miss(legacy))
  offset=Math.max(offset,miss(fixed))
  poses++
  for(let j=1;j<=120;j++){
   const h=-j/120,d=riverDepth(h),next=riverDepth(h+2/height)
   if(!Number.isFinite(d+next)||Math.abs(d)>295)continue
   const footprint=Math.abs(d-next)
   samples++
   if(footprint*.87*25>=.5)undersampled++
   for(const rate of rates){
    const cell=footprint*rate
    const weight=1-T.MathUtils.smoothstep(cell,.22,.5)
    if(cell>=.5){assert.equal(weight,0);discarded++}
    else if(weight>.9)retained++
   }
  }
 }
}
assert(legacyDrift>9&&legacyOffset>10)
assert(rayError<1e-6&&offset<1e-4&&driftAfter<.0001)
assert(undersampled>samples*.95&&discarded>samples&&retained>samples*.5)
console.log('PASS · flight sky and river',{poses,legacyDrift,driftAfter,legacyOffset,rayError,offset,samples,undersampled,retained,discarded})
