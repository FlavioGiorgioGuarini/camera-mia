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
 const foot=pos(fixed),idle=pos(top)
 const face=()=>new T.Box3().setFromObject(fixed)
 assert(Math.abs(face().min.y)<.00001)
 assert(face().max.z<.497&&face().min.x>-.345)
 for(let i=0;i<60;i++)fan.update(0,false,1/60)
 assert.deepEqual(pos(top),idle)
 for(let i=0;i<100;i++)fan.update(1,true,1/60)
 assert.deepEqual(pos(fixed),foot)
 if(reduced)assert.deepEqual(pos(top),idle)
 else assert(motor.rotation.y>.5)
 for(let i=0;i<180;i++)fan.update(1,false,1/60)
 const stopped=pos(top)
 for(let i=0;i<60;i++)fan.update(1,false,1/60)
 assert.deepEqual(pos(top),stopped)
 assert.deepEqual(pos(fixed),foot)
}
assert.equal(attempts,3)
console.log('PASS · Dyson retry, table contact, stationary foot, powered sweep, coast to rest and reduced motion')
