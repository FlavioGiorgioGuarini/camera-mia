import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
import {quarter,codaStart} from '../src/lib/crossing/theatre-score.ts'

const matrix=(mesh,i)=>{
 const m=new T.Matrix4()
 mesh.getMatrixAt(i,m)
 return m
}
const at=(m,x,y,z)=>new T.Vector3(x,y,z).applyMatrix4(m)
const material=new T.MeshBasicMaterial({side:T.DoubleSide})
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,1))
const mm=x=>+(1000*x).toFixed(5)
// Beat, MIDI, course from left to right, finger from index to little finger.
const notes=[
 [[5.5,55,1,3],[6,53,1,2],[7,52,1,1],[10,49,2,3],[11,48,2,3],
  [12,46,2,2],[13.75,48,2,3],[22,38,3,1]],
 [[12,77,0,0],[15,74,1,2],[16,73,1,1]]
]
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const get=name=>scene.getObjectByName(name)
 const instruments=get('Archi · tavola armonica'),grips=get('Violoncello · pollice')
 const tips=get('Violoncello · dita'),strings=get('Archi · corde'),cuffs=get('Polsini')
 const neck=new T.Mesh(instruments.geometry,material),thumb=new T.Mesh(grips.geometry,material)
 const pad=new T.Mesh(tips.geometry,material),wire=new T.Mesh(strings.geometry,material)
 const play=beat=>beat<20?render(beat*quarter,'concert',beat*quarter,true):render(0,'resolve',codaStart+(beat-20)*quarter,true)
 let thumbGap=0,tipGap=0,bite=0,heelGap=0,probes=0
 const bend=[0,0],n=high?12:7,rootRay=new T.Raycaster()
 // Measure the rendered cuff against the actual wrist and knuckle
 // sections. Positions include the pose selected for this chair.
 function checkWrist(j){
  const palm=matrix(grips,j),sleeve=matrix(cuffs,j*2+1)
  grips.getMorphAt(j,thumb)
  const centre=row=>{
   const v=new T.Vector3(),sum=new T.Vector3()
   for(let i=0;i<n;i++)sum.add(thumb.getVertexPosition(row*n+i,v))
   return sum.divideScalar(n).applyMatrix4(palm)
  }
  const heel=centre(0),edge=at(sleeve,0,.5,0)
  const axis=edge.clone().sub(at(sleeve,0,-.5,0))
  assert(axis.length()>.30&&axis.length()<.32,'forearm stretch')
  heelGap=Math.max(heelGap,heel.distanceTo(edge))
  bend[j]=Math.max(bend[j],T.MathUtils.radToDeg(axis.angleTo(centre(3).sub(heel))))
  thumb.matrixWorld.copy(palm)
  rootRay.ray.direction.set(0,0,-1).transformDirection(palm)
  for(let i=0;i<4;i++){
   // The base of each finger must start under the surface of the palm.
   const base=at(matrix(tips,j*4+i),.064,0,-.006)
   rootRay.ray.origin.copy(base).addScaledVector(rootRay.ray.direction,-.05)
   const skin=rootRay.intersectObject(thumb,false)[0]
   assert(skin&&skin.distance<.05,'detached finger '+i+' on desk '+j)
  }
 }
 function grip(j,detail=false){
  checkWrist(j)
  const mount=matrix(instruments,j),scale=new T.Vector3().setFromMatrixScale(mount).x
  const palm=matrix(grips,j),local=mount.invert().multiply(palm)
  thumb.matrixWorld.copy(local)
  const y=local.elements[13]
  // Trace the actual two surfaces. A centred support point alone would
  // miss a thumb that passes through the side of the maple neck.
  for(const x of detail?[-.01,-.005,0,.005,.01]:[0]){
   ray.ray.origin.set(x,y,-.35)
   const top=ray.intersectObject(thumb,false).at(-1)
   const back=ray.intersectObject(neck,false)[0]
   assert(top&&back)
   const distance=(back.point.z-top.point.z)*scale
   if(x===0)thumbGap=Math.max(thumbGap,Math.abs(distance))
   bite=Math.max(bite,-distance)
   probes++
  }
 }
 for(let tick=32;tick<=199;tick++){
  const beat=tick/8
  play(beat)
  grip(0)
  if(beat>=12)grip(1)
 }
 for(const j of [0,1])for(const [beat,midi,course,finger] of notes[j]){
  play(beat+.06)
  grip(j,true)
  const mount=matrix(instruments,j),scale=new T.Vector3().setFromMatrixScale(mount).x
  mount.invert()
  wire.matrixWorld.multiplyMatrices(mount,matrix(strings,j*8+2*course))
  pad.matrixWorld.multiplyMatrices(mount,matrix(tips,j*4+finger))
  // Approach 10 microns short of the split to avoid the seam between
  // the two open-ended wire segments. Inspect the skin, not its pivot.
  const length=new T.Vector3().setFromMatrixScale(wire.matrixWorld).y
  const p=at(wire.matrixWorld,0,.5-.00001/length,0)
  ray.ray.origin.set(p.x,p.y,p.z-.03)
  const skin=ray.intersectObject(pad,false)[0],crown=ray.intersectObject(wire,false).at(-1)
  assert(skin&&crown,'missing contact on MIDI '+midi)
  const gap=Math.abs(skin.point.z-crown.point.z)*scale
  assert(gap<.000015,'gap on MIDI '+midi+' = '+mm(gap)+' mm')
  tipGap=Math.max(tipGap,gap)
 }
 const upload=grips.morphTexture.version
 for(const phase of ['alarm','incident','resolve']){
  for(let t=0;t<14;t+=.25){
   render(15,phase,t,true)
   checkWrist(0);checkWrist(1)
  }
 }
 render(0,'concert',0,false)
 assert.equal(grips.count,0)
 play(13)
 assert.equal(grips.morphTexture.version,upload,'fixed wrist shapes uploaded again')
 assert.equal(grips.count,grips.instanceMatrix.count)
 assert(thumbGap<.000005&&bite<.000005&&heelGap<.00151)
 assert(bend.every(angle=>angle<30),'wrist angles '+bend)
 if(!reduced){
  const camera=new T.PerspectiveCamera(54,1200/762,.01,100)
  for(const [t,i] of [[4.17,3],[4.545,2],[5.295,1],[11.31,6]]){
   play(t/quarter);scene.updateMatrixWorld(true)
   theatreCamera({camera,reduced},'concert',t)
   camera.updateMatrixWorld(true)
   const target=at(matrix(tips,i),.012,0,.019)
   const sight=new T.Raycaster(camera.position,target.clone().sub(camera.position).normalize())
   const visible=sight.intersectObject(scene,true).find(hit=>{
    for(let o=hit.object;o;o=o.parent)if(!o.visible)return false
    return true
   })
   assert(visible?.object===tips&&visible.instanceId===i,'occluded playing finger at '+t)
  }
 }
 console.log(JSON.stringify({high,reduced,probes,thumbMm:mm(thumbGap),padMm:mm(tipGap),biteMm:mm(bite),heelMm:mm(heelGap),bend:bend.map(a=>+a.toFixed(2))}))
}
