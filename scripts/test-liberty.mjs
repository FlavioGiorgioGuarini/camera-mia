import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {liberty} from '../src/lib/crossing/flight-liberty.ts'

// CPU-only pose checks. Validate metadata on the embedded image views and
// leave bitmap upload to WebGL.
const bytes=readFileSync('public/crossing/flight/liberty.glb')
const json=JSON.parse(bytes.subarray(20,20+bytes.readUInt32LE(12)))
assert.deepEqual(json.images.map(i=>i.name),['Albedo','Normal','MRAC','Emission'])
assert(json.images.every(i=>i.bufferView>=0&&!i.uri))
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const {scene,animations}=await new GLTFLoader().parseAsync(Uint8Array.from(bytes).buffer,'')
assert.equal(animations[0].tracks.length,130)
const {root,pose}=liberty(scene,animations)
const meshes=[]
root.traverse(o=>{if(o.isSkinnedMesh)meshes.push(o)})
assert.equal(meshes.reduce((sum,o)=>sum+o.geometry.index.count,0),27174*3)
assert(meshes.every(o=>o.skeleton.bones.length===48))
const body=meshes.find(o=>o.material.name==='Liberty_Chica_Body').material
assert(body.map&&body.normalMap&&body.emissiveMap&&body.aoMap&&body.roughnessMap&&body.metalnessMap)
const world=name=>root.getObjectByName(name).getWorldPosition(new T.Vector3())
function sample(t,calm){
 pose(t,calm)
 root.updateMatrixWorld(true)
 const bounds=new T.Box3().setFromObject(root,true)
 assert(Math.abs(bounds.min.y)<.01&&bounds.max.y>.89&&bounds.max.y<1.10)
 assert(world('L_Eye_Bn').z>world('Head_Bn').z)
 assert(Math.abs(world('R_Leg_03_Bn').x)<.1)
 return {torch:world('Cupcake_Flame_Bn'),head:world('Head_Bn')}
}
for(const calm of [false,true]){
 const start=sample(0,calm),middle=sample(1.65,calm),replay=sample(0,calm)
 assert(start.torch.distanceTo(middle.torch)>.03)
 assert(start.head.distanceTo(middle.head)>.03)
 assert(start.head.distanceTo(replay.head)<1e-5)
 const loop=sample(animations[0].duration/(calm?.62:1),calm)
 assert(start.torch.distanceTo(loop.torch)<1e-5)
}
console.log('PASS · Liberty Chica, 27,174 triangles, 48 skin joints, four maps, feet, head and torch on both timelines')
