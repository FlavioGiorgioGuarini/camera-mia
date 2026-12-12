import {follow} from '../src/lib/look.ts'
import {PerspectiveCamera, Vector3} from 'three'
import {strict as assert} from 'node:assert'
const c = new PerspectiveCamera()
for(const x of [-55,55])for(const y of [-55,55])for(const view of ['room','archive','domain']){
 const d=follow(x,y,1,view==='domain'?-1:1)
 if(view==='room') c.lookAt(Math.cos(d.yaw)*Math.cos(d.pitch),Math.sin(d.pitch),Math.sin(d.yaw)*Math.cos(d.pitch))
 else c.rotation.set(d.pitch,view==='domain'?d.yaw:-d.yaw,0,'YXZ')
 const dir=c.getWorldDirection(new Vector3())
 assert.equal(Math.sign(view==='room'?dir.z:dir.x),Math.sign(x))
 assert.equal(Math.sign(dir.y),-Math.sign(y))
}
console.log('12/12 directional camera projections')
