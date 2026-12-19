import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'

const ray=new T.Raycaster(),tint=new T.Vector3(),v=new T.Vector3()
function instance(mesh,i=0){
 const m=new T.Matrix4()
 mesh.getMatrixAt(i,m)
 return m
}
for(const high of [false,true]){
 let peak=0,gap=Infinity,checks=0,triangles=0,bytes=0
 for(const reduced of [false,true]){
  const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
  render(4.17,'concert',4.17,true)
  const bodies=scene.getObjectByName('Vestiti di scena')
  const coat=new T.Mesh(bodies.geometry),g=coat.geometry
  const {color}=g.attributes
  triangles=g.index.count/3
  bytes=g.index.array.byteLength+Object.values(g.attributes).reduce((s,a)=>s+a.array.byteLength,0)
  assert.equal(bodies.count,50)
  // Orthographic rows, 1 mm apart. Read the actual interpolated cloth
  // colour at the left and right shirt edges, including the tie and fold.
  function ivory(x,y,slope){
   ray.ray.origin.set(x*.001+slope*.145,y*.001,.26)
   ray.ray.direction.set(-slope,0,-1).normalize()
   const hit=ray.intersectObject(coat)[0]
   if(!hit)return false
   const {face,barycoord:b}=hit
   tint.fromBufferAttribute(color,face.a).multiplyScalar(b.x)
   tint.addScaledVector(v.fromBufferAttribute(color,face.b),b.y)
   tint.addScaledVector(v.fromBufferAttribute(color,face.c),b.z)
   return tint.x>.36&&tint.y>.24
  }
  if(!reduced)for(const slope of [0,.34,-.34,.57,-.57])for(const side of [-1,1]){
   let last
   for(let y=920;y<=1032;y++){
    let x=130*side
    while(x*side>=-130&&!ivory(x,y,slope))x-=side
    assert.ok(x*side>=-130,'missing shirt')
    if(last!==undefined)peak=Math.max(peak,Math.abs(x-last))
    last=x
   }
  }
  // Bring the two moving cellists into coat space. Isolate the neck
  // triangles below the chin and raycast both actual surfaces front-on.
  ray.ray.direction.set(0,0,-1)
  for(const [id,name] of [[0,'Primo violoncello'],[3,'Secondo violoncello']]){
   const head=scene.getObjectByName(name),{index,attributes:{position}}=head.geometry
   const selected=[]
   for(let i=0;i<index.count;i+=3){
    const tri=[index.getX(i),index.getX(i+1),index.getX(i+2)]
    if(tri.some(k=>position.getY(k)<-.14))selected.push(...tri)
   }
   const neck=new T.Mesh(new T.BufferGeometry().setAttribute('position',position).setIndex(selected))
   for(let j=0;j<=60;j++){
    render(j/4,'concert',j/4,true)
    neck.matrixWorld.copy(instance(bodies,id)).invert().multiply(instance(head))
    for(const y of [.997,1.015,1.026,1.028])for(let x=-75;x<=60;x+=5){
     ray.ray.origin.set(x*.001,y,.2)
     const skin=ray.intersectObject(neck)[0]
     if(!skin)continue
     const shirt=ray.intersectObject(coat)[0]
     assert.ok(shirt,'open collar')
     gap=Math.min(gap,skin.distance-shirt.distance)
     checks++
    }
   }
  }
 }
 console.log({high,triangles,bytes,peakMm:peak,minClearanceMm:gap*1000,checks})
 assert.ok(peak<=1&&gap>.001&&checks>16000)
 assert.ok(triangles<=(high?242:218)&&bytes<=(high?9516:8868))
}
