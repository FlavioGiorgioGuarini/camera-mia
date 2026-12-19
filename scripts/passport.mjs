import assert from 'node:assert/strict'
import * as T from 'three'
import {travelCopy} from '../src/lib/travel-copy.ts'
import {inspection} from '../src/lib/inspection.ts'
import {parkMaps} from '../src/lib/park-maps.ts'
import {workbench} from '../src/lib/workbench.ts'

// Model, motion, projection, and shared texture checks without a GPU.
const empty=()=>{}
let words=[],photo,clone,rendered=0,worst=0
globalThis.Image=class {constructor(){photo=this}naturalWidth=424;naturalHeight=526}
globalThis.document={createElement(){
 const canvas={style:{},setAttribute:empty}
 const pen=new Proxy({canvas,createLinearGradient:()=>({addColorStop:empty}),measureText:()=>({width:45}),fillText:s=>words.push(s)},{get:(target,k)=>target[k]??empty})
 return Object.assign(canvas,{getContext:()=>pen})
}}
const projected=new T.Vector3()
const renderer={
 domElement:{width:830,height:970},getViewport:empty,getPixelRatio:()=>1,
 setViewport:empty,setScissor:empty,setScissorTest:empty,
 render(stage,camera){
  rendered++
  clone=stage.children[0].children[0]
  stage.updateMatrixWorld(true)
  camera.updateMatrixWorld(true)
  stage.traverseVisible(node=>{
   if(!node.isMesh)return
   const a=node.geometry.attributes.position
   for(let i=0;i<a.count;i++){
    projected.fromBufferAttribute(a,i).applyMatrix4(node.matrixWorld).project(camera)
    worst=Math.max(worst,Math.abs(projected.x),Math.abs(projected.y))
   }
  })
 }
}
const langs=['it','en','fr','es','ja','uk','ru','pl','pt-BR','ar','he','zh-Hans','ko','sw']
const seen=new Set()
for(const lang of langs){
 const {name,open,close,fields,stamps}=travelCopy(lang)
 assert(open&&close&&name)
 assert.equal(fields.length,4)
 assert.equal(stamps.length,3)
 seen.add(name)
}
assert.equal(seen.size,langs.length)
for(const lite of [true,false]){
 const desk=new T.Group(),tray=new T.Group()
 const lang=lite?'ar':'it',portrait='/art/traveller.webp'
 words=[]
 const source=workbench(desk,tray,lite,lang,portrait)
 const copy=travelCopy(lang)
 for(const s of [copy.name,...copy.fields.flat(),...copy.stamps])assert(words.includes(s),s)
 assert.equal(source.userData.id,'passport')
 assert.equal(photo.src,portrait)
 const {min,max}=new T.Box3().setFromObject(source,true)
 assert(min.y>=.0259&&min.y<.0262&&max.y<.1475,'passport rests on felt, clears shelf')
 assert(min.x>-.108&&max.x<.108&&min.z>-.306&&max.z<-.131,'inside recess')
 const preview=inspection(renderer,source,'test',false)
 const draw=(n=1)=>{for(let i=0;i<n;i++)preview.draw(1/30,null)}
 draw(7);assert.equal(clone.userData.openT,0)
 draw(15);assert(clone.userData.openT>0&&clone.userData.openT<1)
 const halfway=clone.userData.openT
 preview.cover(false);draw(2);assert(clone.userData.openT<halfway)
 preview.cover(true);draw(36)
 assert.equal(clone.userData.openT,1);assert.equal(source.userData.openT,0)
 const page='DOMAIN · profile'
 assert.equal(clone.getObjectByName(page).visible,true)
 assert.equal(source.getObjectByName(page).visible,false)
 assert.equal(clone.getObjectByName(page).material.map,source.getObjectByName(page).material.map)
 const before=rendered
 draw(2);assert.equal(rendered,before)
 parkMaps(source)
 photo.onload();draw(2);assert.equal(rendered,before+1)
 assert.equal(photo.onload,null)
 for(let i=0;i<6;i++){preview.rotate(0);draw(15)}
 preview.cover(false);draw(32)
 assert.equal(clone.userData.openT,0)
 const still=inspection(renderer,source,'test',true)
 still.draw(.001,null);assert.equal(clone.userData.openT,1)
 still.cover(false);still.draw(.001,null);assert.equal(clone.userData.openT,0)
}
assert(worst<.998,'projected bounds '+worst)
console.log('PASS · passport, 14 languages, both quality tiers, clearances, hinge, opening reversal, motion preference, late portrait, viewport '+worst.toFixed(3))
