import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {Group,Box3,Vector3,Mesh,ShaderLib} from 'three'
import {assembly} from '../src/lib/parts-view.ts'
import {mxMaster,mxControlName,mxPartName} from '../src/lib/mx-master.ts'
import {mxNotes} from '../src/lib/mx-notes.ts'
import {partsLabels} from '../src/lib/parts-labels.ts'
import {m96} from '../src/lib/m96-model.ts'

const controls='left right middle wheel thumbWheel mode forward back gesture haptic power easy'.split(' ')
const langs='it en fr es ja uk ru pl pt-BR ar he zh-Hans ko sw'.split(' ')
const dictionary=JSON.parse(readFileSync(new URL('../src/lib/m96-labels.json',import.meta.url)))
const canvas=new Proxy({},{get:()=>()=>{}})
globalThis.document={createElement:()=>({getContext:()=>canvas})}
const close=(a,b)=>assert.ok(Math.abs(a-b)<.000001,[a,b].join(' != '))
for(const lang of langs){
 assert.equal(partsLabels(lang).length,16)
 assert.ok(partsLabels(lang).every(Boolean))
 assert.equal(dictionary[lang].length,10)
 for(const id of controls)assert.ok(mxControlName(id,lang))
}
function snapshot(node){
 node.updateMatrixWorld(true)
 const result=[]
 node.traverse(obj=>result.push([obj.visible,...obj.matrixWorld.toArray(),obj.material?.uuid]))
 return result
}
function exercise(rig,n){
 const live=snapshot(rig.root)
 const {arrange,parts,model,ghost,light}=assembly(rig)
 assert.equal(parts.length,n)
 arrange(0,-1,false)
 const initial=snapshot(model)
 for(const p of parts)assert.equal(p.node.visible,!p.hidden)
 for(const pct of [.01,.23,.5,.75,1]){
  arrange(pct,-1,false)
  model.updateMatrixWorld(true)
  for(const p of parts){
   assert.ok(p.node.visible)
   const size=new Box3().setFromObject(p.node).getSize(new Vector3())
   assert.ok(size.length()>0&&size.length()<.6)
  }
 }
 for(let i=0;i<parts.length;i++){
  arrange(1,i,false)
  assert.deepEqual(parts.filter(p=>p.node.visible),[parts[i]])
  arrange(1,i,true)
  parts.forEach(({node},j)=>node.traverse(mesh=>{
   if(mesh instanceof Mesh)assert.equal(mesh.material===ghost,i!==j)
  }))
 }
 arrange(0,-1,false)
 assert.deepEqual(snapshot(model),initial)
 assert.deepEqual(snapshot(rig.root),live)
 return {arrange,model,parts,light}
}
for(const lite of [true,false]){
 const board=m96(new Group(),lite,false,'en')
 const kb=exercise(board,6)
 const other=kb.model.getObjectByName(board.keys.name)
 assert.equal(other.instanceMatrix,board.keys.instanceMatrix)
 assert.equal(other.instanceColor,board.keys.instanceColor)
 const mouse=mxMaster(lite)
 for(const lang of langs){
  const notes=new Set()
  for(const part of mouse.parts){
   assert.ok(mxPartName(part.id,lang))
   const text=mxNotes(lang,part.id)
   assert.ok(text?.length>8);notes.add(text)
   assert.ok(mouse.anchor(part.id).toArray().every(Number.isFinite))
  }
  assert.equal(notes.size,12)
 }
 const box=new Box3().setFromObject(mouse.root,true)
 const size=box.getSize(new Vector3())
 close(size.x,.08835);close(size.y,.0508);close(size.z,.12815);close(box.min.y,0)
 const copy=exercise(mouse,12)
 const materials=new Set()
 mouse.root.traverse(o=>{if(o.isMesh)materials.add(o.material)})
 const signals=copy.parts.map(({node})=>{
  let signal
  node.traverse(o=>{
   if(!o.isMesh||!o.material.isMeshStandardMaterial)return
   assert(!materials.has(o.material),'Lighting must not tint the real desk')
   const shader={fragmentShader:ShaderLib.standard.fragmentShader,uniforms:{}}
   o.material.onBeforeCompile(shader)
   assert(shader.fragmentShader.includes('mxScan.x'))
   if(signal)assert.equal(shader.uniforms.mxFocus.value,signal.focus)
   signal={focus:shader.uniforms.mxFocus.value,scan:shader.uniforms.mxScan.value}
  })
  assert(signal)
  return signal
 })
 for(let i=0;i<12;i++){
  copy.light(840,1,i)
  assert.deepEqual(signals.map(s=>s.focus.x),signals.map((_,n)=>Number(i===n)))
 }
 copy.light(840,.5,-1,{members:[2,4,6],mix:1})
 assert.deepEqual(signals.map(s=>s.focus.y),signals.map((_,n)=>Number([2,4,6].includes(n))))
 assert(signals.every(s=>s.scan.x>0&&s.scan.x<1))
 copy.light(840,0,-1)
 assert(signals.every(s=>s.focus.length()===0&&s.scan.x>1))
 const stages=Array.from({length:41},(_,i)=>i/40)
 const transforms=f=>{
  copy.arrange(f,-1,false)
  copy.model.updateMatrixWorld(true)
  return copy.parts.map(p=>p.node.matrixWorld.toArray())
 }
 const path=stages.map(transforms)
 for(let i=40;i>=0;i--)assert.deepEqual(transforms(stages[i]),path[i])
 const wheel=node=>node.getObjectByProperty('name','wheel').children.find(o=>o.userData.mxControl==='wheel')
 mouse.tick(0)
 for(const id of controls)mouse.input(id)
 mouse.tick(.03);copy.arrange(.47,-1,false)
 assert.deepEqual(mouse.read(),{on:false,slot:1,ratchet:true})
 close(wheel(copy.model).rotation.x,wheel(mouse.root).rotation.x)
 assert.notEqual(wheel(copy.model).rotation.x,0)
 mouse.reset()
 assert.deepEqual(mouse.read(),{on:true,slot:0,ratchet:false})
 const thumb=mouse.root.getObjectByName('thumb').children.find(o=>o.userData.mxControl==='thumbWheel')
 for(const hz of [20,30,60,120])for(const ratchet of [false,true]){
  mouse.reset();mouse.tick(0)
  if(ratchet)mouse.input('mode')
  mouse.input('wheel');mouse.input('thumbWheel',-1)
  for(let i=1;i<=hz;i++)mouse.tick(i/hz)
  const drag=ratchet?16:4.7
  close(wheel(mouse.root).rotation.x,9*(1-Math.exp(-drag))/drag)
  close(thumb.rotation.z,-7*(1-Math.exp(-9))/9)
 }
 mouse.reset()
 const grip=new Group()
 grip.add(mouse.root);mouse.root.position.y=-.025
 for(let i=0;i<=24;i++){
  grip.rotation.y=.74*i/24
  grip.position.set(.357,.01,.015)
  grip.updateMatrixWorld(true)
  const b=new Box3().setFromObject(grip)
  assert.ok(b.max.x<.449&&b.min.x>.198&&b.max.z<.17&&b.min.z>-.17&&b.max.y<.066)
 }
 console.log(lite?'light':'detailed','· 12 MX parts, 12 controls, 6 M96 layers, isolation, x-ray, reversible close, tray bounds')
}
const source=file=>readFileSync(new URL('../src/'+file,import.meta.url),'utf8')
assert.ok(source('lib/room.ts').includes('awardsView:'))
assert.ok(source('lib/parts-card.ts').includes("award('object','exploded')"))
assert.ok(source('main.ts').includes('e.preventDefault()\n  if(!e.repeat&&card.open)card.close()'))
console.log('14 languages · shared buffers and existing trophy hook preserved')
