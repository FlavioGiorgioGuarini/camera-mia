import assert from 'node:assert/strict'
import * as T from 'three'
import {orrery} from '../src/lib/crossing/ferry-orrery.ts'

for(const high of [false,true]){
 const root=new T.Group(),head=new T.Group(),material=new T.MeshStandardMaterial()
 root.add(head)
 const tick=orrery(root,head,material,material,high)
 const veil=root.getObjectByName('Ferry · Veil')
 const resonator=root.getObjectByName('Ferry · Resonator')
 const cloth=veil.geometry
 assert.equal(head.children.length,5)
 assert.equal(veil.material.forceSinglePass,true)
 assert(veil.material.map.generateMipmaps)
 assert.equal(veil.material.map.repeat.x*3,84)
 let tris=0,meshes=0
 const bands=[]
 root.traverse(m=>{
  if(!m.isMesh)return
  meshes++
  tris+=m.geometry.index.count/3*(m.isInstancedMesh?m.count:1)
  if(m.isInstancedMesh)for(let i=0;i<m.count;i++){
   const matrix=new T.Matrix4()
   m.getMatrixAt(i,matrix)
   assert(matrix.determinant()>0)
   bands.push(matrix.elements[13])
  }
 })
 assert.equal(bands.length,9)
 bands.sort((a,b)=>b-a).forEach((y,i)=>assert(Math.abs(y+.214+.035*i)<1e-6))
 assert(meshes<=8&&tris<=(high?10500:6000))

 const n=cloth.parameters.widthSegments,rows=cloth.parameters.heightSegments
 const pos=cloth.getAttribute('position')
 for(const attr of [pos,...cloth.morphAttributes.position]){
  assert(attr.array.every(Number.isFinite))
  for(let j=0;j<=rows;j++){
   const i=j*(n+1)
   assert.deepEqual(new T.Vector3().fromBufferAttribute(attr,i),new T.Vector3().fromBufferAttribute(attr,i+n))
  }
  if(attr!==pos)for(let i=0;i<=n;i++)assert.equal(new T.Vector3().fromBufferAttribute(attr,i).length(),0)
 }
 const pose=(t,motion,voice=0)=>{
  tick(t,motion,voice)
  return [...head.children.flatMap(m=>[m.rotation.x,m.rotation.y,m.rotation.z]),...veil.morphTargetInfluences]
 }
 const start=pose(0,1)
 const rest=pose(0,0)
 const quiet=resonator.material.opacity
 const point=new T.Vector3()
 for(let j=0;j<=156;j++){
  const t=j/2
  assert(pose(t,0).every((v,i)=>v===rest[i]))
  const full=pose(t,1),reduced=pose(t,.14,1)
  assert(resonator.material.opacity>quiet)
  reduced.forEach((v,i)=>assert(Math.abs(v-rest[i]-.14*(full[i]-rest[i]))<1e-8))
  for(let i=0;i<=n;i++){
   veil.getVertexPosition(i,point)
   assert(point.distanceTo(new T.Vector3().fromBufferAttribute(pos,i))<1e-7)
  }
 }
 assert.deepEqual(pose(0,1),start)
 assert.equal(resonator.material.opacity,quiet)
 console.log('PASS · ferry orrery, seam, anchored cloth, voice, rewind, reduced motion', {high,meshes,tris})
}
