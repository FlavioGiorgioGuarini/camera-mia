import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {parkMaps,parkStudio} from '../src/lib/park-maps.ts'

// A shared mesh, an invisible copy and per-instance data survive parking.
{
 const studio=new T.Group(),geo=new T.BoxGeometry(),mat=new T.MeshBasicMaterial()
 const keys=new T.InstancedMesh(geo,mat,2),hidden=new T.Mesh(geo,mat)
 const shape=new T.InstancedMesh(geo,mat,1)
 const weights=shape.morphTexture=new T.DataTexture(new Float32Array([1]),1,1,T.RedFormat,T.FloatType)
 const start=geo.attributes.position.array.slice()
 keys.setMatrixAt(1,new T.Matrix4().makeTranslation(3,4,5))
 hidden.visible=false
 studio.add(keys,hidden,shape)
 let shared=0,instances=0
 geo.addEventListener('dispose',()=>shared++)
 keys.addEventListener('dispose',()=>instances++)
 mat.addEventListener('dispose',()=>assert.fail('studio material released'))
 parkMaps(studio,true)
 assert.deepEqual([shared,instances],[0,0])
 parkStudio(studio)
 assert.deepEqual([shared,instances],[1,1])
 assert.equal(shape.morphTexture,weights)
 assert.deepEqual(geo.attributes.position.array,start)
 const result=new T.Matrix4()
 keys.getMatrixAt(1,result)
 assert.ok(result.equals(new T.Matrix4().makeTranslation(3,4,5)))
 assert.equal(studio.children.length,3)
}

const scope=new URL('../src/lib/',import.meta.url)
const hooks=registerHooks({resolve(name,context,next){
 if(context.parentURL?.startsWith(scope.href)&&/^\.\/[a-z-]+$/.test(name))name+='.ts'
 return next(name,context)
}})
const {interiorMaps}=await import('../src/lib/interior.ts').finally(()=>hooks.deregister())
const {retireUndercoats}=await import('../src/lib/patina.ts')

// Hold all requests, deliver in a different order and simulate one missing
// WebP and one late response after disposal. The materials must work immediately.
const original=T.ImageLoader.prototype.load,pixel=globalThis.ImageData
globalThis.ImageData??=class ImageData{
 constructor(data,width,height){Object.assign(this,{data,width,height})}
}
try{
 for(const lite of [true,false]){
  const requests=[]
  T.ImageLoader.prototype.load=function(url,success,_,error){requests.push({url,success,error})}
  const maps=interiorMaps(lite)
  const oak=lite?['materials/oak-albedo','materials/oak-normal','materials/oak-roughness']:['finish/deck','finish/deck-n','finish/deck-r']
  assert.deepEqual(requests.map(r=>r.url),[...oak,'materials/weave-normal','materials/weave-roughness'].map(p=>'/camera-mia/'+p+'.webp'))
  const cloth=new T.MeshStandardMaterial({normalMap:maps[3],roughnessMap:maps[4]})
  const bag=cloth.clone()
  for(const [i,m] of maps.entries()){
   assert.ok(m.version>0)
   assert.deepEqual([...m.image.data],i===1||i===3?[128,128,255,255]:[255,255,255,255])
   assert.deepEqual(m.repeat.toArray(),i<3?[1.96,2.1]:[5,5])
   assert.equal(m.wrapS,T.RepeatWrapping)
   assert.equal(m.wrapT,T.RepeatWrapping)
   assert.equal(m.anisotropy,lite?2:8)
   assert.equal(m.colorSpace,i===0?T.SRGBColorSpace:T.NoColorSpace)
  }
  const image={width:2048,height:2048}
  const surfaces=new T.Mesh(new T.PlaneGeometry(),[cloth,bag,cloth])
  const plate=new T.WebGLRenderTarget()
  cloth.alphaMap=plate.texture
  let unloads=0
  maps[3].addEventListener('dispose',()=>unloads++)
  plate.texture.addEventListener('dispose',()=>assert.fail('offscreen texture owned by target'))
  parkMaps(surfaces,true)
  assert.equal(unloads,0)
  parkMaps(surfaces)
  assert.equal(unloads,1,'one upload shared across materials')
  let freed=0
  maps[3].addEventListener('dispose',()=>{freed++;assert.equal(maps[3].image.width,1)})
  requests[3].success(image)
  assert.equal(freed,1)
  assert.equal(bag.normalMap.image,image)
  assert.equal(bag.normalMap.version,2)
  requests[4].error(new Error('404'))
  assert.equal(bag.roughnessMap.image.width,1)
  maps[1].dispose()
  requests[1].success(image)
  assert.equal(maps[1].image.width,1)
  requests[2].success(image)
  assert.equal(maps[0].image.width,1)
  let retired=0
  maps[0].addEventListener('dispose',()=>{retired++})
  retireUndercoats();retireUndercoats()
  assert.equal(retired,2)
  requests[0].success(image)
  retireUndercoats()
  assert.equal(retired,3)
  assert.equal(maps[0].image,image)
  assert.equal(maps[0].colorSpace,T.SRGBColorSpace)
  assert.deepEqual(maps[0].repeat.toArray(),[1.96,2.1])
 }
 const previousBitmap=globalThis.createImageBitmap
 try{
  for(const index of [0,3])for(const action of ['upload','park','dispose','late','unsupported']){
   const requests=[]
   T.ImageLoader.prototype.load=function(url,success){requests.push({url,success})}
   const maps=interiorMaps(true,true)
   const texture=maps[index],size=index===0?2048:1024,image={width:size,height:size}
   assert.equal(texture.colorSpace,index===0?T.SRGBColorSpace:T.NoColorSpace)
   let closed=0,uploaded=0
   const bitmap={close(){closed++}}
   globalThis.createImageBitmap=async (source,options)=>{
    assert.equal(source,image)
    assert.equal(options.imageOrientation,'flipY')
    if(action==='unsupported')throw Error('unsupported')
    return bitmap
   }
   texture.onUpdate=()=>{uploaded++}
   const ready=requests[index].success(image)
   if(action==='late')texture.dispose()
   await ready
   if(action==='late')assert.equal(texture.image.width,1)
   else{
    assert.equal(texture.image,action==='unsupported'?image:bitmap)
    const revision=texture.version
    if(action==='park')parkMaps(new T.Mesh(new T.PlaneGeometry(),new T.MeshStandardMaterial({map:texture})))
    else if(action==='dispose')texture.dispose()
    else texture.onUpdate(texture)
    assert.equal(texture.image,image)
    assert.equal(texture.version,revision)
    assert.equal(uploaded,Number(action==='upload'||action==='unsupported'))
   }
   for(const map of maps)map.dispose()
   assert.equal(closed,Number(action!=='unsupported'))
  }
 }finally{
  if(previousBitmap===undefined)delete globalThis.createImageBitmap
  else globalThis.createImageBitmap=previousBitmap
 }
}finally{
 T.ImageLoader.prototype.load=original
 if(pixel===undefined)delete globalThis.ImageData
}
console.log('Studio surfaces · both profiles usable before download, clones, failures and disposal checked')
