import assert from 'node:assert/strict'
import * as T from 'three'
import {theatrePlayers} from '../src/lib/crossing/theatre-players.ts'

const rounded=x=>Number((1000*x).toFixed(3))
const p=new T.Vector3(),v=new T.Vector3(),tri=new T.Triangle()
const ray=new T.Raycaster(new T.Vector3(),new T.Vector3(0,0,-1))
function instance(mesh,i){
 const m=new T.Matrix4()
 mesh.getMatrixAt(i,m)
 assert(m.determinant()>0)
 return m
}
const updated=/^(Ritratti · |Sguardi|Maniche|Polsini|Vestiti di scena|Direttore|Primo violoncello|Secondo violoncello|Palpebre)/
for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),render=theatrePlayers(scene,high,reduced)
 const get=name=>scene.getObjectByName(name)
 render(5.93,'concert',5.93,true)
 let batches=0,all=0,changed=0,bytes=0
 scene.traverse(m=>{
  if(!m.geometry||m.count===0)return
  const g=m.geometry
  const count=(m.count??1)*(g.index?.count??g.attributes.position.count)/3
  batches++;all+=count
  if(!updated.test(m.name))return
  changed+=count
  const {color,position,normal}=g.attributes
  bytes+=g.index.array.byteLength+Object.values(g.attributes).reduce((a,p)=>a+p.array.byteLength,0)
  assert(m.isInstancedMesh&&m.material.vertexColors&&!m.material.transparent)
  assert.equal(g.groups.length,0)
  for(let i=0;i<position.count;i++){
   const len=v.fromBufferAttribute(normal,i).length()
   assert(Math.abs(len-1)<1e-4,m.name+' unit normal '+i)
   assert(Number.isFinite(v.fromBufferAttribute(position,i).length()))
   v.fromBufferAttribute(color,i)
   assert(v.x>0&&v.y>0&&v.z>0&&v.length()<=Math.sqrt(3),m.name+' pigment '+i)
  }
  for(let i=0;i<g.index.count;i+=3){
   tri.setFromAttributeAndIndices(position,g.index.getX(i),g.index.getX(i+1),g.index.getX(i+2))
   assert(tri.getArea()>1e-12,m.name+' collapsed triangle '+i)
  }
 })
 assert(batches<=62&&all<=(high?266756:185380))
 const sleeves=get('Polsini'),a=sleeves.geometry.attributes.position
 const n=high?6:5
 assert.equal(sleeves.count,104)
 let margin=Infinity
 for(let i=0;i<n;i++){
  margin=Math.min(margin,a.getY(n*6+i)-a.getY(n*5+i))
  assert(a.getY(n*10+i)>.5,'the shirt cuff reaches the wrist')
 }
 assert(margin>.018,'sleeve fold crosses the rim')
 // The six instrument groups are instanced by chair index modulo six.
 // The moving eye layer follows an independent instance order.
 const eyes=get('Sguardi'),lens=eyes.geometry.getAttribute('position')
 assert.equal(eyes.count,48)
 const faces=Array.from({length:6},(_,i)=>get('Ritratti · '+(i+1)))
 const shells=faces.map(m=>new T.Mesh(m.geometry))
 let gap=0,checks=0
 for(const time of [0,.28,2.1,5.93,8.35]){
  render(time,'concert',time,true)
  const next=faces.map(()=>0)
  for(let i=0;i<eyes.count;i++){
   const style=(i<2?i+3:i+4)%6
   const local=instance(faces[style],next[style]++).invert().multiply(instance(eyes,i))
   assert(Math.abs(local.elements[14]-.096)<.00001)
   // Sample the sclera and iris against the actual socket triangles.
   for(let j=0;j<lens.count;j++){
    if(j%(lens.count/2)>=20)continue
    p.fromBufferAttribute(lens,j).applyMatrix4(local)
    ray.ray.origin.set(p.x,p.y,.2)
    const surface=ray.intersectObject(shells[style],false)[0]
    assert(surface)
    const d=p.z-surface.point.z
    gap=Math.max(gap,d)
    assert(d<.0055&&d>-.0016,'eye gap '+d+' on style '+style)
    checks++
   }
  }
  assert.deepEqual(next,faces.map(m=>m.count))
 }
 console.log(JSON.stringify({high,reduced,batches,all,changed,bytes,checks,eyeGapMm:rounded(gap),foldMargin:margin}))
}
