import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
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
const bend=[0,0]
let maxPad=0,pads=0
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const get=name=>scene.getObjectByName(name)
 const instruments=get('Archi · tavola armonica'),strings=get('Archi · corde')
 const bows=get('Archetti'),frogs=get('Violoncello · presa'),stops=get('Violoncello · dita'),sleeves=get('Polsini')
 const surface=new T.MeshBasicMaterial({side:T.DoubleSide})
 const hand=new T.Mesh(frogs.geometry,surface),stick=new T.Mesh(bows.geometry,surface)
 const probe=new T.Raycaster(),v=new T.Vector3(),ring=high?16:8
 // Measure the actual deformed palm, not the target used by the IK.
 function centre(row){
  const c=new T.Vector3()
  for(let i=0;i<ring;i++)c.add(hand.getVertexPosition(row*ring+i,v))
  return c.multiplyScalar(1/ring)
 }
 function checkWrist(j,grip,bow){
  const sleeve=matrix(sleeves,j*2)
  frogs.getMorphAt(j,hand)
  const heel=centre(1).applyMatrix4(grip),palm=centre(5).applyMatrix4(grip)
  maxHeel=Math.max(maxHeel,distance(heel,at(sleeve,0,.5)))
  const axis=at(sleeve,0,.5).sub(at(sleeve,0,-.5))
  bend[j]=Math.max(bend[j],T.MathUtils.radToDeg(axis.angleTo(palm.sub(heel))))
  // Trace from inside the stick to each opposing pad. The little
  // finger balances above the stick on violin and wraps on cello.
  hand.matrixWorld.copy(bow).invert().multiply(grip)
  for(const [x,z,side] of [[53,18,-1],[30,11,-1],[8,11,-1],j?[-16,19,0]:[-14,18,-1],[37,10,1]]){
   probe.ray.origin.set(x*.001,0,z*.001)
   probe.ray.direction.set(0,side,side?0:1)
   const pad=probe.intersectObject(hand)[0],wood=probe.intersectObject(stick).at(-1)
   assert(pad&&wood,'missing finger or bow at '+x)
   maxPad=Math.max(maxPad,Math.abs(pad.distance-wood.distance))
   pads++
  }
 }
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
  checkWrist(j,grip,bow)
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
 // At the entry of the first violins the hand sweeps back towards
 // the left edge of the frame. Check both endpoints and the reversal.
 for(const [fov,aspect] of [[68,16/9],[68,768/1024],[79,390/844],[79,320/800]]){
  const camera=new T.PerspectiveCamera(fov,aspect,.04,350)
  let seat
  for(const time of [9,9.5,10,10.5,11,11.249]){
   pose(time/quarter)
   theatreCamera({camera,reduced},'concert',time)
   camera.updateMatrixWorld()
   if(reduced){
    seat??=camera.matrixWorld.clone()
    assert(camera.matrixWorld.equals(seat))
    continue
   }
   const face=at(matrix(get('Primo violino'),0),0,0,.098)
   const frog=at(matrix(frogs,1),.01,.018,.02)
   const scroll=at(matrix(instruments,1),0,.61,.09)
   for(const p of [face,frog,scroll]){
    const q=p.clone().project(camera)
    assert(Math.max(Math.abs(q.x),Math.abs(q.y))<.94&&Math.abs(q.z)<1,'first violin out of frame at '+time+' / '+aspect)
   }
   if(time===10.5||time===9){
    scene.updateMatrixWorld(true)
    for(const p of [face,frog]){
     probe.set(camera.position,p.clone().sub(camera.position).normalize())
     const hit=probe.intersectObject(scene,true).find(hit=>{
      for(let o=hit.object;o;o=o.parent)if(!o.visible)return false
      return true
     })
     assert(hit&&hit.point.distanceTo(p)<.05,'first violin obscured by '+hit?.object.name)
    }
   }
  }
 }
 for(const [phase,t] of [['alarm',11],['incident',31],['search',4],['resolve',11.4]]){
  render(15,phase,t,true)
  for(const j of [0,1])checkWrist(j,matrix(frogs,j),matrix(bows,j))
  const version=frogs.morphTexture.version
  render(15,phase,t,true)
  assert.equal(frogs.morphTexture.version,version,'unchanged hand upload')
 }
 pose(14.4)
 const reference=strings.instanceMatrix.array.slice()
 const fingers=frogs.morphTexture.image.data.slice()
 render(0,'tour',0,false)
 assert.equal(strings.count,8)
 pose(14.4)
 assert.deepEqual(strings.instanceMatrix.array,reference)
 assert.deepEqual(frogs.morphTexture.image.data,fingers)
}
console.log('Bow wrist degrees (cello, violin)',bend.map(n=>n.toFixed(2)),pads,'contacts, max gap mm',(maxPad*1000).toFixed(3))
assert(bend[0]<38&&bend[1]<22)
assert(maxPad<.001)
assert(maxSpeed>1&&maxSpeed<1.4)
assert(maxHeel<.00151)
assert(maxHair<.00003)
assert(maxFinger<.000006)
console.log('PASS ·',poses,'poses, cello and violin, lite/high, full/reduced, seek, coda and tour')
console.log('Cello shift · peak at 120 Hz',maxSpeed.toFixed(3))
console.log('Max deviations (mm) · hair',Math.round(maxHair*1e6)/1000,'finger',Math.round(maxFinger*1e6)/1000,'cuff overlap',Math.round(maxHeel*1e6)/1000)
