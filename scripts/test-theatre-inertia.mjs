import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreVisions} from '../src/lib/crossing/theatre-visions.ts'
import {articulation,theatreCues} from '../src/lib/crossing/theatre-cues.ts'
import {visor,visorGeometry} from '../src/lib/crossing/theatre-visor.ts'
const pen={translate(){},scale(){},save(){},rotate(){},fillText(){},restore(){},fillRect(){}}
globalThis.document={createElement(){return {getContext:()=>pen}}}
globalThis.fetch=async()=>({ok:false})
const cueAt=theatreCues(),found=new Set()
const v=(...p)=>new T.Vector3(...p),matrix=new T.Matrix4()
const lines=[['alarm',13.5],['alarm',24],['alarm',33],['incident',20]]
for(const high of [false,true]){
 const scene=new T.Scene(),tick=theatreVisions(scene,high,false),get=n=>scene.getObjectByName('IX · '+n)
 const boots=get('Stivali'),hips=get('Cosce'),knees=get('Gambali')
 function point(mesh,i,y){
  mesh.getMatrixAt(i,matrix)
  return v(0,y,0).applyMatrix4(matrix)
 }
 function sample(phase,start,t){
  const age=start+t,cue=cueAt(phase,start),s=cue.speaker==='maskLeft'?-1:1,inner=s<0?1:2
  tick(phase,age,found,0,0,9999,cue,articulation(cue,age))
  scene.updateMatrixWorld(true)
  const figure=get(s<0?'Maschera sinistra':'Maschera destra'),bust=figure.children[0]
  const [,tails,,,pendant]=bust.children
  return {s,inner,figure,bust,tails,pendant}
 }
 // Keep the load on the outside boot through the apex of both transfers.
 // Measure the sternum because the trunk also rolls above the root.
 const q=v(),nearest=v(),thigh=new T.Line3(),toStage=new T.Matrix4()
 let minimum=Infinity,maximum=0,probes=0,gap=Infinity,floor=Infinity
 for(const [phase,start] of lines){
  const swing=[]
  for(let k=0;k<8*120;k++){
   const t=k/120,{s,inner,figure,bust,tails,pendant}=sample(phase,start,t)
   const outer=inner+(s<0?-1:1)
   const chest=s*v(0,1.33,0).applyMatrix4(bust.matrix).x
   if(point(boots,inner,0).y>.18){
    minimum=Math.min(minimum,chest)
    maximum=Math.max(maximum,chest)
    probes++
   }
   for(const i of [outer,inner]){
    const hip=point(hips,i,0),knee=point(knees,i,0),ankle=point(boots,i,0)
    assert(Math.abs(hip.distanceTo(knee)-.432)<1e-5)
    assert(Math.abs(ankle.distanceTo(knee)-.432)<1e-5)
   }
   // Test the whole pendant against a capsule enclosing the support
   // thigh. It is conservatively as wide as the top of the trouser leg.
   thigh.set(point(hips,outer,0),point(knees,outer,0))
   const p=pendant.geometry.attributes.position
   toStage.multiplyMatrices(figure.matrix,bust.matrix).multiply(pendant.matrix)
   for(let j=0;j<p.count;j++){
    q.fromBufferAttribute(p,j).applyMatrix4(toStage)
    thigh.closestPointToPoint(q,true,nearest)
    gap=Math.min(gap,nearest.distanceTo(q)-.126)
    floor=Math.min(floor,q.y)
   }
   if(k===70||k===552){
    const tip=v(0,-.565,0).applyMatrix4(pendant.matrix).applyMatrix4(bust.matrix)
    const grip=v(0,-.038,0).applyMatrix4(pendant.matrix).applyMatrix4(bust.matrix)
    swing.push([tip.z-grip.z,tails.rotation.x])
   }
  }
  // With the foot equally high, a returning weight and a trailing hem
  // must not simply replay the outward motion in reverse.
  assert(swing[1][0]-swing[0][0]>.013)
  assert(swing[0][1]-swing[1][1]>.08)
  const pose=()=>{
   const {bust,tails,pendant}=sample(phase,start,.6)
   return [bust,tails,pendant].flatMap(o=>o.matrixWorld.elements)
  }
  const reference=pose()
  for(const fps of [20,30,60,120]){
   for(let j=0;j<fps;j++)sample(phase,start,j/fps)
   assert.deepEqual(pose(),reference)
  }
 }
 assert(probes>180&&minimum>.058&&maximum<.135)
 assert(gap>.02&&floor>.16)
 console.log('PASS · load, leg length, pendant clearance and replay',{high,minimum,maximum,probes,gap,floor})
}
for(const high of [false,true]){
 const lens=new T.Mesh(visorGeometry(high)),ray=new T.Raycaster(),dir=new T.Vector3(0,0,-1),eye=new T.Vector3()
 let peak=0,square=0,probes=0
 for(let j=0;j<=32;j++)for(let i=0;i<=36;i++){
  const x=(i-18)*.0055,y=(j-16)*.006
  const r=1-(x/visor.rx)**2-(y/visor.ry)**2
  if(r<.09)continue
  eye.set(x,y,1);ray.set(eye,dir)
  const h=ray.intersectObject(lens)[0]
  const error=1000*(visor.depth+visor.rz*Math.sqrt(r)-h.point.z)
  peak=Math.max(peak,error);square+=error*error;probes++
 }
 const rms=Math.sqrt(square/probes),triangles=lens.geometry.index.count/3
 assert.equal(triangles,high?2160:720)
 assert(probes===1209&&rms<(high?.28:.81)&&peak<(high?.54:1.88))
 console.log('PASS · ceramic surface in mm',{high,probes,peak,rms,triangles})
}
