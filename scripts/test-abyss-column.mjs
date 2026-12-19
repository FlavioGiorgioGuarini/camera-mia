import assert from 'node:assert/strict'
import * as T from 'three'
import {abyssSea} from '../src/lib/abyss-sea.ts'

const v=(...p)=>new T.Vector3(...p)
const tip=v(0,1,-17.4)
const normal=v(0,-1,0),incident=v(-5,9,4).normalize().negate()
const theta=Math.asin(Math.sin(normal.angleTo(incident))/1.333)
const refracted=incident.clone().projectOnPlane(normal).setLength(Math.sin(theta)).addScaledVector(normal,Math.cos(theta))
const axis=refracted.clone().divideScalar(-refracted.y)
const under=(p,h)=>p.clone().addScaledVector(axis,p.y-h)
const mid=(p,i)=>v().fromBufferAttribute(p,i).lerp(v().fromBufferAttribute(p,i+1),.5)
for(const lite of [true,false])for(const reduced of [false,true]){
 const scene=new T.Scene(),sea=abyssSea(scene,lite,reduced),root=scene.children[0]
 const get=name=>root.getObjectByName(name)
 const beams=get('Sun columns'),surface=get('Surface'),reef=get('Basalt shelves')
 const snow=get('Marine snow and bioluminescence')
 assert.equal(root.children.length,8)
 let triangles=0
 for(const o of root.children){
  const g=o.geometry
  triangles+=(g.index?.count??0)/3*(g.instanceCount??1)
  if(o.material.fog){
   assert(o.material.vertexShader.includes('waterRay='))
   assert(o.material.fragmentShader.includes('vec3 deepTint(vec3 direction)'))
  }
 }
 assert.equal(triangles,lite?34098:83152)
 assert.equal(surface.material.depthWrite,false)
 assert(surface.material.depthTest&&surface.renderOrder>reef.renderOrder)
 assert(surface.material.fragmentShader.includes('cameraPosition.xz+d*ray.xz'))
 assert(surface.material.fragmentShader.includes('fogColor*deepTint(ray)'))
 assert(beams.material.vertexShader.includes('max(0.,reach-14.)'))
 const p=beams.geometry.attributes.position
 const run=beams.material.vertexShader.match(/const vec2 slope=vec2\(([^,]+),([^)]+)\)/)
 assert(run&&Math.hypot(+run[1]-axis.x,+run[2]-axis.z)<1e-7)
 for(const shader of [reef.material.fragmentShader,snow.material.vertexShader])assert(shader.includes(run[0]))
 let maxAngle=0,maxMiss=0
 for(let i=0;i<p.count;i+=4){
  const a=mid(p,i),b=mid(p,i+2)
  maxAngle=Math.max(maxAngle,b.clone().sub(a).angleTo(refracted)*180/Math.PI)
  maxMiss=Math.max(maxMiss,b.distanceTo(under(a,b.y)))
 }
 assert(maxAngle<.00001&&maxMiss<.000005)
 // Identical sample after pause, fast-forward and rewind. Only the fish
 // retain a slowed clock in reduced motion.
 for(const t of [0,.5,2.64,4,12,12,140,12]){
  sea.tick(t,1,.4,tip)
  for(const o of root.children){
   const u=o.material.uniforms
   const active=o.geometry.isInstancedBufferGeometry||!reduced
   assert.equal(u.time.value,active?t:0)
   assert.equal(u.alarm.value,.4)
   assert.equal(u.dive.value,1)
  }
 }
 if(reduced)assert(snow.material.vertexShader.includes('float pull=0.'))
 console.log('PASS · refracted water column',{lite,reduced,triangles,maxAngle,maxMiss})
 sea.dispose()
}

// Isolate the far-water contribution before blending the illuminated
// particles and shafts. Model the clear colour on the camera's horizon,
// where a horizontal ray never intersects the surface plane.
const tint=(ray,depth,alarm)=>{
 const r=ray.clone().normalize(),x=(r.x+.14)*1.37,y=(r.y-.24)*1.56
 const beam=Math.max(0,1-x*x-y*y)*Math.max(0,-r.z)
 const pool=beam*beam*(1-.52*alarm)
 const rgb=v(.49,.53,.61).addScaledVector(v(.36,1.02,.92),pool)
 return v(1,1,1).lerp(rgb,depth).multiply(v(1,11,19))
}
const ray=v(0,0,-1),edge=v(1,0,-1)
const centre=tint(ray,1,0),side=tint(edge,1,0)
assert(centre.y>12&&centre.y<16&&side.y<7)
assert(centre.z>21&&centre.z<29&&side.z<13)
assert(tint(ray,1,1).y<centre.y)
for(const d of [ray,edge]){
 let last=tint(d,0,0)
 for(let i=1;i<=180;i++){
  const now=tint(d,T.MathUtils.smoothstep(i/30,.2,4.4),T.MathUtils.smoothstep(i/30,4.2,5.45))
  assert(now.distanceTo(last)<.34)
  last=now
 }
}
console.log('PASS · far-water RGB model at full depth',{centre:centre.toArray(),side:side.toArray()})
