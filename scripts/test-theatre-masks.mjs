import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreVisions} from '../src/lib/crossing/theatre-visions.ts'
import {articulation,theatreCues} from '../src/lib/crossing/theatre-cues.ts'

const pen={translate(){},scale(){},save(){},rotate(){},fillText(){},restore(){},fillRect(){}}
globalThis.document={createElement(){return {getContext:()=>pen}}}
globalThis.fetch=async()=>({ok:false})
const cueAt=theatreCues(),found=new Set()
const m=new T.Matrix4(),v=new T.Vector3(),w=new T.Vector3()
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),tick=theatreVisions(scene,high,reduced)
 const get=name=>scene.getObjectByName('IX · '+name)
 const parts=['Spalle','Polsi','Palmi','Falangi','Cosce','Gambali','Stivali'].map(get)
 const [shoulders,arms,hands,digits,thighs,shins,boots]=parts
 assert.equal(digits.count,56)
 for(const mesh of parts){
  assert(mesh.isInstancedMesh)
  for(const name of ['position','normal','color'])assert(mesh.geometry.attributes[name].array.every(Number.isFinite))
 }
 function sample(age){
  const cue=cueAt('alarm',age)
  tick('alarm',age,found,0,0,10000,cue,articulation(cue,age))
  scene.updateMatrixWorld(true)
 }
 function snapshot(){
  return parts.flatMap(p=>Array.from(p.instanceMatrix.array))
 }
 function point(mesh,i,y,result){
  mesh.getMatrixAt(i,m)
  return result.set(0,y,0).applyMatrix4(m)
 }
 const fixed=[0,3]
 sample(13.5)
 const rest=snapshot(),support=fixed.map(i=>point(boots,i,0,new T.Vector3()))
 sample(14.53)
 const first=snapshot()
 let maxLift=0
 for(let k=0;k<710;k++){
  sample(13.5+k/25)
  for(let i=0;i<4;i++){
   for(const [a,b,y] of [[thighs,shins,-.432],[shins,boots,-.432],[shoulders,arms,-.292],[arms,hands,-.248]]){
    assert(point(a,i,y,v).distanceTo(point(b,i,0,w))<1e-5)
   }
   for(let j=0;j<14;j++){
    const digit=14*i+j
    if([2,5,8,11,13].includes(j))continue
    assert(point(digits,digit,-1,v).distanceTo(point(digits,digit+1,0,w))<1e-5)
   }
   const ankle=point(boots,i,0,v)
   maxLift=Math.max(maxLift,ankle.y-.12)
   if(fixed.includes(i))assert(ankle.distanceTo(support[fixed.indexOf(i)])<1e-6)
   const pos=boots.geometry.attributes.position
   for(let j=0;j<pos.count;j++)assert(w.fromBufferAttribute(pos,j).applyMatrix4(m).y>=-1e-6)
  }
 }
 sample(14.53)
 assert.deepEqual(snapshot(),first)
 if(reduced){
  assert.deepEqual(first,rest)
  assert.equal(boots.instanceMatrix.version,1)
  assert(maxLift<1e-6)
 }else{
  assert.notDeepEqual(first,rest)
  assert(maxLift>.069)
 }
 console.log('PASS · articulated masks, 710 samples, grounded feet, fingers, rewind and comfort',{high,reduced})
}
