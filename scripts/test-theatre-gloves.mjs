import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreVisions} from '../src/lib/crossing/theatre-visions.ts'
import {articulation,theatreCues} from '../src/lib/crossing/theatre-cues.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'

const pen={translate(){},scale(){},save(){},rotate(){},fillText(){},restore(){},fillRect(){}}
globalThis.document={createElement(){return {getContext:()=>pen}}}
globalThis.fetch=async()=>({ok:false})
const cueAt=theatreCues(),found=new Set()
const camera=new T.PerspectiveCamera(68,16/9,.04,350)
const vector=()=>new T.Vector3(),m=new T.Matrix4()

// Trace each seam from the wrist to its knuckle. The back of the cord
// must enter the leather, even on the coarser mobile section.
function leather(g){
 const cast=new T.Mesh(g,new T.MeshBasicMaterial({side:T.DoubleSide})),ray=new T.Raycaster()
 const p=vector(),v=new T.Vector3(0,0,1),tint=new T.Color()
 let buried=0,worst=-1,probes=0
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.021
  const path=new T.CatmullRomCurve3([[x*.64,-.021,-.025],[x,-.053,-.023],[x,-.074,-.015]].map(a=>vector().fromArray(a)))
  for(let j=1;j<106;j++){
   ray.set(path.getPointAt(j/106,p).setZ(-.08),v)
   const hits=ray.intersectObject(cast,false)
   const cord=h=>tint.fromBufferAttribute(g.attributes.color,h.face.a).getHex()===0x777785
   const seam=hits.filter(cord),body=hits.find(h=>!cord(h))
   if(seam.length<2||!body)continue
   probes++
   worst=Math.max(worst,body.distance-seam.at(-1).distance)
   if(seam[0].distance>body.distance)buried++
  }
 }
 assert(probes>=400&&worst<.00001&&buried<probes*.3)
 return {probes,buried}
}

// Contact of the thumb with the folded middle finger. Probe the actual
// glove surfaces in both directions. The joints themselves stay apart.
function distance(g,hand){
 const {position}=g.geometry.attributes,idx=g.geometry.index
 const triangle=new T.Triangle(),nearest=vector()
 function points(i){
  g.getMatrixAt(14*hand+i,m)
  return Array.from({length:position.count},(_,k)=>vector().fromBufferAttribute(position,k).applyMatrix4(m))
 }
 const a=points(5),b=points(13)
 let gap=1
 for(const [surface,other] of [[a,b],[b,a]])for(let i=0;i<idx.count;i+=3){
  triangle.set(surface[idx.getX(i)],surface[idx.getX(i+1)],surface[idx.getX(i+2)])
  for(const p of other)gap=Math.min(gap,triangle.closestPointToPoint(p,nearest).distanceTo(p))
 }
 return gap
}

for(const high of [false,true]){
 const scene=new T.Scene(),tick=theatreVisions(scene,high,false)
 const palms=scene.getObjectByName('IX · Palmi'),digits=scene.getObjectByName('IX · Falangi')
 const seams=leather(palms.geometry)
 const triangles=[palms,digits].reduce((n,o)=>n+o.count*o.geometry.index.count/3,0)
 assert(triangles<=(high?8816:7456))
 function joint(hand,index,y){
  digits.getMatrixAt(14*hand+index,m)
  return vector().set(0,y,0).applyMatrix4(m).applyMatrix4(digits.matrixWorld)
 }
 let probes=0,aim=0,pinch=0,span=1,bottom=0,right=0,compact=0
 for(const [phase,start] of [['alarm',13.5],['alarm',24],['alarm',33],['incident',20]]){
  const cue=cueAt(phase,start),point=cue.speaker==='maskLeft',hand=point?1:2
  for(let k=60;k<=126;k++){
   const age=start+k/60
   tick(phase,age,found,0,0,9999,cue,articulation(cue,age))
   scene.updateMatrixWorld(true)
   theatreCamera({camera,reduced:false},phase,age,cue)
   const thumb=joint(hand,13,-1),middle=joint(hand,5,-1)
   if(point){
    const tip=joint(hand,2,-1),axis=tip.clone().sub(joint(hand,0,0))
    const angle=T.MathUtils.radToDeg(axis.angleTo(camera.position.clone().sub(tip)))
    if(start===13.5){
     camera.updateMatrixWorld()
     const projected=tip.clone().project(camera)
     bottom=Math.max(bottom,(1-projected.y)*.5)
     right=Math.max(right,Math.abs(projected.x))
     globalThis.innerHeight=375
     try{
      theatreCamera({camera,reduced:false},phase,age,cue)
      camera.updateMatrixWorld()
      compact=Math.max(compact,(1-tip.clone().project(camera).y)*.5)
     }finally{delete globalThis.innerHeight}
    }
    if(start===13.5)aim=Math.max(aim,angle)
    assert(angle<25)
    assert(Math.abs(thumb.distanceTo(middle)-.021)<.001)
    if(k%15===0)pinch=Math.max(pinch,distance(digits,hand))
   }else span=Math.min(span,thumb.distanceTo(middle))
   probes++
  }
 }
 assert(bottom<.64&&compact<.53&&right<.46,'index outside dialogue-safe crop')
 assert(aim<10&&pinch<.001&&span>.10&&probes===268)
 console.log({high,seams,triangles,probes,bottom,compact,aimDegrees:+aim.toFixed(2),padMm:+(pinch*1000).toFixed(2)})
}
