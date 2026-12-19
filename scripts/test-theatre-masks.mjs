import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreVisions} from '../src/lib/crossing/theatre-visions.ts'
import {articulation,theatreCues} from '../src/lib/crossing/theatre-cues.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'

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
 // Inspect both speakers through the actual close-up lenses. Sample the
 // spoken lines after the turn towards the camera and before release.
 const cameras=[new T.PerspectiveCamera(68,16/9,.04,350),new T.PerspectiveCamera(79,390/844,.04,350)]
 const nape=new T.Vector3(0,-.139,-.023),collar=new T.Vector3(0,1.581,-.023)
 const crown=new T.Vector3(0,-.038,0),grip=new T.Vector3(0,-.083,.042)
 const trim=[0xb7bdcf,0xd9ae6b,0x4d8993,0x985673].map(c=>new T.Color(c))
 const dye=new T.Color(),direction=new T.Vector3(),eye=new T.Vector3()
 let angle=0,probes=0,buried=0
 for(const [phase,start] of [['alarm',13.5],['alarm',24],['alarm',33],['incident',20]]){
  const cue=cueAt(phase,start),left=cue.speaker==='maskLeft'
  const figure=get(left?'Maschera sinistra':'Maschera destra'),bust=figure.children[0]
  const [coat,,,head,pendant]=bust.children
  const {color,position}=coat.geometry.attributes
  const bands=[[],[]]
  for(let j=0;j<position.count;j++){
   v.fromBufferAttribute(position,j)
   if(Math.abs(v.x)<.17||v.y<1.36||v.y>1.51)continue
   dye.fromBufferAttribute(color,j)
   if(trim.some(c=>Math.abs(dye.r-c.r)<1e-5))bands[v.x<0?0:1].push(j)
  }
  assert(bands.every(points=>points.length>25))
  for(let i=0;i<27;i++){
   const age=start+.7+i*(cue.end-start-1.42)/26
   tick(phase,age,found,0,0,9999,cue,articulation(cue,age))
   scene.updateMatrixWorld(true)
   assert(v.copy(nape).applyMatrix4(head.matrix).distanceTo(collar)<1e-6,'hood slipped off collar')
   hands.getMatrixAt(left?0:3,m)
   m.invert().multiply(figure.matrix).multiply(bust.matrix).multiply(pendant.matrix)
   assert(v.copy(crown).applyMatrix4(m).distanceTo(grip)<1e-5,'pendant lost its grip')
   head.getWorldPosition(eye);head.getWorldDirection(direction)
   for(const camera of cameras){
    theatreCamera({camera,reduced},phase,age,cue)
    angle=Math.max(angle,direction.angleTo(v.subVectors(camera.position,eye)))
   }
   for(const [arm,points] of bands.entries()){
    shoulders.getMatrixAt((left?0:2)+arm,m)
    m.invert().multiply(figure.matrix).multiply(bust.matrix)
    for(const j of points){
     v.fromBufferAttribute(position,j).applyMatrix4(m)
     if((v.x/.103)**2+(v.y/.087)**2+(v.z/.104)**2<1)buried++
     probes++
    }
   }
  }
 }
 assert(angle<8*Math.PI/180,'speaker looking past portrait lens')
 assert.equal(buried,0,'braid cuts through shoulder pad')
 console.log('PASS · articulated masks, 710 samples, feet, fingers, rewind and 216 sight lines',
  {high,reduced,degrees:+(angle*180/Math.PI).toFixed(2),buried,probes})
}
