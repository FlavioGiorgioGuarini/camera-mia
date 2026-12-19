import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreVisions} from '../src/lib/crossing/theatre-visions.ts'
import {articulation,theatreCues} from '../src/lib/crossing/theatre-cues.ts'
import {theatreCamera} from '../src/lib/crossing/theatre-camera.ts'

const pen={translate(){},scale(){},save(){},rotate(){},fillText(){},restore(){},fillRect(){}}
globalThis.document={createElement(){return {getContext:()=>pen}}}
globalThis.fetch=async()=>({ok:false})
const cueAt=theatreCues(),found=new Set()
const camera=new T.PerspectiveCamera(79,410/826,.04,350)
const ray=new T.Raycaster(),p=new T.Vector2(),a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3()
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),tick=theatreVisions(scene,high,reduced)
 const get=name=>scene.getObjectByName('IX · '+name)
 const parts=['Spalle','Polsi','Palmi','Falangi','Cosce','Gambali','Stivali'].map(get)
 const costumes=[...parts]
 for(const name of ['Maschera sinistra','Maschera destra']){
  const bust=get(name).children[0]
  costumes.push(...bust.children.slice(0,2))
  for(const piece of bust.children[3].children)assert.notEqual(piece.material,parts[0].material)
 }
 let triangles=0,bytes=0
 for(const mesh of costumes){
  const g=mesh.geometry
  triangles+=g.index.count/3*(mesh.count??1)
  bytes+=Object.values(g.attributes).reduce((sum,v)=>sum+v.array.byteLength,g.index.array.byteLength)
 }
 assert.equal(costumes.length,11)
 assert(triangles<=(high?33928:20944))
 assert(bytes<=(high?507180:291660))
 for(const i of [0,1,4,5]){
  const mesh=parts[i],g=mesh.geometry,{position,normal,finish}=g.attributes
  assert.equal(mesh.material,parts[0].material)
  assert(finish.normalized&&finish.array instanceof Uint8Array)
  assert.equal(finish.count,position.count)
  assert(finish.array.includes(0)&&finish.array.some(value=>value>190))
  for(let j=0;j<position.count;j++)assert(Math.abs(a.fromBufferAttribute(normal,j).length()-1)<1e-5)
  for(let j=0;j<g.index.count;j+=3){
   a.fromBufferAttribute(position,g.index.getX(j))
   b.fromBufferAttribute(position,g.index.getX(j+1))
   c.fromBufferAttribute(position,g.index.getX(j+2))
   assert(b.sub(a).cross(c.sub(a)).lengthSq()>1e-15,'collapsed hem')
  }
 }
 const shader={...T.ShaderLib.standard}
 parts[0].material.onBeforeCompile(shader)
 assert(shader.vertexShader.includes('vArmour=vec4(position,finish)'))
 assert(shader.fragmentShader.includes('roughnessFactor=mix(roughnessFactor'))
 assert(shader.fragmentShader.includes('metalnessFactor=mix(metalnessFactor'))
 assert.equal(shader.fragmentShader.includes('fwidth(twill)'),high)
 // Sample the exposed portion above the subtitles. Include torso, hands,
 // chains, pendant and head as occluders, using each speaker's own pose.
 const samples=[]
 for(const age of [13.8,25.3]){
  const cue=cueAt('alarm',age)
  tick('alarm',age,found,0,0,10000,cue,articulation(cue,age))
  const figure=get(cue.speaker==='maskLeft'?'Maschera sinistra':'Maschera destra')
  theatreCamera({camera,reduced},'alarm',age,cue)
  scene.updateMatrixWorld(true)
  camera.updateMatrixWorld(true)
  const targets=[...parts,figure]
  let fabric=0,metal=0,trim=0
  for(let y=426;y<=574;y+=6)for(let x=69;x<=341;x+=6){
   ray.setFromCamera(p.set(x/205-1,1-y/413),camera)
   const hit=ray.intersectObjects(targets,true)[0]
   if(!hit?.object.geometry.attributes.finish)continue
   const {face,barycoord:w}=hit,f=hit.object.geometry.attributes.finish
   const weight=f.getX(face.a)*w.x+f.getX(face.b)*w.y+f.getX(face.c)*w.z
   if(weight>.85)trim++
   else if(weight>.57)metal++
   else if(weight<.15)fabric++
  }
  assert(fabric>45&&metal>90&&trim>6,'missing visible layer')
  samples.push([fabric,metal,trim])
 }
 if(reduced)assert.equal(parts[0].instanceMatrix.version,1)
 console.log('PASS · articulated armour',{high,reduced,triangles,bytes,samples})
}
