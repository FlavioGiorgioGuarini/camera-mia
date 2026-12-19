import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'
import {stringX,stringZ,actionAt,wireRadius} from '../src/lib/crossing/theatre-instruments.ts'
import {quarter,codaStart} from '../src/lib/crossing/theatre-score.ts'

const matrix=(mesh,i)=>{
 const m=new T.Matrix4()
 mesh.getMatrixAt(i,m)
 assert(m.determinant()>0)
 return m
}
const at=(m,x=0,y=0,z=0)=>new T.Vector3(x,y,z).applyMatrix4(m)
const distance=(a,b)=>a.distanceTo(b)
const zero=new T.Vector3()
const notes=[
 [[4,57],[5.5,55],[6,53],[7,52],[8,50],[10,49],[11,48],[12,46],[13.75,48],[14,50],[16,45],[20,45],[22,38]],
 [[12,77],[14,76],[15,74],[16,73],[18,76],[22,69]]
]
let maxHair=0,maxFinger=0,maxHeel=0,maxSpeed=0,poses=0
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const get=name=>scene.getObjectByName(name)
 const instruments=get('Archi · tavola armonica'),strings=get('Archi · corde')
 const bows=get('Archetti'),frogs=get('Violoncello · presa'),stops=get('Violoncello · dita'),sleeves=get('Polsini')
 assert.equal(strings.instanceMatrix.count,16)
 assert(strings.geometry.index.count*16/3<=160)
 let maxRoll=0
 function pose(beat){
  if(beat<20)render(beat*quarter,'concert',beat*quarter,true)
  else render(0,'resolve',codaStart+(beat-20)*quarter,true)
  assert.equal(strings.count,16)
  poses++
 }
 function check(j,midi){
  const inv=matrix(instruments,j).invert(),bow=matrix(bows,j),grip=matrix(frogs,j)
  // The heel follows the cuff, even while the bow pivots in the fingers.
  const heel=at(grip,-.031,.043,-.021)
  maxHeel=Math.max(maxHeel,distance(heel,at(matrix(sleeves,j*2),0,.5)))
  assert(distance(at(bow,0,0,.019),at(grip,0,0,.019))<.000005)
  const angle=new T.Quaternion().setFromRotationMatrix(bow.clone().invert().multiply(grip)).angleTo(new T.Quaternion())
  maxRoll=Math.max(maxRoll,angle)
  const hair=inv.clone().multiply(bow)
  const ray=new T.Ray(at(hair,0,0,-.0033),new T.Vector3(1,0,0).transformDirection(hair))
  const top=j===0?57:76
  const key=midi===undefined?-1:Math.max(0,Math.ceil((top-midi)/7)),half=midi===undefined?0:midi-(top-7*key)
  let pressed=0,min=Infinity
  for(let i=0;i<4;i++){
   const k=j*8+2*i,s=(2*i-3)/3
   const first=inv.clone().multiply(matrix(strings,k)),second=inv.clone().multiply(matrix(strings,k+1))
   const bridge=at(first,0,-.5),split=at(first,0,.5),nut=at(second,0,.5)
   assert(distance(bridge,new T.Vector3(s*.0245,-.064,stringZ(-.064,s)))<.000006)
   assert(distance(nut,new T.Vector3(s*.0245*.69,.614,.098))<.000006)
   assert(distance(split,at(second,0,-.5))<.000006)
   assert(Math.abs(split.x-stringX(split.y,s))<.000006)
   const gap=Math.sqrt(ray.distanceSqToSegment(bridge,split))
   min=Math.min(min,gap)
   if(i===key)assert(Math.abs(gap-wireRadius)<.00015,'the played string must meet the hair')
   const depth=stringZ(split.y,s)-split.z
   assert(depth>-.000006&&depth<=actionAt(split.y)+.000006)
   if(depth<.000006)continue
   pressed++
   if(midi===undefined)continue
   assert.equal(i,key)
   assert(Math.abs(depth-actionAt(split.y))<.000006)
   assert(Math.abs(split.y-(.678*2**(-half/12)-.064))<.0021)
   const tip=split.clone();tip.z+=wireRadius
   let gapToFinger=Infinity
   for(let f=0;f<4;f++){
    const centre=zero.clone().applyMatrix4(matrix(stops,4*j+f)).applyMatrix4(inv)
    gapToFinger=Math.min(gapToFinger,distance(tip,centre))
   }
   maxFinger=Math.max(maxFinger,gapToFinger)
  }
  maxHair=Math.max(maxHair,Math.abs(min-wireRadius))
  assert(pressed<=1)
  if(midi!==undefined)assert.equal(pressed,Number(half!==0))
 }
 // Hold each sounded note, then scrub through every string crossing.
 for(const j of [0,1])for(const [beat,midi] of notes[j]){
  pose(beat+.06)
  check(j,midi)
 }
 for(let frame=4*24;frame<20*24;frame++){
  pose(frame/24)
  check(0)
  if(frame>=12*24)check(1)
 }
 // The pickup used to jerk the cello thumb through a shift in two frames.
 if(!reduced){
  let prior
  for(let i=10*120;i<11*120;i++){
   pose(i/(120*quarter))
   const here=at(matrix(get('Violoncello · pollice'),0))
   if(prior)maxSpeed=Math.max(maxSpeed,distance(here,prior)*120)
   prior=here
  }
 }
 assert(maxRoll>(reduced?.03:.13)&&maxRoll<(reduced?.041:.151))
 pose(14.4)
 const reference=strings.instanceMatrix.array.slice()
 render(0,'tour',0,false)
 assert.equal(strings.count,8)
 pose(14.4)
 assert.deepEqual(strings.instanceMatrix.array,reference)
}
assert(maxSpeed>1&&maxSpeed<1.4)
assert(maxHeel<.00151)
assert(maxHair<.00003)
assert(maxFinger<.000006)
console.log('PASS ·',poses,'poses, cello and violin, lite/high, full/reduced, seek, coda and tour')
console.log('Cello shift · peak at 120 Hz',maxSpeed.toFixed(3))
console.log('Max deviations (mm) · hair',Math.round(maxHair*1e6)/1000,'finger',Math.round(maxFinger*1e6)/1000,'cuff overlap',Math.round(maxHeel*1e6)/1000)
