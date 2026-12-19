import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {registerHooks} from 'node:module'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

const hooks=registerHooks({resolve(id,c,next){
 return next(/^\.\/[a-z-]+$/.test(id)?id+'.ts':id,c)
}})
const {bedside}=await import('../src/lib/bedside.ts').finally(()=>hooks.deregister())
const data=readFileSync(process.argv[2]??new URL('../public/room/dyson.glb',import.meta.url))
globalThis.self=globalThis
globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}})
const {scene}=await new GLTFLoader().parseAsync(Uint8Array.from(data).buffer,'')
const close=(a,b,tolerance=1e-6)=>assert(Math.abs(a-b)<tolerance,a+' vs '+b)
const bounds=o=>new T.Box3().setFromObject(o,true)
const vector=new T.Vector3(),world=new T.Vector3()
const tabletop=.217,cover=tabletop+.054
const angles=[]
for(const lite of [true,false]){
 const night=new T.Group(),holder=new T.Group()
 const fan=bedside(night,holder,lite,false,Promise.resolve(scene.clone()))
 await fan.ready
 night.updateMatrixWorld(true);holder.updateMatrixWorld(true)
 const get=name=>night.getObjectByName(name)
 const books=[1,2,3].map(i=>get('Notebook '+i))
 for(const [i,book] of books.entries())close(bounds(book).min.y,tabletop+.018*i)
 for(const [i,card] of get('Cards').children.slice(0,4).entries()){
  close(bounds(card).min.y,tabletop+i*.001)
  close(bounds(card).max.y,tabletop+(i+1)*.001)
 }
 const pencil=bounds(get('Pencil'))
 close(pencil.min.y,tabletop)
 for(const obj of [...books,get('Cards')])assert(!pencil.intersectsBox(bounds(obj)))
 for(let i=1;i<=3;i++)close(bounds(get('PET '+i)).min.y,tabletop)
 close(bounds(holder.getObjectByName('PET 4')).min.y,.0195)
 const glasses=get('Reading glasses')
 close(bounds(glasses).min.y,cover)
 const temples=glasses.children.filter(o=>o.name==='Folded temple')
 assert.equal(temples.length,2)
 for(const arm of temples)close(bounds(arm).min.y,cover)
 const inv=books[2].matrixWorld.clone().invert()
 for(const piece of glasses.children){
  const vertices=piece.geometry.attributes.position
  const transform=inv.clone().multiply(piece.matrixWorld)
  for(let i=0;i<vertices.count;i++){
   vector.fromBufferAttribute(vertices,i).applyMatrix4(transform)
   assert(Math.abs(vector.x)<.0915&&Math.abs(vector.z)<.06,'overhang')
   assert(vector.y>=.018-1e-7,'inside the cover')
   if(Math.abs(vector.x+.414*.183)<.003)assert(vector.y>=.0182,'inside the elastic')
  }
 }
 const lenses=get('Lens pair')
 assert(lenses.material.transparent&&!lenses.material.depthWrite&&lenses.material.forceSinglePass)
 assert(!lenses.castShadow)
 const normal=lenses.geometry.attributes.normal
 for(let i=0;i<normal.count;i++)assert(normal.getY(i)>.85)
 const shade=get('Bedside contact')
 assert(!shade.castShadow&&!shade.material.depthWrite&&shade.geometry.attributes.color.itemSize===4)
 const foot=get('Dyson_Fan_Fot'),motor=get('oscillation')
 close(fan.base.rotation.y,-Math.PI/4);close(fan.base.scale.x,.89)
 const fixed=foot.matrixWorld.clone(),box=bounds(foot)
 close(box.min.y,tabletop)
 assert(box.min.x>-.345&&box.max.z<.4975)
 const outlet=get('Lead sleeve').geometry.parameters.path
 // A horizontal probe hits the actual rear shell between the sleeve ends.
 for(const t of [0,1]){
  const p=outlet.getPoint(t)
  const centre=new T.Vector3(-.142,p.y,.298),direction=centre.clone().sub(p).normalize()
  const origin=centre.clone().addScaledVector(direction,-.25)
  const [hit]=new T.Raycaster(origin,direction).intersectObject(foot)
  assert(hit)
  assert.equal(centre.distanceTo(p)>centre.distanceTo(hit.point),!!t)
 }
 const lead=get('Fan lead').geometry.attributes.position
 for(let i=0;i<lead.count;i++)if(lead.getX(i)>=-.345)assert(lead.getY(i)>=tabletop)
 let tris=0
 const sets=new Map()
 for(const group of [night,holder])group.traverse(o=>{
  if(!o.isMesh)return
  tris+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3
  if(!o.castShadow||fan.base.getObjectById(o.id))return
  if(!sets.has(o.material))sets.set(o.material,[])
  sets.get(o.material).push(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone())
 })
 assert(tris<=(lite?14732:20732))
 assert.equal(sets.size,7)
 for(const group of sets.values()){
  const combined=mergeGeometries(group)
  assert(combined,'room batching')
  combined.dispose();group.forEach(g=>g.dispose())
 }
 let minYaw=0,maxYaw=0
 for(let i=0;i<420;i++){
  fan.update(.5,true,1/60);night.updateMatrixWorld(true)
  minYaw=Math.min(minYaw,motor.rotation.y);maxYaw=Math.max(maxYaw,motor.rotation.y)
  motor.getWorldDirection(world).negate()
  assert(world.x>0&&world.z<0,'outlet facing a wall')
  assert(foot.matrixWorld.equals(fixed))
 }
 assert(minYaw<-.609&&maxYaw>.609)
 close(bounds(foot).min.y,tabletop)
 console.log('PASS · bedside',{lite,tris,clearanceMM:[(box.min.x+.345)*1000,(.4975-box.max.z)*1000].map(x=>x.toFixed(2))})
}
for(const hz of [18,30,60,120]){
 const table=new T.Group(),fan=bedside(table,new T.Group(),true,false,Promise.resolve(scene.clone()))
 await fan.ready
 const motor=table.getObjectByName('oscillation')
 for(let i=0;i<5*hz;i++)fan.update(1,true,1/hz)
 const on=motor.rotation.y
 fan.update(1,true,0);assert.equal(motor.rotation.y,on)
 for(let i=0;i<3*hz;i++)fan.update(1,false,1/hz)
 const off=motor.rotation.y
 fan.update(1,false,1/hz);assert.equal(motor.rotation.y,off)
 angles.push([on,off])
}
for(const [on,off] of angles){close(on,angles[0][0],1e-10);close(off,angles[0][1],1e-10)}
const table=new T.Group(),fan=bedside(table,new T.Group(),true,true,Promise.resolve(scene.clone()))
await fan.ready
fan.update(1,true,1/30)
const fixed=table.getObjectByName('oscillation')
assert.equal(fixed.rotation.y,0)
assert(fixed.children.find(c=>c.material?.isMeshBasicMaterial).material.color.g>1)
console.log('PASS · motor at 18/30/60/120 Hz, pause, coast to rest and reduced motion')
