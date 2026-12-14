import assert from 'node:assert/strict'
import {duration,defaultPattern,voice,panFor} from '../src/lib/groove.ts'
import {controller,nearestPad} from '../src/lib/push.ts'
import {Group,Vector3,Raycaster,Box3} from 'three'
import {createHash} from 'node:crypto'

for(const bpm of [55,96,180])for(const amount of [0,.08,.38]){
 const lengths=Array.from({length:8},(_,i)=>duration(i,bpm,amount))
 assert(Math.min(...lengths)>.1)
 assert(Math.abs(lengths.reduce((sum,n)=>sum+n,0)-240/bpm)<1e-8)
}
const hashes=new Set()
for(let n=1;n<=64;n++){
 const data=voice(n,.46,44100)
 assert(data.every(s=>Number.isFinite(s)&&Math.abs(s)<1.001))
 assert.equal(Math.abs(data[0]),0)
 assert.equal(Math.abs(data.at(-1)),0)
 assert(Math.abs(panFor(n))<1)
 hashes.add(createHash('sha256').update(data).digest('hex'))
}
assert.equal(hashes.size,64)
assert.equal(nearestPad(.199,.173),0)
assert(defaultPattern.every(n=>n>0&&n<=64))
const context={scale(){},translate(){},fillRect(){},fillText(){}}
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {getContext:()=>context}
}}
for(const lite of [true,false]){
 const root=new Group(),board=controller(root,lite,'Camera mia')
 const extents=new Box3().setFromObject(root,true)
 assert(Math.abs(extents.min.y+.028)<.001)
 const top=(x,z)=>new Raycaster(new Vector3(x,.3,z),new Vector3(0,-1,0)).intersectObject(root)[0]
 for(let i=0;i<64;i++){
  const hit=top(-.103+.029125*(i%8),-.016625+.021875*(i>>3))
  assert.equal(nearestPad(hit.point.x,hit.point.z),i+1)
  assert.equal(hit.instanceId,i)
  assert.equal(hit.object,board.pads)
 }
 for(let i=0;i<8;i++){
  let node=top(-.103+.029125*i,-.137).object
  while(node&&node.userData.encoder===undefined)node=node.parent
  assert.equal(node.userData.encoder,i)
 }
 const colors=board.pads.instanceColor
 board.update(.03,[.1,.4,.7],new Set([1,9]),0,[1,0,0,0,0,0,0,0,1],92,false)
 assert(colors.getX(0)>colors.getX(1)&&colors.getX(8)>colors.getX(9))
 const version=colors.version
 board.update(.03,[.1,.4,.7],new Set([1,9]),0,[1,0,0,0,0,0,0,0,1],92,false)
 assert.equal(colors.version,version)
}
console.log('64 voices, clock, polyphonic feedback, pad and encoder hit tests OK')
