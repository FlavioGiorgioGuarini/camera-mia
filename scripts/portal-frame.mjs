import {strict as assert} from 'node:assert'
import {Box3,Group,Raycaster,Triangle,Vector3} from 'three'
import {portalFrame} from '../src/lib/portal-frame.ts'

for(const lite of [true,false]){
 const frame=new Group()
 const steel=portalFrame(frame,lite)
 assert.equal(frame.children.length,3)
 assert(steel.material.metalness>.7)
 const edges=new Map()
 let faces=0
 for(const {geometry} of frame.children){
  const {position,normal,uv}=geometry.attributes
  assert.equal(uv.count,position.count)
  assert(uv.array.every(Number.isFinite))
  const keys=[]
  for(let i=0;i<position.count;i++){
   const p=new Vector3().fromBufferAttribute(position,i)
   assert(p.z<=.02301&&p.z>=-.05201,'Loose rail outside frame')
   assert(Math.abs(new Vector3().fromBufferAttribute(normal,i).length()-1)<1e-5)
   keys.push(p.toArray().map(n=>Math.round(n*1e6)).join(','))
  }
  const indices=geometry.index.array
  for(let i=0;i<indices.length;i+=3){
   faces++
   const [a,b,c]=indices.slice(i,i+3)
   const tri=new Triangle().setFromAttributeAndIndices(position,a,b,c)
   assert(tri.getArea()>1e-9,'Degenerate face')
   for(const [u,v] of [[a,b],[b,c],[c,a]]){
    const positive=keys[u]<keys[v]
    const key=positive?keys[u]+'>'+keys[v]:keys[v]+'>'+keys[u]
    const incidence=edges.get(key)??[0,0]
    incidence[positive?0:1]++
    edges.set(key,incidence)
   }
  }
 }
 for(const [key,[a,b]] of edges)assert(a===1&&b===1,'Gap or overlap at '+key)
 assert(faces<(lite?6000:11000))
 frame.updateMatrixWorld(true)
 const probe=(x,y)=>new Raycaster(new Vector3(x,y,1),new Vector3(0,0,-1)).intersectObject(frame)[0]
 // Looking through the opening, only the backing can intercept a ray.
 for(const x of [-.303,0,.303])for(const y of [-.557,0,.557]){
  assert(Math.abs(probe(x,y).point.z+.023)<1e-6)
 }
 for(const side of [-1,1]){
  for(let i=0;i<=200;i++){
   const t=i/100-1
   for(const hit of [probe(side*.318,t*.571),probe(t*.317,side*.572)]){
    assert(hit.point.z>=.01599&&hit.point.z<.0166)
   }
  }
  for(const z of [-1,1]){
   for(const r of [.3045,.31,.317,.332,.341]){
    const hit=probe(side*r,z*(.254+r))
    assert(hit&&hit.point.z>0,'Missing mitre')
   }
  }
 }
 frame.position.set(-1.03,-.1491,-1.778)
 frame.rotation.x=-.105
 const bounds=new Box3().setFromObject(frame,true)
 assert(bounds.min.y>=-.745&&bounds.min.y<-.7448,'Floor contact')
 assert(bounds.min.z> -1.9575,'Wall clearance')
 console.log('Portal frame',lite?'light':'detail',faces,'triangles,',edges.size,'paired edges, floor clearance',((bounds.min.y+.745)*1000).toFixed(3),'mm')
}
