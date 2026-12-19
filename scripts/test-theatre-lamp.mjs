import assert from 'node:assert/strict'
import * as T from 'three'
import {workshop} from '../src/lib/crossing/theatre-ornaments.ts'
import {annexes} from '../src/lib/crossing/theatre-annex.ts'
import {finish} from '../src/lib/crossing/theatre-patina.ts'
import {fragments} from '../src/lib/crossing/theatre-map.ts'

assert.equal(fragments.length,23)
const x=-.801,y=1.443,z=20.347,ray=new T.Raycaster(),p=new T.Vector3(),v=new T.Vector3()
for(const high of [false,true]){
 const scene=new T.Scene(),set=workshop(scene,high,'Annex')
 annexes(set,high)
 set.submit()
 const office=scene.getObjectByName('IX · Direzione musicale')
 const {geometry:g,material}=office,local=new T.Mesh(g,material)
 const {position, pigment}=g.attributes
 const kind=hit=>pigment.getW(hit.face.a)
 const shoot=(a,b,c,dir)=>{
  ray.set(p.set(a,b,c),v.set(dir,0,0))
  return ray.intersectObject(local,false)
 }
 // Every point along both arcs also belongs to an end cap. The
 // opening for the bulb runs underneath the shade, not up its sides.
 let contacts=0,probes=0
 const edges=new Map()
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i)
  if(pigment.getW(i)!==finish.glass||Math.abs(Math.abs(p.x-x)-.24)>.00001)continue
  const key=p.toArray().map(a=>Math.round(a*100000)).join(',')
  edges.set(key,1+(edges.get(key)??0))
 }
 assert.equal(edges.size,2*(high?27:15))
 assert([...edges.values()].every(count=>count===2))
 for(const s of [-1,1]){
  for(let i=0;i<48;i++){
   const a=-.38+(Math.PI+.76)*(i+.5)/48
   const hits=shoot(x+s*.34,y+.125*Math.sin(a),z+.125*Math.cos(a),-s)
   const side=hits.find(h=>kind(h)===finish.glass)
   assert(side&&side.distance<.101,'light leak at shade rim')
   probes++
  }
  // Shoot through the swivel. Its solid axle must cross the glass
  // before reaching the central cavity.
  const hits=shoot(x+s*.34,y+.006,z-.007,-s).filter(h=>h.distance<.11)
  const glass=hits.find(h=>kind(h)===finish.glass)
  const metal=hits.filter(h=>kind(h)===finish.metal)
  assert(glass&&metal.some(h=>h.distance<glass.distance)&&metal.some(h=>h.distance>glass.distance))
  contacts++
 }
 const brass=[],desk=[]
 for(let i=0;i<position.count;i++){
  p.fromBufferAttribute(position,i)
  if(pigment.getW(i)===finish.walnut&&p.y<.87)desk.push(p.y)
  if(pigment.getW(i)===finish.metal&&Math.abs(Math.hypot(p.x-x,p.z-20.48)-.146)<1e-5)brass.push(p.y)
 }
 assert(Math.abs(Math.max(...desk)-Math.min(...brass))<1e-6,'floating lamp foot')
 assert(material.fragmentShader.includes('if(warm&&glass)'))
 assert(material.fragmentShader.includes('smoothstep(19.54,20.16,p.z)'))
 assert(g.index.count/3<=(high?12670:8322))
 console.log({high,rim:edges.size,probes,contacts,triangles:g.index.count/3})
}
