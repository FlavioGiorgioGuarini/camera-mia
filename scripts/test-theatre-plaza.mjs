import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {theatrePlaza} from '../src/lib/crossing/theatre-plaza.ts'
import {viewport} from '../src/lib/crossing/viewport.ts'

for(const high of [false,true]){
 const root=new T.Group(),daylight={value:0}
 theatrePlaza(root,high,daylight)
 const group=root.getObjectByName('IX · Piazza')
 const sky=group.getObjectByName('IX · Notturno').material,floor=group.getObjectByName('IX · Basole')
 const {moon,lunar,radius}=sky.uniforms,stone=floor.material
 const apron=stone.uniforms.apron.value
 assert.equal(stone.uniforms.moon.value,moon.value)
 const surface=sky.fragmentShader.indexOf('texture2D(lunar')
 assert(surface>=0&&surface<sky.fragmentShader.indexOf('night=mix(night,vapour'))
 assert(stone.fragmentShader.includes('offset=p-eye-path*mirror'))
 assert(stone.fragmentShader.includes('if(night>0.)'))
 assert.equal(lunar.value.format,T.RedFormat)
 const {width:n,data}=lunar.value.image,disc=[]
 for(let j=0;j<n;j++)for(let i=0;i<n;i++){
  if(Math.hypot((i+.5)*2/n-1,(j+.5)*2/n-1)<.9)disc.push(data[j*n+i])
 }
 disc.sort((a,b)=>a-b)
 const low=disc[Math.floor(.05*disc.length)],bright=disc[Math.floor(.95*disc.length)]
 assert(bright-low>90&&bright<250,'flat lunar plate')

 let triangles=0,textures=0
 const phases=[],lights=[]
 for(const m of group.children){
  const g=m.geometry,mat=m.material
  triangles+=(g.index?.count??g.attributes.position.count)/3*(m.count??1)
  textures+=mat.map?.image?.data?.byteLength??0
  for(const entry of Object.values(mat.uniforms??{}))textures+=entry.value?.image?.data?.byteLength??0
  const shader=mat.isShaderMaterial?mat:{...T.ShaderLib.basic,uniforms:{}}
  if(mat.isMeshBasicMaterial)mat.onBeforeCompile(shader,{})
  if(shader.uniforms.daylight)phases.push(shader.uniforms.daylight)
  if(mat.blending===T.AdditiveBlending)for(let i=0;i<m.count;i++){
   const matrix=new T.Matrix4();m.getMatrixAt(i,matrix)
   const pos=new T.Vector3().setFromMatrixPosition(matrix)
   if(Math.abs(pos.y-apron.w)<.001)lights.push(pos.setZ(pos.z-.125))
  }
 }
 assert.equal(group.children.length,9)
 assert(triangles<=(high?68836:44044))
 assert(textures<=(high?36864:33792))
 assert.equal(lights.length,8)
 assert.equal(phases.length,5)
 assert(phases.every(u=>u===daylight))

 // Compare projected centres with the virtual image of each of the
 // eight fixtures, before any roughness broadening or surface occlusion.
 const camera=viewport().create(1200,762),floorY=floor.position.y
 const pixels=(a,b)=>Math.hypot((a.x-b.x)*600,(a.y-b.y)*381)
 let maxError=0,legacyError=0,probes=0
 for(const reduced of [false,true])for(const time of [0,.5,1,1.5,2]){
  theatreCamera({camera,reduced},'arrival',time,null)
  camera.updateMatrixWorld()
  const eye=camera.position
  const center=eye.clone().add(moon.value)
  const east=moon.value.clone().cross(camera.up).normalize()
  const extent=center.clone().addScaledVector(east,radius.value)
  assert(pixels(center.project(camera),extent.project(camera))>12)
  for(const lamp of lights){
   const virtual=lamp.clone();virtual.y=2*floorY-lamp.y
   const ray=new T.Ray(eye,virtual.clone().sub(eye).normalize())
   const hit=ray.intersectPlane(new T.Plane(camera.up,-floorY),new T.Vector3())
   const dz=apron.z-eye.z,t=(hit.z-eye.z)*dz/(dz*dz+.01)
   const guessed=eye.x+(hit.x-eye.x)/T.MathUtils.clamp(t,.04,1)
   const bay=T.MathUtils.clamp(Math.round((Math.abs(guessed)-apron.x)/apron.y),0,3)
   const lampX=Math.sign(guessed)*(apron.x+apron.y*bay)
   const mirror=(eye.y-floorY)/(eye.y+apron.w-2*floorY)
   const projected=eye.clone().lerp(new T.Vector3(lampX,floorY,apron.z),mirror)
   projected.y=floorY
   // The previous streak was centred at fixed z=36, ignoring the eye.
   const ideal=virtual.project(camera)
   legacyError+=pixels(new T.Vector3(lamp.x,floorY,36).project(camera),ideal)
   maxError=Math.max(maxError,pixels(projected.project(camera),ideal))
   probes++
  }
 }
 assert(maxError<.001,'reflection drifts from its fixture')
 console.log('PASS IX plaza',{high,triangles,textures,low,bright,probes,
  previousMeanPx:+(legacyError/probes).toFixed(2),maxErrorPx:maxError.toExponential(2)})
}
