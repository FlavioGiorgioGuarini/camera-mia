import assert from 'node:assert/strict'
import {PerspectiveCamera,Vector3} from 'three'
import {viewport} from '../src/lib/crossing/viewport.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {fragments} from '../src/lib/crossing/theatre-map.ts'

const dialogue=[['alarm',2],['alarm',11],['alarm',15],['alarm',26],['alarm',36],
 ['incident',1],['incident',16],['incident',22],['incident',30],['resolve',2]]
const shots=dialogue.concat(fragments.map((_,i)=>['montage',(i+.5)*.35]))
const lens=viewport()
let count=0
for(const [width,height,fov] of [[393,852,79],[852,393,68],[659,660,79],[660,659,68]]){
 const camera=lens.create(height,width)
 assert.notEqual(camera.fov,fov)
 for(const zoom of [1,1.62]){
  camera.zoom=zoom
  lens.resize(camera,width,height)
  const fresh=new PerspectiveCamera(fov,width/height,.04,350)
  fresh.zoom=zoom
  fresh.updateProjectionMatrix()
  assert.equal(camera.fov,fov)
  assert.equal(camera.zoom,zoom)
  assert(camera.projectionMatrix.equals(fresh.projectionMatrix))
  assert(camera.projectionMatrixInverse.equals(fresh.projectionMatrixInverse))
  for(const reduced of [false,true])for(const [phase,t] of shots){
   theatreCamera({camera,reduced},phase,t)
   theatreCamera({camera:fresh,reduced},phase,t)
   lens.afterTick(camera)
   assert(camera.position.equals(fresh.position))
   assert(camera.quaternion.equals(fresh.quaternion))
   assert(camera.projectionMatrix.equals(fresh.projectionMatrix))
   count++
  }
  if(width===393&&zoom===1){
   theatreCamera({camera,reduced:false},'alarm',2)
   camera.updateMatrixWorld()
   const point=new Vector3(.32,0,-1).applyMatrix4(camera.matrixWorld)
   assert(Math.abs(point.project(camera).x-.842)<.001)
  }
  lens.resize(camera,height,width)
 }
}

// Shots save their own field, sometimes equal to the *new* viewport's
// default. Neither a second resize nor a zoom should consume this override.
for(const field of [37,54,71.25,79]){
 const camera=lens.create(852,393),saved=camera.fov
 camera.fov=field
 camera.near=.18
 camera.far=2450
 camera.zoom=1.28
 lens.resize(camera,393,852)
 lens.resize(camera,393,780)
 lens.afterTick(camera)
 assert.equal(camera.fov,field)
 assert.equal(camera.aspect,393/780)
 assert.equal(camera.zoom,1.28)
 assert.equal(camera.near,.18)
 assert.equal(camera.far,2450)
 camera.fov=saved
 camera.updateProjectionMatrix()
 lens.afterTick(camera)
 assert.equal(camera.fov,79)
 const projection=camera.projectionMatrix.clone()
 camera.updateProjectionMatrix()
 assert(camera.projectionMatrix.equals(projection))
 camera.updateProjectionMatrix=()=>assert.fail('unnecessary projection rebuild')
 lens.afterTick(camera)
}

// An off-axis view owns its projection even at exactly the gameplay field.
const camera=lens.create(393,852)
camera.setViewOffset(393,852,0,9,393,852)
lens.resize(camera,852,393)
lens.afterTick(camera)
assert.equal(camera.fov,79)
assert.equal(camera.view.offsetY,9)
camera.clearViewOffset()
lens.afterTick(camera)
assert.equal(camera.fov,68)
console.log(count+' theatre shots match a fresh viewport, zoom and temporary lenses preserved')
