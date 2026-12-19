import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'

for(const high of [false,true]){
 const scene=new T.Scene(),audience=theatreAudience(scene,high)
 const row=scene.getObjectByName('I dodici')
 const heads=row.children.filter(m=>m.name.startsWith('IX · Volto '))
 assert.equal(heads.length,6)
 const jackets=scene.getObjectByName('IX · Lettori')
 const shirt=jackets.material
 const shader={...T.ShaderLib.standard,uniforms:{}}
 shirt.onBeforeCompile(shader)
 const opening=shader.uniforms.opening
 const channels=[jackets,...heads]
 for(const m of channels){
  assert.equal(m.material,shirt)
  const {weave,position}=m.geometry.attributes
  assert.equal(weave.count,position.count)
  if(m===jackets)assert(weave.array.every(n=>n<0))
  else{
   assert(weave.array.some(n=>n>0))
   for(let i=0;i<position.count;i++){
    if(position.getZ(i)>.025)assert.equal(weave.getX(i),0)
   }
  }
 }
 let peak=0,batches=0
 const frame=(phase,t,expected)=>{
  audience(phase,t,false,t)
  const jobs=row.children.filter(m=>m.visible&&m.isMesh&&m.count!==0)
  for(const mesh of jobs)if(mesh.isInstancedMesh)assert(mesh.count<=mesh.instanceMatrix.count,'instance buffer overflow')
  peak=Math.max(peak,jobs.reduce((sum,m)=>sum+(m.count??1)*m.geometry.index.count/3,0))
  batches=Math.max(batches,jobs.length)
  assert.equal(jackets.count,expected)
  assert.equal(heads.reduce((sum,m)=>sum+m.count,0),expected)
  assert.equal(heads[1].count,1,'only one speaking patron')
 }
 frame('concert',2,12)
 assert.equal(opening.value,0)
 frame('incident',.5,12)
 assert(opening.value>0&&opening.value<1)
 frame('incident',4,12)
 assert.equal(opening.value,1)
 frame('incident',8,10)
 frame('search',0,10)
 assert.equal(opening.value,1)
 frame('resolve',2,10)
 assert(opening.value>0&&opening.value<1)
 frame('won',0,10)
 assert.equal(opening.value,0)
 assert(batches<=16)
 assert(peak<(high?90000:52000))
 console.log('PASS ·',high?'high':'lite',{batches,peak})
}
