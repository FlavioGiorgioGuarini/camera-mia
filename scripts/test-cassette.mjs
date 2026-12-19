import assert from 'node:assert/strict'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {wind} from '../src/lib/lift.ts'
import {winding} from '../src/lib/cassette-transport.ts'
import {inspection} from '../src/lib/inspection.ts'

const hook=registerHooks({resolve(name,context,next){
 return next(['./objects-foley','./cassette-transport'].includes(name)?name+'.ts':name,context)
}})
const {cassette}=await import('../src/lib/cassette.ts')
hook.deregister()
const pen=new Proxy({},{get:()=>()=>{}})
globalThis.document={createElement(){return {getContext:()=>pen,setAttribute(){}}}}
const v=(...p)=>new T.Vector3(...p)

// Apply the desktop's per-pivot batching rule. Moving mesh buffers must
// survive the merge and be shared with the inspector's cloned hierarchy.
function batch(source,reels){
 const fixed=new Set([source,...reels]),groups=new Map()
 source.updateMatrixWorld(true)
 source.traverse(o=>{
  if(!o.isMesh||o.material.transparent||fixed.has(o))return
  let root=o.parent
  while(!fixed.has(root))root=root.parent
  if(!groups.has(root))groups.set(root,new Map())
  const materials=groups.get(root)
  if(!materials.has(o.material))materials.set(o.material,[])
  materials.get(o.material).push(o)
 })
 for(const [root,materials] of groups)for(const [mat,parts] of materials){
  if(parts.length<2)continue
  const inv=root.matrixWorld.clone().invert()
  const buffers=parts.map(o=>{
   const g=o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()
   return g.applyMatrix4(inv.clone().multiply(o.matrixWorld))
  })
  const g=mergeGeometries(buffers)
  assert(g)
  root.add(new T.Mesh(g,mat))
  for(const p of parts)p.removeFromParent()
 }
}
const initial=winding(0)
let slip=0,area=0
for(const fps of [20,30,60,120])for(const side of [0,1]){
 let a=initial
 for(let i=1;i<=6*fps;i++){
  const t=i/fps,b=winding(wind(side,t))
  const advance=47.625*(wind(side,(i-1)/fps)-wind(side,t))
  slip=Math.max(slip,Math.abs((b.left-a.left)*(b.supply+a.supply)/2-advance),
   Math.abs((b.right-a.right)*(b.takeup+a.takeup)/2-advance))
  area=Math.max(area,Math.abs(b.supply**2+b.takeup**2-initial.supply**2-initial.takeup**2))
  a=b
 }
}
assert(slip<1e-10&&area<1e-10)
assert(winding(wind(0,6)).supply<initial.supply)
assert(winding(wind(1,6)).supply>initial.supply)
for(const lite of [true,false]){
 const source=new T.Group()
 source.userData.id='tape'
 const reels=cassette(source,lite)
 batch(source,reels)
 const film=source.getObjectByName('ETNA · Magnetic tape')
 const p=film.geometry.attributes.position
 const at=i=>v().fromBufferAttribute(p,i)
 let draws=0,triangles=0,contact=0
 source.traverse(o=>{
  if(!o.isMesh)return
  draws++
  triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
 })
 assert(draws<=26&&triangles<=(lite?16796:28684))
 function first(x,y,z,dx,dy,dz){
  source.updateMatrixWorld(true)
  return new T.Raycaster(v(x,y,z).multiplyScalar(.001),v(dx,dy,dz)).intersectObject(source)
   .find(h=>!h.object.material.transparent)?.object
 }
 for(const s of [-1,1])for(const face of [-1,1]){
  assert(!first(s*22.5,2,face*25,0,0,-face),'blocked spindle')
  assert(first(s*5.95,2,face*25,0,0,-face)===film,'static insert in centre window')
 }
 assert(first(0,-60,0,0,1,0)===film,'bottom slot closed')
 let stage,frames=0
 const preview=inspection({domElement:{width:960,height:540},getPixelRatio:()=>1,getViewport(){},
  setViewport(){},setScissor(){},setScissorTest(){},render(s){stage=s;frames++}},source,'ETNA',false)
 for(const seconds of [0,wind(0,.3),wind(0,6),wind(0,6)+wind(1,1.8),0,-1e5,1e5,0]){
  reels.wind(seconds)
  const revision=p.version
  reels.wind(seconds)
  assert.equal(p.version,revision)
  preview.draw(1/60,null)
  for(const name of ['supply','takeup'])assert(stage.getObjectByName(name).quaternion.equals(source.getObjectByName(name).quaternion))
  assert(stage.getObjectByName(film.name).geometry===film.geometry)
  const n=lite?32:64,half=p.count/2
  for(const start of [0,half]){
   const k=start+n*6,dir=start?1:-1
   const outgoing=at(k),guide=at(k+2)
   assert(outgoing.distanceTo(at(start+1))<.00001)
   const tangent=guide.clone().sub(outgoing).normalize()
   for(const [point,x,y] of [[outgoing,dir*22.5,2],[guide,dir*44,-25.85]]){
    const radius=point.clone().sub(v(x,y,point.z))
    contact=Math.max(contact,Math.abs(radius.dot(tangent)))
   }
   assert(Math.abs(at(k+1).z-outgoing.z-3.81)<1e-6)
  }
 }
 assert(contact<.00001)
 assert(reels[0].rotation.z===0&&reels[1].rotation.z===0)
 assert(frames>=8)
 console.log('PASS · inspected cassette',{lite,draws,triangles,contact,slip,area,frames})
}
