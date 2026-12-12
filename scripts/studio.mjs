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
