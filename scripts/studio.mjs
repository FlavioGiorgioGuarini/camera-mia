import './konbini.mjs'
import './holds.mjs'
import './room-motion.mjs'
import './portal-frame.mjs'
import './tray-accessories.mjs'
import './practicals.mjs'
import './string-lights.mjs'
import './harbour.mjs'
import './nearfield.mjs'
import './framing.mjs'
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
 assert(Math.abs(limits.min.y+.025)<1e-7,'Mouse feet off surface')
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
import {registerHooks} from 'node:module'
import {aluminium} from '../src/lib/aluminium.ts'
import {adapters} from '../src/lib/adapter.ts'
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.endsWith('/lib/palm.ts')&&['./adriatic','./handset'].includes(name))name+='.ts'
 return next(name,context)
}})
const {palm}=await import('../src/lib/palm.ts').finally(()=>hooks.deregister())
document.documentElement={lang:'it'}
const gradient=()=>({addColorStop(){}})
Object.assign(context,{scale(){},closePath(){},arc(){},strokeRect(){},drawImage(){},
 createLinearGradient:gradient,createRadialGradient:gradient})

const bounds=node=>new Box3().setFromObject(node,true)
const below=(node,x,z)=>new Raycaster(new Vector3(x,1,z),new Vector3(0,-1,0)).intersectObject(node,true)[0]
for(const lite of [true,false]){
 const mac=new Group(),lid=new Group(),keys=new Group(),floor=new Group()
 aluminium(mac,lid,lite)
 keycaps(keys,true,lite)
 keys.position.z=-.038
 const span=bounds(keys)
 assert(span.min.x>-.1413&&span.max.x<.1413,'Keycaps extend beyond the keyboard bed')
 assert(bounds(lid).min.z<0&&bounds(lid).max.z>.006,'Lid must enclose the back of the display and expose the front camera')
 mac.add(keys)
 mac.position.y=.030
 assert(Math.abs(bounds(mac).min.y-.020)<1e-6,'Laptop feet must touch the desk')
 assert(Math.abs(below(mac,0,.063).point.y-.03761)<1e-6,'Trackpad must sit below the palm rest')
 const pitch=.010/(lite?4:6)
 for(const x of [-.150,.150]){
  const hole=x-.005+.5*pitch,z=.012-.5*pitch
  assert(Math.abs(below(mac,hole,z).point.y-.03763)<1e-6,'Felt must be visible through each grille')
  assert(Math.abs(below(mac,hole+.43*pitch,z).point.y-.038)<1e-6,'Metal between apertures missing')
 }
 adapters(floor,lite)
 assert.equal(floor.children.length,2)
 const [left,right]=floor.children.map(bounds)
 assert(left.max.x<right.min.x,'Power strips overlap')
 for(const box of [left,right])assert(Math.abs(box.min.y+.745)<1e-6,'Strip feet lost the floor')
 // Probe all five occupied sockets and three unused shutters in desk coordinates.
 for(const [x,z,occupied] of [[-.131,-.165,[true,true,false,true]],[.105,-.191,[false,true,false,true]]]){
  occupied.forEach((plug,i)=>assert.equal(below(floor,x-.084+i*.056,z).point.y>-.68,plug))
 }
 for(const model of [mac,lid,floor])model.traverse(mesh=>{
  if(mesh.isMesh)assert(mesh.geometry.attributes.position.array.every(Number.isFinite))
 })
 for(const reduced of [true,false]){
  const phone=new Group(),mobile=palm(phone,lite,reduced)
  const resting=bounds(phone)
  assert(Math.abs(resting.min.y-.020)<1e-5,'Case and camera collar must rest on the tabletop')
  const hit=below(phone,phone.position.x+.018,phone.position.z-.036)
  assert.equal(hit.object,mobile.glass)
  assert(hit.uv.x>.5&&hit.uv.y>.5,'Clock texture flipped or mirrored')
  mobile.focus(true)
  assert(mobile.awake())
  mobile.act(false)
  assert(!mobile.awake())
  mobile.act(true)
  let back=false
  for(let i=0;i<165;i++){
   if(i===80)mobile.focus(false)
   mobile.update(1/60,i*1000/60)
   assert(bounds(phone).min.y>=.01999,'Handset intersects the desk during lift, roll or return')
   if(phone.rotation.z>3.14)back=true
  }
  assert(back&&!mobile.awake()&&!mobile.back())
  assert(bounds(phone).equals(resting),'Handset drifted after inspection')
  // Select again after putting it down asleep, then dismiss halfway through a turn.
  const asleep=mobile.glass.material.emissiveMap.version
  mobile.focus(true)
  mobile.act(true)
  for(let i=0;i<126;i++){
   if(i===46)mobile.focus(false)
   mobile.update(1/60,3000+i*1000/60)
   if(i===1)assert(mobile.awake()&&phone.userData.displayTick>asleep,'Reopening must relight the display')
   assert(bounds(phone).min.y>=.01999,'Interrupted turn clipped through the desk')
  }
  assert(bounds(phone).equals(resting)&&!phone.userData.phoneBack)
 }
 console.log(lite?'Light':'Detailed','· trackpad, grilles, adapters, handset lift and return with both motion preferences')
}
for(const rate of [44100,48000])for(const id of ['mic','buds','aiaiai','ath','desk','fan','phone','chair']){
 const versions=[true,false].map(open=>movement(id,open,rate))
 assert.notDeepEqual(versions[0],versions[1])
 for(const wave of versions){
  if(id==='phone')assert.equal(wave.length,Math.ceil(rate*.23))
  assert(wave.every(sample=>Number.isFinite(sample)&&Math.abs(sample)<.44))
  assert(wave.some(sample=>Math.abs(sample)>.045))
  assert(Math.abs(wave[0])<.001&&Math.abs(wave.at(-1))<.003)
 }
}
console.log('PASS · sixteen mechanical cues at two sample rates')
