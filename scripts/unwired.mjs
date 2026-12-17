import {unwired} from '../src/lib/crossing/unwired.ts'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {readFileSync} from 'node:fs'
import assert from 'node:assert/strict'
import * as T from 'three'
for(const high of [false,true]){
 const data=readFileSync('public/crossing/night/unwired'+(high?'':'-lite')+'.glb')
 const {scene:model}=await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'')
 const skin=model.getObjectByName('Integument')
 assert(skin.isSkinnedMesh&&skin.morphTargetDictionary.Gasp===0)
 assert.equal(skin.skeleton.bones.length,37)
 for(const a of Object.values(skin.geometry.attributes))assert(a.array.every(Number.isFinite))
 const actor=unwired(new T.Group(),new T.Texture(),high,false,{model,maps:[]})
 let calls=0,triangles=0
 actor.body.traverse(n=>{if(n.isMesh){calls++;triangles+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3}})
 assert(calls<8&&triangles<(high?69000:34000))
 const eye=new T.Vector3(0,0,6)
 const floor=(x,z)=>.075*Math.sin(z)+.017*x
 for(const hz of [20,60,120]){
  for(let i=0;i<8;i++){
   const mode=['observe','hide','search','shift','stalk','chase','coil','attack'][i]
   const m=i>3
   actor.comfort(hz===20)
   for(let f=0;f<hz;f++){
    const u=f/hz,h=3+i
    actor.body.position.z+=(m?2:0)/hz
    actor.body.position.y=floor(0,actor.body.position.z)
    actor.pose(1/hz,h,m,i===7?u:0,i===6?u:0,i===5,!m,3,floor,false,eye,i===4,false,()=>1,{climb:i===1?Math.sin(u*Math.PI):0,dissolve:i===3?u:0,mode},i,hz===20)
    actor.body.updateMatrixWorld(true)
    skin.skeleton.update()
    assert(skin.skeleton.boneMatrices.every(Number.isFinite))
    if(i===3&&f===hz-1)assert(skin.castShadow===false)
   }
  }
 }
 assert(skin.morphTargetInfluences[0]>.4)
 console.log('Unwired',high,calls,triangles)
}
