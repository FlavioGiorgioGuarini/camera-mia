import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreAudience} from '../src/lib/crossing/theatre-audience.ts'

// Check the instanced guests independently of the twelve readers in the aisle.
for(const high of [false,true]){
 const scene=new T.Scene()
 theatreAudience(scene,high,false)
 const banks=scene.getObjectByName('Pubblico').children
 const ray=new T.Raycaster(),up=new T.Vector3(0,1,0),point=new T.Vector3(),forward=point.clone()
 const gaps=[],rolls=[],cuts=new Set()
 let guests=0,triangles=0,bytes=0,samples=0,covered=0
 assert.equal(banks.length,7)
 for(const [bank,group] of banks.entries()){
  const g=group.geometry,{finish,position,uv}=g.attributes,model=new T.Mesh(g)
  const skin=new Set(),rim=[],hair=finish.array.indexOf(4)
  for(let i=finish.array.indexOf(3);i<position.count;i++){
   point.fromBufferAttribute(position,i)
   const key=point.toArray().join()
   if(i<hair)skin.add(key)
   else{
    // Account for the per-instance offset, including on the bun.
    assert(uv.getX(i)-.021>.125&&uv.getX(i)+.021<1)
    assert(uv.getY(i)>.025&&uv.getY(i)<.975)
    if(skin.has(key)&&point.z<0)rim.push(point.clone())
   }
  }
  assert.equal(rim.length,high&&bank<4?7:5)
  const center=rim.find(p=>Math.abs(p.x)<.001)
  assert(center&&center.y>1.08&&center.y<1.126)
  // Radius of the tapered neck at the exact height of the hairline,
  // in the unposed guest mesh. A large offset reads as a floating brim.
  const radius=.052+.005*(1.172-center.y)/.154
  const gap=-center.z-radius
  assert(gap>.001&&gap<.013)
  gaps.push(gap*1000)
  cuts.add(Math.round(center.y*1000))

  // A line running straight up from the lowest point formed a flat
  // flange in profile. The back of the head now rounds out above it.
  ray.set(point.set(.0001,1.236,-.4),forward.set(0,0,1))
  const roll=center.z-ray.intersectObject(model,false)[0].point.z
  assert(roll>.025&&roll<.09)
  rolls.push(roll*1000)

  // Probe above the nape in head space, from behind and both oblique
  // directions. Exposed skin belongs below the ear at oblique angles.
  for(const angle of [-.8,0,.8]){
   forward.set(0,0,1).applyAxisAngle(up,angle)
   for(let j=0;j<=14;j++)for(let i=-3;i<=3;i++){
    point.set(i*.009+.0003,1.161+.01*j,-.4).applyAxisAngle(up,angle)
    point.z+=.019
    ray.set(point,forward)
    const hit=ray.intersectObject(model,false)[0]
    assert(hit,'gap behind the head')
    if(finish.getX(hit.face.a)===4)covered++
    else assert(angle!==0&&j<3&&i!==0,'scalp visible above nape')
    samples++
   }
  }
  guests+=group.count
  triangles+=group.count*g.index.count/3
  bytes+=g.index.array.byteLength+group.instanceMatrix.array.byteLength+group.instanceColor.array.byteLength
  for(const a of Object.values(g.attributes))bytes+=a.array.byteLength
 }
 assert.equal(guests,330)
 assert.equal(cuts.size,5)
 assert(triangles<=(high?97488:75334))
 assert(bytes<=(high?137144:119624))
 console.log('Seated hair',{high,guests,triangles,bytes,samples,covered,
  minRollMM:+Math.min(...rolls).toFixed(2),overhangMM:[Math.min(...gaps),Math.max(...gaps)].map(x=>+x.toFixed(2))})
}
