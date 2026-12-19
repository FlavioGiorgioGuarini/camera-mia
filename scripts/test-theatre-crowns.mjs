import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'

const p=new T.Vector3(),v=new T.Vector3(),ray=new T.Raycaster()
const instance=(m,i=0)=>{const a=new T.Matrix4();m.getMatrixAt(i,a);return a}
// Separate the connected surfaces of the actual baked portrait, independent
// of their tessellation. The highest vertex belongs to the coiffure.
function surfaces(g){
 const a=g.attributes.position,ids=g.index.array
 const parents=Array.from({length:a.count},(_,i)=>i)
 function root(i){
  while(parents[i]!==i)i=parents[i]=parents[parents[i]]
  return i
 }
 for(let i=0;i<ids.length;i+=3){
  const u=root(ids[i])
  parents[root(ids[i+1])]=u
  parents[root(ids[i+2])]=u
 }
 let high=0,low=0
 for(let i=1;i<a.count;i++){
  if(a.getY(i)>a.getY(high))high=i
  if(a.getY(i)<a.getY(low))low=i
 }
 function part(id){
  const indices=Array.from(ids).filter(i=>root(i)===root(id))
  const geometry=new T.BufferGeometry().setAttribute('position',a).setIndex(indices)
  return new T.Mesh(geometry,new T.MeshBasicMaterial({side:T.DoubleSide}))
 }
 const rim=[]
 for(let i=0;i<a.count;i++)if(a.getY(i)===a.getY(low))rim.push(new T.Vector3().fromBufferAttribute(a,i))
 return {first:part(0),crown:part(high),rim}
}
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const get=name=>scene.getObjectByName(name),pose=t=>render(t,'concert',t,true)
 const iris=get('Iridi'),lids=get('Palpebre')
 const eye=new T.Mesh(iris.geometry),lid=new T.Mesh(lids.geometry)
 let crowns=0,minDepth=Infinity,collars=0,minInset=Infinity
 for(const [k,name] of ['Primo violoncello','Direttore','Secondo violoncello'].entries()){
  const face=get(name),head=new T.Mesh(face.geometry),{first,crown,rim}=surfaces(face.geometry)
  // Trace the upper skull from outside, stopping at its centre so back
  // faces on the opposite side cannot mask a bald patch.
  ray.far=.35
  for(let j=0;j<20;j++)for(let i=0;i<60;i++){
   p.setFromSphericalCoords(.35,Math.PI*.5-(.6+j/20*.96),(i+.13)*Math.PI*2/60)
   v.copy(p).normalize().negate();p.z-=.01;ray.set(p,v)
   const skull=ray.intersectObject(first)[0]
   if(!skull||skull.point.y<.08)continue
   const cap=ray.intersectObject(crown)[0]
   assert.ok(cap&&cap.face.normal.dot(v)<0,name+' exposed scalp')
   minDepth=Math.min(minDepth,skull.distance-cap.distance)
   crowns++
  }
  // The foot of the neck must be inside the body, even during a nod.
  const coat=get(k===1?'Frac':'Vestiti di scena'),body=surfaces(coat.geometry).first
  assert.ok(rim.length>=10)
  for(let j=0;j<=60;j++){
   pose(j/4)
   const local=instance(coat,k===2?3:0).invert().multiply(instance(face))
   for(const point of rim){
    p.copy(point).applyMatrix4(local)
    ray.ray.origin.set(0,p.y,0)
    ray.ray.direction.set(p.x,0,p.z).normalize()
    const hit=ray.intersectObject(body)[0]
    assert.ok(hit,name+' neck outside collar')
    minInset=Math.min(minInset,hit.distance-Math.hypot(p.x,p.z))
    collars++
   }
  }
  // Sample the central vertical chord of both eyes at the concert close-up
  // and at each player's first blink. Test the actual iris occlusion.
  for(const closed of [false,true]){
   pose(closed?[0,85/30,29/30][k]:4.17)
   const toHead=instance(face).invert()
   for(let side=0;side<2;side++){
    eye.matrixWorld.multiplyMatrices(toHead,instance(iris,k*2+side))
    lid.matrixWorld.multiplyMatrices(toHead,instance(lids,k*2+side))
    let open=0
    ray.ray.direction.set(0,0,-1)
    for(let i=-22;i<=5;i++){
     ray.ray.origin.set(side?.034:-.034,i*.001,.18)
     if(ray.intersectObjects([head,eye,lid])[0]?.object===eye)open++
    }
    assert.ok(closed?open===0:open>=7&&open<=10,name+' opening '+open)
   }
  }
 }
 assert.ok(crowns>2800&&minDepth>.001&&minInset>0)
 console.log({high,reduced,crowns,collars,minDepthMm:1000*minDepth,minInsetMm:1000*minInset})
}
