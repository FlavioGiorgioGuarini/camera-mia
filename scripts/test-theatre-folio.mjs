import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'
import {releases} from '../src/lib/crossing/theatre-portal.ts'

let frames=0,worst=0,least=Infinity
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatreAudience(scene,high,reduced)
 const get=name=>scene.getObjectByName('IX · '+name)
 const paper=get('Programmi'),shadows=get('Appoggi'),actors=get('Lettori')
 const tint=shadows.geometry.attributes.color
 const p=paper.geometry.attributes.position
 const m=new T.Matrix4(),point=new T.Vector3(),xz=new T.Vector3()
 function clearance(index,landed){
  paper.getMatrixAt(index,m)
  let bottom=Infinity
  for(let v=0;v<p.count;v++)bottom=Math.min(bottom,point.fromBufferAttribute(p,v).applyMatrix4(m).y)
  least=Math.min(least,bottom)
  assert(bottom>0,'programme below the runner at leaf '+index)
  if(landed){
   worst=Math.max(worst,bottom)
   assert(bottom<.0005,'floating programme at leaf '+index)
   xz.setFromMatrixPosition(m)
   assert(Array.from({length:shadows.count},(_,i)=>{
    if(tint.getW(i)!==1)return false
    shadows.getMatrixAt(i,m)
    point.setFromMatrixPosition(m)
    return Math.hypot(xz.x-point.x,xz.z-point.z)<.061&&point.y<.002
   }).some(Boolean),'missing contact at '+index)
  }
 }
 for(const hz of [18,30,60,120]){
  for(let frame=-2;frame<=Math.ceil(3*hz);frame++){
   const t=releases[1]+frame/hz
   render('incident',t,false,t)
   assert.equal(paper.count,24,'a leaf disappeared at '+t)
   let contacts=0
   for(let i=0;i<shadows.count;i++)if(tint.getW(i)===1)contacts++
   assert(contacts<=24&&shadows.count-contacts<=actors.count)
   for(let i=20;i<24;i++){
    const u=t-releases[Math.floor(i/2)-10]
    if(u>1e-8)clearance(i,reduced||u>1.73)
   }
   frames++
  }
 }
 const leaves=()=>paper.instanceMatrix.array.slice(20*16)
 const snapshot=leaves()
 for(const phase of ['montage','search','lost','resolve','won']){
  render('concert',2,false,2)
  assert.equal(actors.count,12)
  render(phase,6,false,6)
  assert.equal(actors.count,10)
  assert.deepEqual(leaves(),snapshot,'changed landing after restoring '+phase)
 }
}
console.log('PASS ·',frames,'reader frames, 24 leaves, clearance mm',least*1000,worst*1000,'and five restored phases')
