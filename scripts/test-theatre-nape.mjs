import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'

for(const high of [false,true])for(const reduced of [false,true]){
 const scene=new T.Scene(),audience=theatreAudience(scene,high,reduced)
 const row=scene.getObjectByName('I dodici'),coat=row.getObjectByName('IX · Lettori')
 const heads=[4,5].map(i=>row.getObjectByName('IX · Volto '+i))
 const p=new T.Vector3(),m=new T.Matrix4(),local=new T.Matrix4()
 const ray=new T.Raycaster(),forward=new T.Vector3(0,0,1)
 let samples=0,clearance=Infinity,worst=0,triangles=0
 const bases=heads.map(({geometry:g},i)=>{
  const {position,normal,weave}=g.attributes,base=[]
  assert(normal.array.every(Number.isFinite))
  for(let j=0;j<position.count;j++){
   if(position.getY(j)<-.24)base.push(j)
   if(weave.getX(j)>0)assert(position.getZ(j)<.0221,'hair lighting on the face')
  }
  assert(base.length>12)
  assert.equal(weave.array.includes(3),i===0,'coiled knot only on the swept style')
  // At the visible nape a straight tapered cylinder gives zero curvature.
  const mesh=new T.Mesh(g),back=[]
  for(let j=0;j<7;j++){
   ray.set(p.set(.001,-.236+.014*j,-.4),forward)
   const hit=ray.intersectObject(mesh)[0]
   assert(hit&&hit.normal.z<-.9,'hole or pinched normal in the nape')
   back.push(hit.point.z)
  }
  assert((back[0]+back[6])*.5-back[3]>.005,'missing curvature at collar')
  return base
 })
 for(let frame=0;frame<=720;frame++){
  const t=frame/60
  audience('incident',t,false,t)
  const visible=row.children.filter(o=>o.isMesh&&o.visible&&o.count!==0)
  assert(visible.length<=16)
  triangles=Math.max(triangles,visible.reduce((sum,o)=>sum+(o.count??1)*o.geometry.index.count/3,0))
  // The ninth and tenth readers are the last instances of these styles.
  for(const [i,head] of heads.entries()){
   head.getMatrixAt(head.count-1,m)
   coat.getMatrixAt(i===0?9:8,local)
   local.invert().multiply(m)
   for(const j of bases[i]){
    p.fromBufferAttribute(head.geometry.attributes.position,j).applyMatrix4(local)
    clearance=Math.min(clearance,.533-p.y)
    worst=Math.max(worst,Math.hypot(p.x/.065,(p.z-.003)/.059))
    samples++
   }
  }
 }
 assert(clearance>.012,'exposed base of neck')
 assert(worst<1,'neck base outside collar')
 assert(triangles<(high?90000:52000))
 console.log('PASS · full incident, fitted necks, continuous contours and row budget',
  {high,reduced,samples,clearanceMm:+(1000*clearance).toFixed(2),worst:+worst.toFixed(4),triangles})
}
