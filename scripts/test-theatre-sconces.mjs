import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import * as T from 'three'
import {buildBari,theatreFront} from '../src/lib/crossing/bari-map.ts'

const city=JSON.parse(readFileSync(process.argv[2]??new URL('../public/bari/bari.json',import.meta.url)))
const v=()=>new T.Vector3(),near=(a,b)=>Math.abs(a-b)<.0001

// Split the batched metal into actual connected parts. Bounding boxes alone
// won't catch a hook which passes beside the socket or a gap under the hood.
function parts(g){
 const vertices=Array.from({length:g.attributes.position.count},(_,i)=>v().fromBufferAttribute(g.attributes.position,i))
 const adjacent=new Map(),groups=[]
 for(let i=0;i<g.index.count;i+=3){
  const triangle=new T.Triangle(...[0,1,2].map(j=>vertices[g.index.getX(i+j)]))
  for(const p of [triangle.a,triangle.b,triangle.c]){
   if(!adjacent.has(p))adjacent.set(p,[])
   adjacent.get(p).push(triangle)
  }
 }
 while(adjacent.size){
  const stack=[adjacent.keys().next().value],tris=new Set(),box=new T.Box3()
  while(stack.length){
   const p=stack.pop()
   if(!adjacent.has(p))continue
   box.expandByPoint(p)
   for(const t of adjacent.get(p)){
    tris.add(t)
    stack.push(t.a,t.b,t.c)
   }
   adjacent.delete(p)
  }
  groups.push({box,tris:[...tris]})
 }
 return groups
}
const ray=new T.Ray(),hit=v()
function crossing(a,b){
 return a.some(t=>[[t.a,t.b],[t.b,t.c],[t.c,t.a]].some(([p,q])=>{
  ray.origin.copy(p)
  ray.direction.subVectors(q,p).normalize()
  return b.some(f=>ray.intersectTriangle(f.a,f.b,f.c,false,hit)&&p.distanceTo(hit)<=p.distanceTo(q)+1e-6)
 }))
}
const touch=(a,b)=>crossing(a,b)||crossing(b,a)
for(const high of [false,true])for(const chapter of [8,9]){
 const scene=new T.Group(),day={value:0}
 if(chapter===8)buildBari(scene,city,high,undefined,true)
 else theatreFront(scene,high,day)
 scene.updateMatrixWorld(true)
 const find=name=>scene.getObjectByName('Teatro Petruzzelli '+name)
 const frame=find('· Applique'),bulbs=find('· Opaline'),stone=find('box stone'),metal=find('box metal')
 const local=frame.matrixWorld,inverse=local.clone().invert()
 assert(local.equals(bulbs.matrixWorld)&&local.equals(find('· Serramenti').matrixWorld))
 const shade={...T.ShaderLib.basic,uniforms:{}}
 bulbs.material.onBeforeCompile(shade)
 if(chapter===8)assert.equal(shade.uniforms.uFoyerDay.value,1)
 else assert.equal(shade.uniforms.uFoyerDay,day)
 const bodies=parts(frame.geometry)
 const slabs=[]
 for(let i=0;i<metal.count;i++){
  const m=new T.Matrix4()
  metal.getMatrixAt(i,m)
  m.premultiply(inverse)
  if(near(v().setFromMatrixScale(m).x,.221))slabs.push(new T.Box3(v().setScalar(-.5),v().setScalar(.5)).applyMatrix4(m))
 }
 assert.equal(slabs.length,8)
 assert.equal(bulbs.count,8)
 let probes=0,stiles=0,seated=Infinity
 for(let i=0;i<bulbs.count;i++){
  const m=new T.Matrix4()
  bulbs.getMatrixAt(i,m)
  const {x,y,z}=v().setFromMatrixPosition(m)
  assert(near(Math.abs(x),1.63+i%4*2.983)&&near(y,5.63)&&near(z,1.78))
  const plate=slabs.find(b=>Math.abs(b.getCenter(v()).x-x)<.4)
  // Probe through the front face of the stone at the centre and near
  // all four corners of each casting. None may straddle a window.
  for(const u of [.05,.5,.95])for(const w of [.05,.5,.95]){
   const origin=plate.min.clone().lerp(plate.max,u)
   origin.y=T.MathUtils.lerp(plate.min.y,plate.max.y,w)
   origin.z=3
   const probe=new T.Raycaster(origin.applyMatrix4(local),v().set(0,0,-1).transformDirection(local))
   const [wall]=probe.intersectObject(stone,false)
   const depth=3-wall.distance-plate.min.z
   assert(depth>.01&&depth<.02,'unseated backplate at '+x)
   seated=Math.min(seated,depth)
   probes++
  }
  const fixture=bodies.filter(o=>Math.abs(o.box.getCenter(v()).x-x)<.55)
  const hook=fixture.find(o=>o.box.max.y>6.7)
  const hood=fixture.find(o=>o.box.min.y>5.8&&o.box.min.y<6)
  const cup=fixture.find(o=>o.box.min.y<5.29)
  const glass=parts(bulbs.geometry).flatMap(o=>o.tris).map(t=>new T.Triangle(...[t.a,t.b,t.c].map(p=>p.clone().applyMatrix4(m))))
  assert(hook.tris.some(t=>plate.intersectsTriangle(t)),'hook misses plate')
  assert(touch(hook.tris,hood.tris),'hook misses hood')
  assert(touch(hood.tris,glass)&&touch(cup.tris,glass),'glass outside housing')
  for(const part of fixture.filter(o=>o!==hook&&o!==hood&&o!==cup)){
   assert(touch(part.tris,hood.tris)&&touch(part.tris,cup.tris),'loose rib')
   stiles++
  }
 }
 assert.equal(stiles,8*(high?10:6))
 const triangles=(frame.geometry.index.count+bulbs.count*bulbs.geometry.index.count)/3+slabs.length*12
 assert(triangles<=(high?2560:1024))
 console.log({chapter,high,probes,embedMm:Math.round(seated*1000),stiles,triangles})
}
