import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreVisions} from '../src/lib/crossing/theatre-visions.ts'
import {articulation,theatreCues} from '../src/lib/crossing/theatre-cues.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
const pen={translate(){},scale(){},save(){},rotate(){},fillText(){},restore(){},fillRect(){}}
globalThis.document={createElement(){return {getContext:()=>pen}}}
globalThis.fetch=async()=>({ok:false})
const cueAt=theatreCues(),found=new Set()

const scene=new T.Scene(),tick=theatreVisions(scene,false,false)
const get=name=>scene.getObjectByName('IX · '+name)
const palms=get('Palmi'),digits=get('Falangi')
const cameras=[[68,16/9],[68,1],[79,393/852],[79,360/840]].map(([fov,aspect])=>new T.PerspectiveCamera(fov,aspect,.04,350))
const v=new T.Vector3(),m=new T.Matrix4(),fps=60
let margin=1,clearance=1,peak=0,nod=0,probes=0,accent=0
function point(mesh,i,y){
 mesh.getMatrixAt(i,m)
 return new T.Vector3(0,y,0).applyMatrix4(m).applyMatrix4(mesh.matrixWorld)
}
for(const [phase,start] of [['alarm',13.5],['alarm',24],['alarm',33],['incident',20]]){
 const cue=cueAt(phase,start),left=cue.speaker==='maskLeft',inner=left?1:2
 const head=get(left?'Maschera sinistra':'Maschera destra').children[0].children[3]
 const index=[],pitch=[]
 for(let k=0;k<8*fps;k++){
  const age=start+k/fps
  tick(phase,age,found,0,0,9999,cue,articulation(cue,age))
  scene.updateMatrixWorld(true)
  index.push(point(digits,inner*14+2,-1))
  pitch.push(head.rotation.x*180/Math.PI)
  // The hand has weight and should not follow every syllable of the voice.
  if(k>=2){
   peak=Math.max(peak,v.copy(index[k]).addScaledVector(index[k-1],-2).add(index[k-2]).length()*fps**2)
   nod=Math.max(nod,Math.abs(pitch[k]-2*pitch[k-1]+pitch[k-2])*fps**2)
  }
  // Inspect the held poses of both gestures through the actual close-up.
  if(!(k>=42&&k<=126||k>=343&&k<=384))continue
  const points=[point(palms,inner,-.036),...[2,5,8,11,13].map(i=>point(digits,inner*14+i,-1))]
  for(const camera of cameras){
   theatreCamera({camera,reduced:false},phase,age,cue)
   camera.updateMatrixWorld()
   // Reserve the entire emblem and light guides, including their depth.
   let edge=0
   for(const y of [-.094,.094])for(const z of [.048,.16]){
    v.set(left?.096:-.096,y,z).applyMatrix4(head.matrixWorld).project(camera)
    edge=Math.max(edge,Math.abs(v.x))
   }
   for(const p of points){
    v.copy(p).project(camera)
    assert(v.z<1&&v.z>-1)
    margin=Math.min(margin,1-Math.max(Math.abs(v.x),Math.abs(v.y)))
    clearance=Math.min(clearance,(left?v.x:-v.x)-edge)
    probes++
   }
  }
 }
 // Bound a full-volume transient at an unchanged time, independently
 // of the fallback cadence used above. Resume must reproduce that pose.
 function pose(volume){
  tick(phase,start+1.1,found,0,0,9999,cue,volume)
  scene.updateMatrixWorld(true)
  return point(digits,inner*14+2,-1)
 }
 const silent=pose(0),loud=pose(1)
 assert(silent.equals(pose(0)))
 assert(loud.distanceTo(silent)>.0005)
 accent=Math.max(accent,loud.distanceTo(silent))
}
assert.equal(probes,12192)
assert(margin>.07,'cropped fingers')
assert(clearance>.09,'hand over emblem')
assert(peak<10,'wrist swinging at syllable rate')
assert(nod<240,'hood chatter')
assert(accent<.008,'full scale voice transient moves the arm')
console.log('PASS · four mask lines at 60 Hz, four camera formats',
 {probes,margin,clearance,peakAcceleration:peak,nodDegPerSec2:nod,accentMm:accent*1000})
