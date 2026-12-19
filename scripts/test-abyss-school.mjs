import assert from 'node:assert/strict'
import * as T from 'three'
import {abyssSea} from '../src/lib/abyss-sea.ts'

const {sin,cos,sign}=Math
const vec=(...a)=>new T.Vector3(...a)
// Mirror the centre and tangent of the vertex shader on the actual
// instance buffers. Verify the tangent independently by central difference.
function sample(f,t){
 const {route:r,offset:o,size:s}=f,dir=sign(s.z)
 const a=t*s.z+s.y+dir*o.x/r.w,h=2.7*a+o.w
 const x=r.w+dir*o.z,z=.39*r.w+dir*o.z
 const pos=vec(r.x+x*sin(a),r.y+o.y+.75*cos(1.78*a)+.12*sin(h),r.z+z*cos(a))
 const head=vec(x*cos(a),-1.335*sin(1.78*a)+.324*cos(h),-z*sin(a)).multiplyScalar(dir).normalize()
 return {pos,head}
}
for(const lite of [true,false]){
 const scene=new T.Scene(),sea=abyssSea(scene,lite)
 const names=['mackerel','bream','shark']
 const group=scene.children[0]
 assert.equal(group.children.length,8)
 const versions=new Map()
 const animals=names.flatMap((name,k)=>{
  const {geometry:g,material:m}=scene.getObjectByName(name)
  for(const attr of Object.values(g.attributes))versions.set(attr,attr.version)
  const shader=m.vertexShader
  for(const s of ['dir*offset.x/route.w','rx*sa','rz*ca','-1.335*sin(1.78*a)+.324*cos(heave)',
    'vec3 away=path-mouth','p.yz=vec2(dot(p.yz,roll)','float clockTime=time;'])assert(shader.includes(s),s)
  assert.equal(g.instanceCount,(lite?[62,41,3]:[141,96,5])[k])
  const attr=(key,i)=>new T.Vector4().fromBufferAttribute(g.attributes[key],i)
  return Array.from({length:g.instanceCount},(_,i)=>({
   k,route:attr('route',i),offset:attr('offset',i),size:attr('size',i)
  }))
 })
 let minGap=Infinity,minSame=Infinity,maxAngle=0,reverse=0,minSpeed=Infinity,maxSpeed=0
 let obscured=0
 const nose=vec(1,2,-13),count=180
 for(let frame=0;frame<count;frame++){
  const t=frame/6,points=[]
  sea.tick(t,1,0,nose)
  for(const f of animals){
   const {pos,head}=sample(f,t)
   const velocity=sample(f,t+.001).pos.sub(sample(f,t-.001).pos).multiplyScalar(500)
   if(head.dot(velocity)<=0)reverse++
   maxAngle=Math.max(maxAngle,head.angleTo(velocity))
   maxSpeed=Math.max(maxSpeed,velocity.length());minSpeed=Math.min(minSpeed,velocity.length())
   assert(pos.y>-9&&pos.y<11)
   if(Math.exp(-((.048*pos.z)**2))<.01)obscured++
   for(const p of points){
    const gap=pos.distanceTo(p.pos)/(f.size.x+p.length)
    minGap=Math.min(minGap,gap)
    if(p.k===f.k)minSame=Math.min(minSame,gap)
   }
   points.push({pos,length:f.size.x,k:f.k})
  }
 }
 assert.equal(reverse,0)
 assert(maxAngle<1e-6&&minSpeed>.26&&maxSpeed<2.3)
 assert(minSame>.36&&minGap>.24,'intersecting lanes '+[minSame,minGap])
 assert(obscured/(count*animals.length)<.11)
 sea.tick(19,1,1,nose)
 for(const name of names){
  const {geometry,material}=scene.getObjectByName(name)
  for(const attr of Object.values(geometry.attributes))assert.equal(attr.version,versions.get(attr))
  assert(material.uniforms.mouth.value.equals(nose))
  assert.equal(material.uniforms.alarm.value,1)
 }
 sea.dispose()
 const quiet=abyssSea(scene,lite,true)
 for(const name of names){
  const code=scene.getObjectByName(name).material.vertexShader
  assert(code.includes('float clockTime=time*.32;')&&code.includes('alarm*.06;'))
 }
 quiet.dispose()
 console.log(lite?'lite':'high',{samples:count*animals.length,reverse,maxAngle,minSame,minGap,obscured})
}
