import assert from 'node:assert/strict'
import * as T from 'three'
import {workshop} from '../src/lib/crossing/theatre-ornaments.ts'
import {annexes} from '../src/lib/crossing/theatre-annex.ts'
import {annex} from '../src/lib/crossing/theatre-map.ts'
import {finish} from '../src/lib/crossing/theatre-patina.ts'

for(const high of [false,true]){
 const scene=new T.Scene(),set=workshop(scene,high,'Annex')
 annexes(set,high)
 set.submit()
 scene.updateMatrixWorld(true)
 const vault=scene.getObjectByName('IX · Cripta delle risonanze')
 const {pigment}=vault.geometry.attributes
 const ray=new T.Raycaster(),p=new T.Vector3(),v=new T.Vector3()
 let mouths=0,probes=0,shallow=Infinity,deep=0
 function hit(kind){
  const [h]=ray.intersectObject(vault,false)
  assert(h,'gap in pipe')
  assert.equal(pigment.getW(h.face.a),kind)
  probes++
  return h.distance
 }
 for(const s of [-1,1])for(const side of [false,true])for(let i=0;i<(side?9:7);i++){
  const x=s*(side?2.945:1.602+i*.187),z=side?annex.landing+.363+i*.267:20.395
  const top=.26+(side?1.54+.606*Math.cos(i*.528)**2:1.134+.834*(.51+.49*Math.cos(i*Math.PI/3)))
  const dx=side?s:0,dz=side?0:1,d=side?.213:.146
  function front(y,offset=0,kind=finish.metal){
   ray.set(p.set(x-.173*dx+offset*dz,y,z-.173*dz-offset*dx).applyMatrix4(vault.matrixWorld),
    v.set(dx,0,dz).transformDirection(vault.matrixWorld))
   return hit(kind)
  }
  const wall=front(.74)
  const throat=front(.497,0,finish.enamel)
  const seam=front(.453,0,finish.bulb)
  const depth=throat-wall
  assert(depth>.048&&depth<.072)
  shallow=Math.min(depth,shallow)
  deep=Math.max(depth,deep)
  assert(Math.abs(throat-seam-.002)<1e-5)
  // Trace both sides of the actual cut, then all the way from socket to tube.
  for(const sign of [-1,1]){
   const flank=front(.497,sign*d*.39)
   assert(flank>wall&&flank<throat)
  }
  for(const y of [.231,.247,.259,.261,.281])assert(front(y)<.173)
  assert(front(.31)<wall&&front(.599)<wall)
  // A single flat end cap cannot satisfy these three axial readings.
  // The brass rim must surround a darker cavity.
  for(const factor of [-.45,0,.45]){
   ray.set(p.set(x+dx*d*factor,top+.036,z+dz*d*factor).applyMatrix4(vault.matrixWorld),
    v.set(0,-1,0).transformDirection(vault.matrixWorld))
   assert(Math.abs(hit(factor?finish.metal:finish.enamel)-(factor?.036:.103))<1e-5)
  }
  mouths++
 }
 assert.equal(mouths,32)
 const triangles=vault.geometry.index.count/3
 assert(triangles<=(high?33000:19100))
 console.log({high,mouths,probes,triangles,depthMm:[shallow,deep].map(v=>+(1000*v).toFixed(2))})
}
