import assert from 'node:assert/strict'
import {visor} from '../src/lib/crossing/theatre-visor.ts'
import * as T from 'three'
import {theatreVisions} from '../src/lib/crossing/theatre-visions.ts'
import {articulation,theatreCues} from '../src/lib/crossing/theatre-cues.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'
const pen={translate(){},scale(){},save(){},rotate(){},fillText(){},restore(){},fillRect(){}}
globalThis.document={createElement(){return {getContext:()=>pen}}}
globalThis.fetch=async()=>({ok:false})
const cueAt=theatreCues(),found=new Set()

const samples=[[.088,.094],[-.088,.094],[.088,-.094],[-.088,-.094],[0,0]]
const {rx,ry,rz,depth}=visor
const ray=new T.Raycaster(),p=new T.Vector3(),aim=new T.Vector3()
let projected=0,guides=0,error=0,extent=0
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),tick=theatreVisions(scene,high,reduced)
 const get=name=>scene.getObjectByName('IX · '+name)
 const cameras=[new T.PerspectiveCamera(68,16/9,.04,350),new T.PerspectiveCamera(79,390/844,.04,350)]
 const maps=new Set()
 for(const [phase,age] of [['alarm',15.3],['alarm',25.3],['alarm',34.3],['incident',21.3]]){
  const cue=cueAt(phase,age),speaker=cue.speaker
  assert(['maskLeft','maskRight'].includes(speaker))
  tick(phase,age,found,0,0,9999,cue,articulation(cue,age))
  scene.updateMatrixWorld(true)
  const bust=get(speaker==='maskLeft'?'Maschera sinistra':'Maschera destra').children[0]
  const [,,collar,head]=bust.children
  assert.equal(head.children.length,3)
  const [hood,rim,plate]=head.children
  assert(plate.material.emissive.equals(collar.material.emissive))
  const shader={...T.ShaderLib.standard}
  plate.material.onBeforeCompile(shader)
  assert(shader.fragmentShader.includes('texture2D(map,vMapUv).a'))
  assert(shader.fragmentShader.includes('vec3(1.),ink'))
  assert(shader.fragmentShader.includes('rail*irradiance'))
  const logo=plate.material.map
  assert.equal(logo.image.width,360)
  assert.equal(logo.image.height,385)
  maps.add(logo)
  const triangles=head.children.reduce((sum,o)=>sum+o.geometry.index.count/3,0)
  assert(triangles<=(high?6880:3640))
  const inv=head.matrixWorld.clone().invert()
  for(const camera of cameras){
   theatreCamera({camera,reduced},phase,age,cue)
   camera.updateMatrixWorld()
   // Rays through the actual portrait lenses must hit ceramic before cloth
   // and gold. Check interpolated UVs at the physical point of incidence.
   function probe(x,y,guide=false){
    p.set(x,y,depth+rz*Math.sqrt(1-(x/rx)**2-(y/ry)**2)).applyMatrix4(head.matrixWorld)
    ray.set(camera.position,aim.subVectors(p,camera.position).normalize())
    const [hit]=ray.intersectObjects([hood,rim,plate],false)
    assert.equal(hit?.object===plate,true,[high,reduced,speaker,age,x,y].join(','))
    p.copy(hit.point).project(camera)
    extent=Math.max(extent,Math.abs(p.x),Math.abs(p.y))
    p.copy(hit.point).applyMatrix4(inv)
    error=Math.max(error,Math.abs(p.x-(hit.uv.x-.5)*.176),Math.abs(p.y-(hit.uv.y-.5)*.188))
    if(guide)guides++
    else projected++
   }
   for(const [x,y] of samples)probe(x,y)
   const dense=age===15.3&&!reduced&&camera.aspect>1
   const stride=dense?1:7
   for(let j=0;j<=28;j+=stride)for(let k=0;k<=30;k+=stride)probe((j-14)*.006,(k-15)*.006)
   for(const x of [.092,.096])for(let j=0;j<136;j+=stride)probe(x,(j-74)*.001,true)
  }
 }
 assert.equal(maps.size,1)
}
console.log({projected,guides,maxOffsetMm:error*1000,maxNDC:extent})
assert(error<.000001&&extent<1)
console.log('PASS · both visors, logo registration, twin filaments, unblocked portraits and mobile budgets')
