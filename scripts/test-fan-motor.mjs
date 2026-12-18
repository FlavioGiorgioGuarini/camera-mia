import * as T from 'three'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import assert from 'node:assert/strict'
const hooks=registerHooks({resolve(name,context,next){
 return next(name==='./base'?'./base.ts':name,context)
}})
const {mountDyson,loadDyson}=await import('../src/lib/dyson.ts').finally(()=>hooks.deregister())
const fetchBlob=globalThis.fetch
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
let attempts=0
globalThis.fetch=async url=>{
 if(String(url.url??url).startsWith('blob:'))return fetchBlob(url)
 assert.equal(url,'/camera-mia/room/dyson.glb')
 if(++attempts===1)return new Response(null,{status:503})
 return new Response(readFileSync('public/room/dyson.glb'))
}
for(const reduced of [false,true]){
 const table=new T.Group()
 const fan=mountDyson(table,loadDyson(),false,reduced)
 await fan.ready
 const fixed=table.getObjectByName('Dyson_Fan_Fot')
 const top=table.getObjectByName('Dyson_Fan_Top')
 const motor=table.getObjectByName('oscillation')
 assert(fixed&&top&&motor&&motor.children.includes(top))
 const pos=o=>{o.updateWorldMatrix(true,false);return o.matrixWorld.toArray()}
 // Pin the direction to the wordmark in the supplied texture, independently
 // of the rotation chosen by the room. Sample the front at logo height.
 const ray=new T.Raycaster(new T.Vector3(0,.121,-.2),new T.Vector3(0,0,1))
 const local=top.clone()
 local.updateMatrixWorld(true)
 const [logo]=ray.intersectObject(local)
 assert(logo.uv.distanceTo(new T.Vector2(.728,.0845))<.004)
 const led=motor.children.find(c=>c.material?.isMeshBasicMaterial)
 const axis=new T.Vector3(),v=new T.Vector3()
 function checkFront(){
  motor.getWorldPosition(axis)
  for(const point of [top.localToWorld(v.copy(logo.point)),led.getWorldPosition(new T.Vector3())]){
   point.sub(axis)
   assert(point.x>0&&point.z<0,'Dyson outlet and indicator must face away from both walls')
  }
 }
 checkFront()
 const foot=pos(fixed),idle=pos(top)
 // Measure the circular foot itself, not the corners of its rotated local box.
 const face=()=>new T.Box3().setFromObject(fixed,true)
 assert(Math.abs(face().min.y)<.00001)
 assert(face().max.z<.497&&face().min.x>-.345)
 for(let i=0;i<60;i++)fan.update(0,false,1/60)
 assert.deepEqual(pos(top),idle)
 for(let i=0;i<100;i++){fan.update(1,true,1/60);checkFront()}
 assert.deepEqual(pos(fixed),foot)
 if(reduced)assert.deepEqual(pos(top),idle)
 else assert(motor.rotation.y>.5)
 for(let i=0;i<200;i++){fan.update(1,true,1/60);checkFront()}
 if(!reduced)assert(motor.rotation.y<-.5)
 for(let i=0;i<180;i++){fan.update(1,false,1/60);checkFront()}
 const stopped=pos(top)
 for(let i=0;i<60;i++)fan.update(1,false,1/60)
 assert.deepEqual(pos(top),stopped)
 assert.deepEqual(pos(fixed),foot)
}
assert.equal(attempts,3)
console.log('PASS · Dyson retry, wordmark and LED facing room, table contact, stationary foot, powered sweep, coast to rest and reduced motion')
