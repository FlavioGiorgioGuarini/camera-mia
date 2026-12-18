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
 // Exercise the new, optional pose inputs on the same actor used by the hunt.
 // The mouth must follow the actual GLB morph, including reduced intensity.
 const crowns=model.getObjectByName('Interlocking crowns')
 assert.equal(crowns.parent.name,'skull')
 assert(crowns.geometry.morphAttributes.position[0].array.every(Number.isFinite))
 const lbs=actor.body.children.filter(o=>o.isMesh&&o.material.transparent)
 assert.equal(lbs.length,2)
 const body=actor.body,point=new T.Vector3()
 const local=n=>body.worldToLocal(model.getObjectByName(n).getWorldPosition(point)).clone()
 for(const calm of [true,false]){
  actor.comfort(calm)
  body.position.set(0,0,0)
  function frame(state){
   body.position.y=state.rise??0
   actor.pose(1/60,6,false,state.pounce??0,0,false,false,4,()=>0,false,eye,false,false,undefined,state,3,calm)
   assert.equal(crowns.morphTargetInfluences[0],skin.morphTargetInfluences[0])
   body.updateMatrixWorld(true)
   skin.skeleton.update()
   assert(skin.skeleton.boneMatrices.every(Number.isFinite))
  }
  for(let i=0;i<35;i++)frame({mode:'observe'})
  const y=local('skull').y
  frame({launch:1})
  assert(local('skull').y<y-.25)
  frame({fall:1,rise:11})
  assert(lbs.every(n=>n.material.opacity===0))
  assert(local('footL').y>.5&&local('footR').y>.25)
  frame({slam:1})
  assert(lbs.every(n=>n.material.opacity>.4))
  for(let i=0;i<12;i++)frame({pounce:1,mode:'attack'})
  assert(calm?skin.morphTargetInfluences[0]<=.28:skin.morphTargetInfluences[0]>.94)
 }
 // At motorway speed, both feet still strike in alternation. A change of
 // heading reverses their sweep, without pinning either foot to the tarmac.
 for(const heading of [0,Math.PI]){
  body.rotation.y=heading
  const heights=[[],[]]
  for(let i=0;i<90;i++){
   body.position.z+=22/60
   actor.pose(1/60,5.75,true,.42,.8,true,false,5,undefined,true,eye,false,false,undefined,undefined,7)
   if(i<30)continue
   for(const [j,side] of ['L','R'].entries())heights[j].push(local('foot'+side).y)
  }
  for(const ys of heights){
   assert(Math.min(...ys)<.17&&Math.max(...ys)>.53)
   const steps=ys.filter((v,i)=>i&&v<.2&&ys[i-1]>=.2)
   assert(steps.length>=2&&steps.length<=3)
  }
 }
 console.log('Unwired',high,calls,triangles)
}
