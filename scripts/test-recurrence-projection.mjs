import {registerHooks} from 'node:module'
import {readFileSync} from 'node:fs'
import {strict as assert} from 'node:assert'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {bosses} from '../src/lib/crossing/journey.ts'
registerHooks({resolve(name,c,next){
 return next(name.startsWith('.')&&!name.endsWith('.ts')&&!name.endsWith('.js')?name+'.ts':name,c)
}})
const {projection}=await import('../src/lib/crossing/projection.ts')
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
globalThis.document={createElement:()=>({getContext:()=>({createRadialGradient:()=>({addColorStop(){}}),fillRect(){}})})}
const disk=url=>readFileSync('public/'+url.replace(/^\/camera-mia\//,''))
const oldFetch=globalThis.fetch
globalThis.fetch=async url=>{
 const path=url.url??url
 return path.startsWith('blob:')?oldFetch(url):new Response(disk(path))
}
GLTFLoader.prototype.loadAsync=async function(url){return this.parseAsync(Uint8Array.from(disk(url)).buffer,'')}
T.TextureLoader.prototype.loadAsync=async function(){return new T.Texture()}
const titles=new Set()
const start=new AbortController()
start.abort()
await assert.rejects(projection('usher:0',0,false,false,start.signal),err=>err.name==='AbortError')
await assert.rejects(projection('usher:0',3,false,false,new AbortController().signal),RangeError)
let frames=0
for(const key of [...Object.values(bosses).flat(),'fishing:0']){
 for(let i=0;i<3;i++){
  const ctl=new AbortController()
  const reel=await projection(key,i,i===1,false,ctl.signal)
  assert(!titles.has(reel.name))
  titles.add(reel.name)
  const {scene}=reel.frame(0)
  const materials=new Set(),released=new Set()
  scene.traverse(o=>{
   if(!o.material)return
   for(const m of [o.material].flat()){
    if(materials.has(m))continue
    materials.add(m)
    m.addEventListener('dispose',()=>released.add(m))
   }
  })
  for(const time of [.4,1,1.64,3,4,5,6]){
   const {camera}=reel.frame(time)
   scene.updateMatrixWorld(true);camera.updateMatrixWorld(true)
   const view=new T.Frustum().setFromProjectionMatrix(new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
   let seen=0
   scene.children[0].traverseVisible(obj=>{
    assert(obj.matrixWorld.elements.every(Number.isFinite))
    if(obj.isMesh&&view.intersectsObject(obj))seen++
   })
   if(time>=3)assert(seen>0,key+' '+i+' '+time)
   frames++
  }
  ctl.abort()
  assert.equal(scene.children.length,0)
  assert.equal(released.size,materials.size,key)
 }
}
assert.equal(titles.size,90)
console.log('PASS ·',titles.size,'distinct reels,',frames,'poses, camera frustum, disposal and abort')
