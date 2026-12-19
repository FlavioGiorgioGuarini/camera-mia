// The stationary casting used by the opening view. No renderer or assets.
import assert from 'node:assert/strict'
import * as T from 'three'
import {readFileSync} from 'node:fs'
import {registerHooks,stripTypeScriptTypes} from 'node:module'

const file=new URL('../src/lib/crossing/bari-bronze.ts',import.meta.url)
const relief=new URL('./bari-relief.ts',file)
const hook=registerHooks({
 resolve(id,context,next){
  return next(context.parentURL===file.href&&id==='./bari-relief'?'./bari-relief.ts':id,context)
 },
 load(url,context,next){
  if(url!==relief.href)return next(url,context)
  return {format:'module',shortCircuit:true,source:stripTypeScriptTypes(readFileSync(relief,'utf8'),{mode:'transform'})}
 }
})
const {grain}=await import(relief)
const {bronzeFigure}=await import(file)
hook.deregister()

// Inspect the connected pieces of the actual baked mesh. Surface tests
// work in metres, all figures in the report are millimetres.
const mm=x=>Number((x*1000).toFixed(3))
const ray=new T.Raycaster(),p=new T.Vector3(),tri=new T.Triangle()
const axis=new T.Vector3(0,0,1)
const local=new T.Matrix4().makeRotationZ(.1).multiply(new T.Matrix4().makeTranslation(-.369,-2.56,0))
for(const high of [false,true]){
 const root=new T.Group(),texture=grain()
 bronzeFigure(root,high,texture)
 const mesh=root.getObjectByName('Bari · bronzo'),g=mesh.geometry,a=g.attributes.position
 assert.equal(root.children.length,1)
 assert.equal(mesh.material.map,texture)
 const triangles=g.index.count/3
 const bytes=g.index.array.byteLength+Object.values(g.attributes).reduce((sum,p)=>sum+p.array.byteLength,0)
 assert.ok(triangles<=(high?22642:14264)&&bytes<=(high?646560:411800))
 for(const attr of Object.values(g.attributes))assert.ok(attr.array.every(Number.isFinite))
 const ids=g.index.array,parents=Array.from({length:a.count},(_,i)=>i)
 function find(i){
  while(parents[i]!==i)i=parents[i]=parents[parents[i]]
  return i
 }
 for(let i=0;i<ids.length;i+=3){
  tri.setFromAttributeAndIndices(a,ids[i],ids[i+1],ids[i+2])
  assert.ok(tri.getArea()>1e-10)
  parents[find(ids[i+1])]=find(ids[i])
  parents[find(ids[i+2])]=find(ids[i])
 }
 const map=new Map()
 for(let i=0;i<a.count;i++){
  const id=find(i)
  if(!map.has(id))map.set(id,{box:new T.Box3(),points:[],index:[]})
  const q=new T.Vector3().fromBufferAttribute(a,i),part=map.get(id)
  part.points.push(q);part.box.expandByPoint(q.clone().applyMatrix4(local))
 }
 for(const i of ids)map.get(find(i)).index.push(i)
 const parts=Array.from(map.values())
 function surface(parts){
  const indices=parts.flatMap(part=>part.index)
  const geo=new T.BufferGeometry().setAttribute('position',a).setIndex(indices)
  return new T.Mesh(geo,new T.MeshBasicMaterial({side:T.DoubleSide}))
 }
 const start=parts.findIndex(({box})=>Math.abs(box.min.z-.4735)<1e-5&&box.max.y>.25)
 const hand=parts.findIndex(({box})=>box.min.y<-.36&&box.max.y<-.25&&box.max.z>.63)
 assert.ok(start>0&&hand>start)
 const book=surface(parts.slice(start,hand))
 const layers=parts.slice(start,start+4).map(part=>part.box)
 const visible=layers[2].min.z-layers[0].max.z
 assert.ok(visible>.105&&layers[1].min.z<=layers[0].max.z&&layers[1].max.z>=layers[2].min.z)
 let intrusion=0
 for(const [i,part] of parts.entries())if(i<start||i>=hand){
  for(const q of part.points){
   p.copy(q).applyMatrix4(local)
   for(const box of layers)if(box.containsPoint(p)){
    const depth=Math.min(...box.max.clone().sub(p).toArray(),...p.clone().sub(box.min).toArray())
    intrusion=Math.max(intrusion,depth)
   }
  }
 }
 assert.ok(intrusion<.0004,'robe or hand through book')
 // The palm bears on the underside, the thumb on the page block and the
 // other fingers on the face. Include raised fittings in every ray test.
 const contacts=[]
 for(let i=0;i<6;i++){
  const side=(i===0?new T.Vector3(0,-1,0):i===5?new T.Vector3(1,0,0):axis.clone()).applyAxisAngle(axis,-.1)
  ray.ray.direction.copy(side).negate()
  let gap=Infinity
  function sample(q){
   ray.ray.origin.copy(q).addScaledVector(side,.4)
   const hit=ray.intersectObject(book)[0]
   if(hit)gap=Math.min(gap,hit.distance-.4)
  }
  const member=parts[hand+i]
  for(const q of member.points)sample(q)
  // The cover filet passes between two knuckle rows. Intersect each edge
  // with its centre and flanks instead of testing just the row vertices.
  if(i>0&&i<5)for(let k=0;k<member.index.length;k+=3){
   tri.setFromAttributeAndIndices(a,member.index[k],member.index[k+1],member.index[k+2])
   for(const [u,v] of [[tri.a,tri.b],[tri.b,tri.c],[tri.c,tri.a]]){
    const lo=p.copy(u).applyMatrix4(local).y,hi=p.copy(v).applyMatrix4(local).y
    for(const y of [-.224,-.222,-.22])if(lo<y&&hi>y)sample(p.lerpVectors(u,v,(y-lo)/(hi-lo)))
   }
  }
  assert.ok(Math.abs(gap)<.0004,'lost contact '+i+' '+gap)
  contacts.push(mm(gap))
 }
 // Raised blessing hand. Check the bent finger and thumb against the
 // actual triangles and ensure both upright fingertips remain separate.
 const palm=start-6,fold=parts[start-2].index
 const raised=parts.slice(palm+1,palm+3)
 assert.ok(raised.every(part=>part.points.some(q=>q.y>2.87)))
 let pinch=Infinity
 for(const q of parts[start-1].points)for(let i=0;i<fold.length;i+=3){
  tri.setFromAttributeAndIndices(a,fold[i],fold[i+1],fold[i+2])
  pinch=Math.min(pinch,tri.closestPointToPoint(q,p).distanceTo(q))
 }
 assert.ok(pinch<.001)
 // Ten raised crosses should stay visible as the stole bends over the cope.
 const layersOfCloth=surface(parts.slice(0,3))
 let marks=0
 for(const part of parts){
  const box=new T.Box3().setFromPoints(part.points)
  if(Math.abs(box.max.y-box.min.y-.146)>1e-5||box.min.z<.23||box.max.z>.42)continue
  const centre=box.getCenter(new T.Vector3()),cross=surface([part])
  for(const h of [-.045,0,.045]){
   ray.ray.origin.set(centre.x,centre.y+h,.8);ray.ray.direction.set(0,0,-1)
   const body=ray.intersectObject(layersOfCloth)[0],inlay=ray.intersectObject(cross)[0]
   assert.ok(body&&inlay&&inlay.distance<body.distance)
  }
  marks++
 }
 assert.equal(marks,10)
 console.log({high,triangles,bytes,visible:mm(visible),intrusion:mm(intrusion),contacts,pinch:mm(pinch),marks})
}
