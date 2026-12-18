import assert from 'node:assert/strict'
import * as T from 'three'
import {powertrain} from '../src/lib/crossing/rome-powertrain.ts'

for(const cylinders of [3,4,6,8,10,12,14,16]){
 const motor=powertrain(cylinders,cylinders>=8)
 const parts=motor.children
 const box=new T.Box3().setFromObject(motor)
 const dimensions=box.getSize(new T.Vector3())
 assert(box.getCenter(new T.Vector3()).length()<1e-5)
 assert(dimensions.z>.62&&dimensions.z<.93&&dimensions.y<.71)
 assert(parts.length<=120&&new Set(parts.map(p=>p.name)).size===parts.length)
 for(const name of ['Connecting rod','Cylinder liner','Valves','Piston'])
  assert.equal(parts.filter(p=>p.name.startsWith(name)).length,cylinders)
 let triangles=0
 for(const part of parts){
  assert(part.isMesh&&part.material.vertexColors)
  const g=part.geometry
  for(const a of Object.values(g.attributes))assert(a.array.every(Number.isFinite))
  const direction=part.userData.explode
  assert(direction instanceof T.Vector3&&direction.length()>.01)
  part.position.add(direction)
  triangles+=g.index.count/3
 }
 const open=new T.Box3().setFromObject(motor)
 assert(open.containsBox(box))
 assert(triangles<80000)
 console.log('Redline',cylinders,parts.length,'assemblies',triangles,'triangles')
}
