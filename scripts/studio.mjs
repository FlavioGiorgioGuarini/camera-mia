import './linen.mjs'
import {strict as assert} from 'node:assert'
import {Box3, Group, Raycaster, Vector3} from 'three'
import {ergonomic} from '../src/lib/mouse.ts'
import {keycaps} from '../src/lib/keycaps.ts'

// Geometry only. The visit in a browser exercises the painted atlas, controls and sound.
const context={beginPath(){},roundRect(){},fillRect(){},fillText(){},fill(){}}
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {getContext:()=>context}
}}
for(const lite of [true,false]){
 const board=new Group(),mouse=new Group(),computer=new Group()
 ergonomic(mouse,lite)
 const active=keycaps(board,false,lite)
 assert.equal(keycaps(computer,true,lite).length,0)
 assert.deepEqual(active.map(k=>k.userData.note),[0,1,2,3,4,5,6,7])
 const limits=new Box3().setFromObject(mouse,true)
 assert(Math.abs(limits.min.y+.023)<.002)
 assert(limits.max.y<.055,'Mouse must fit under the desktop')
 for(const obj of [board,mouse,computer])obj.traverse(child=>{
  if(!child.isMesh)return
  const p=child.geometry.getAttribute('position')
  assert(p.array.every(Number.isFinite))
  assert.equal(p.count,child.geometry.getAttribute('normal').count)
 })
 board.updateMatrixWorld(true)
 const ray=new Raycaster()
 let last=-Infinity
 for(const key of active){
  const pt=new Box3().setFromObject(key,true).getCenter(new Vector3())
  assert(pt.x>last)
  last=pt.x;pt.y=.33
  ray.set(pt,new Vector3(0,-1,0))
  assert.equal(ray.intersectObject(board,true)[0].object,key)
 }
 console.log(lite?'Light':'Detailed','· 8/8 keys accessible by ray, mouse fits tray and all vertices finite')
}

import {headphones} from '../src/lib/earcups.ts'
import {charging} from '../src/lib/charging.ts'
import {microphone} from '../src/lib/boom.ts'
import {movement} from '../src/lib/tactile.ts'
Object.assign(context,{moveTo(){},lineTo(){},stroke(){}})
for(const lite of [true,false]){
 const mic=new Group(),buds=new Group()
 const arm=microphone(mic,lite),charger=charging(buds,lite)
 const lead=arm.moving.at(-1),origin=new Vector3()
 mic.position.set(.338,.202,-.081)
 const positions=lead.geometry.attributes.position
 const n=lite?5:9
 let leftEdge=Infinity
 for(let i=0;i<=40;i++){
  arm.pose(i/40);charger.pose(i/40)
  mic.updateMatrixWorld(true);buds.updateMatrixWorld(true)
  assert(positions.array.every(Number.isFinite))
  function centre(start){
   const centre=new Vector3()
   for(let j=start;j<start+n;j++)centre.add(new Vector3().fromBufferAttribute(positions,j))
   return centre.divideScalar(n).applyMatrix4(lead.matrixWorld)
  }
  assert(centre(0).distanceTo(mic.localToWorld(origin.set(.003,.01,.019)))<1e-6,'Moving cable lost its base')
  assert(centre(positions.count-n).distanceTo(arm.head.localToWorld(origin.set(0,-.154,0)))<1e-6,'Cable separated from microphone')
  assert(arm.head.getWorldPosition(origin).y>.7,'Microphone fell below the display clearance')
  const lid=new Box3().setFromObject(charger.moving[0],true)
  assert(lid.max.y<.069&&lid.min.y>.007,'Lid left the hinge envelope')
  assert(lid.min.z<=leftEdge+1e-5,'Lid reverses before reaching the stop')
  leftEdge=lid.min.z
 }
 for(const id of ['ath','aiaiai']){
  const model=new Group()
  headphones(model,id,lite)
  const bounds=new Box3().setFromObject(model,true)
  assert(Math.abs(bounds.min.y+.0375)<.00025,'Ear pads must rest on the shelf')
  assert(bounds.min.x>-.07&&bounds.max.x<.07&&bounds.max.y<.059&&bounds.max.z<.052)
  model.traverse(o=>{if(o.isMesh)assert(o.geometry.attributes.position.array.every(Number.isFinite))})
 }
 console.log(lite?'Light':'Detailed','· headphones, case and both ends of XLR at 41 poses')
}
for(const rate of [44100,48000])for(const id of ['mic','buds','aiaiai','ath','desk','fan']){
 const versions=[true,false].map(open=>movement(id,open,rate))
 assert.notDeepEqual(versions[0],versions[1])
 for(const wave of versions){
  assert(wave.every(sample=>Number.isFinite(sample)&&Math.abs(sample)<.44))
  assert(wave.some(sample=>Math.abs(sample)>.045))
  assert(Math.abs(wave[0])<.001&&Math.abs(wave.at(-1))<.003)
 }
}
console.log('PASS · twelve mechanical cues at two sample rates')
