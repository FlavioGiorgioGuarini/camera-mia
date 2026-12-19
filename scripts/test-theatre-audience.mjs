import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'

for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),show=theatreAudience(scene,high,reduced)
 const get=name=>scene.getObjectByName('IX · '+name)
 const palms=[get('Mani sinistre'),get('Mani destre')],paper=get('Programmi')
 const row=scene.getObjectByName('I dodici'),crowd=scene.getObjectByName('Pubblico')
 const sleeves=get('Maniche').geometry.attributes.position
 const shader={...T.ShaderLib.standard,uniforms:{}}
 crowd.children[0].material.onBeforeCompile(shader)
 const u=shader.uniforms
 const snapshot=()=>row.children.filter(m=>m.isInstancedMesh).map(m=>m.instanceMatrix.array.slice(0,16*m.count))
 const versions=()=>[...row.children.filter(m=>m.isInstancedMesh).map(m=>m.instanceMatrix.version),sleeves.version]
 const update=(phase,t,clock=t,voice=0)=>show(phase,t,false,clock,voice)
 const pose=new T.Matrix4(),page=new T.Matrix4()
 function freeHands(){
  let count=0
  for(let i=0;i<palms[0].count;i++){
   let touching=0
   for(const [j,m] of palms.entries()){
    m.getMatrixAt(i,pose)
    paper.getMatrixAt(2*i+j,page)
    const p=pose.premultiply(page.invert()).elements
    // Each palm is 91 mm out from the page centre, in that leaf's frame.
    if(Math.abs(p[12]-(j?1:-1)*.091)<1e-5&&Math.abs(p[14]-.024)<1e-5)touching++
   }
   assert(touching>=1,'both hands lost contact with the programme')
   if(touching===1)count++
  }
  return count
 }
 update('concert',1)
 assert.equal(crowd.children.reduce((sum,m)=>sum+m.count,0),330)
 assert.equal(row.children.length+crowd.children.length,23)
 assert.equal(freeHands(),0)
 const initial=versions()
 update('concert',9)
 if(reduced)assert.deepEqual(versions(),initial)
 update('alarm',.92)
 const alarm=freeHands(),quiet=versions()
 update('alarm',17)
 if(reduced){
  assert.deepEqual(versions(),quiet)
  assert.equal(u.startle.value+u.activity.value+u.breath.value+u.flinch.value,0)
 }
 assert.equal(alarm,reduced?0:9)
 update('incident',.1)
 const mouth=snapshot()
 update('incident',.1,.1,.76)
 assert.notDeepEqual(snapshot(),mouth)
 let peak=0
 for(let i=0;i<144;i++){
  update('incident',i/12)
  peak=Math.max(peak,freeHands())
  assert(sleeves.array.every(Number.isFinite))
 }
 assert.equal(peak,reduced?0:9)
 update('incident',12,100)
 const frozen=snapshot(),cache=versions()
 update('search',1520,1120)
 assert.deepEqual(versions(),cache)
 assert.equal(u.activity.value+u.breath.value,0)
 update('concert',1,5)
 update('search',1520,131)
 assert.deepEqual(snapshot(),frozen,'direct restore changed the frozen pose')
 assert.equal(palms[0].count,10)
 // Reusing a quiet tour must still respond to a different ending.
 show('tour',4,false,0,0,undefined,false,true)
 assert.equal(palms[0].count,10)
 show('tour',4,false,0)
 assert.equal(palms[0].count,12)
 console.log('PASS IX',{high,reduced,alarm,peak})
}
