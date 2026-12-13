import {strict as assert} from 'node:assert'
import {Box3,Group,Raycaster,Vector3} from 'three'
import {nearfields} from '../src/lib/nearfield.ts'
import {drawCut,segments} from '../src/lib/foil.ts'

const previous=globalThis.document
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {getContext:()=>({fillText(){},fillRect(){},strokeRect(){}})}
}}
try{
 for(const lite of [true,false]){
  const pair=new Group()
  const {cabinets,cones,update}=nearfields(pair,lite)
  assert.equal(cabinets.length,2)
  for(const cabinet of cabinets){
   cabinet.rotation.y=0
   const bounds=new Box3().setFromObject(cabinet,true)
   const size=bounds.getSize(new Vector3())
   assert(Math.abs(size.x-.2)<.0001&&Math.abs(size.y-.337)<.0001&&Math.abs(size.z-.28)<.001)
   assert(Math.abs(.3575+bounds.min.y-.189)<.0001)
   const front=(x,y)=>new Raycaster(new Vector3(cabinet.position.x+x,y,.31),new Vector3(0,0,-1)).intersectObject(cabinet,true)[0]
   assert.equal(front(0,-.034).object.name,'diaphragm')
   assert(front(0,.098).point.z<.11)
   assert(front(0,.0618).point.z>.136)
   for(const x of [-.06,.06])assert(front(x,-.142).point.z<.1)
  }
  for(const channel of [0,1]){
   const side=channel?'right':'left'
   update(.016,channel?[0,1]:[1,0],false,side)
   const z=cones[channel].position.z
   assert(z>0&&z<=.0036)
   assert.equal(cones[1-channel].position.z,0)
   assert.equal(cabinets[channel].getObjectByName('surround').morphTargetInfluences[0],z/.0036)
   assert.equal(cabinets[1-channel].getObjectByName('lamp').material.color.getHex(),0xf88538)
   update(.016,[1,1],true)
   assert(cones.every(c=>c.position.z===0))
  }
 }
}finally{
 if(previous)globalThis.document=previous
 else delete globalThis.document
}

// A stopped take and its shorter snapshot must engrave identical ticks.
function impression(cut,length){
 const marks=[]
 const ctx={save(){},restore(){},rotate(){},moveTo(){},beginPath(){},stroke(){},arc(){},
  lineTo(x,y){assert(Number.isFinite(y));marks.push(y)}}
 drawCut(ctx,'lilac',cut,length)
 return marks
}
const cut=Float32Array.from({length:segments},(_,i)=>i/segments)
for(const n of [0,1,69,segments]){
 const marks=impression(cut,n)
 assert.equal(marks.length,n?segments:0)
 assert.deepEqual(marks,impression(cut.slice(0,n)))
 if(n&&n<segments)assert.equal(marks[n],-116)
}
console.log('Stereo monitors, cabinet apertures, independent drivers and vinyl impressions passed')
