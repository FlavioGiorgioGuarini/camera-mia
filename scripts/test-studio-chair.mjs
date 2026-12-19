import assert from 'node:assert/strict'
import {Box3,DoubleSide,Group,Mesh,Raycaster,Vector2,Vector3} from 'three'
import {studioChair} from '../src/lib/studio-chair.ts'
import {contact} from '../src/lib/contact.ts'

const v=(...p)=>new Vector3(...p)
const original=globalThis.document
let dots=0
globalThis.document={createElement(type){
 assert.equal(type,'canvas')
 return {getContext:()=>({
  translate(){},scale(){},rotate(){},save(){},restore(){},fillRect(){dots++},
  createRadialGradient(){return {addColorStop(){}}}
 })}
}}

function check(lite){
 const chair=new Group(),marks=studioChair(chair,lite)
 const bounds=new Box3().setFromObject(chair,true)
 assert.equal(chair.children.length,3,'one mesh per finish')
 assert(bounds.min.distanceTo(v(-.305404,0,-.348896))<1e-5)
 assert(bounds.max.distanceTo(v(.333,1.15,.323191))<1e-5)
 const footprint=[]
 let bytes=0,triangles=0,flat=0,minCoverage=1
 for(const mesh of chair.children){
  const g=mesh.geometry,{position,uv,normal}=g.attributes
  assert.equal(!!uv,!!mesh.material.map)
  bytes+=Object.values(g.attributes).reduce((sum,a)=>sum+a.array.byteLength,g.index.array.byteLength)
  triangles+=g.index.count/3
  for(let i=0;i<position.count;i++){
   const p=v().fromBufferAttribute(position,i)
   assert(p.y>=0)
   if(p.y===0)footprint.push(p)
   assert(Math.abs(v().fromBufferAttribute(normal,i).length()-1)<.00003)
  }
  for(let j=0;j<g.index.count;j+=3){
   const ids=[0,1,2].map(k=>g.index.getX(j+k))
   const [a,b,c]=ids.map(i=>v().fromBufferAttribute(position,i))
   if(a.y===0&&b.y===0&&c.y===0)flat++
   const area=b.sub(a).cross(c.sub(a)).length()
   assert(area>1e-10,'collapsed triangle')
   if(!uv)continue
   const [u,s,t]=ids.map(i=>new Vector2().fromBufferAttribute(uv,i))
   const coverage=Math.abs(s.sub(u).cross(t.sub(u)))/(18*18*area)
   assert(coverage>.57&&coverage<1.002,'weave density')
   minCoverage=Math.min(minCoverage,coverage)
  }
 }
 assert(triangles<=(lite?6188:13540)&&bytes<=(lite?142000:295000))
 assert.equal(footprint.length,40)
 assert.equal(flat,20,'two flat triangles per tread')
 // Cross-section along each axle. The two sides of the stem must sit
 // inside the empty middle of the tire pair, with a gap on each side.
 const graphite=chair.children[1],side=graphite.material.side
 graphite.material.side=DoubleSide
 for(let i=0;i<5;i++){
  const a=i*Math.PI*2/5,axle=v(-Math.sin(a),0,Math.cos(a))
  for(const height of [.052,.056,.059,.062]){
   const center=v(.302*Math.cos(a),height,.302*Math.sin(a))
   const cross=new Raycaster(center.clone().addScaledVector(axle,.05),axle.clone().negate(),0,.1)
   const hits=cross.intersectObject(graphite).map(h=>.05-h.distance)
   assert.equal(hits.length,6)
   assert(hits[1]-hits[2]>.0008&&hits[3]-hits[4]>.0008)
   assert(hits[2]<.0047&&hits[2]>.003&&hits[3]>-.0047&&hits[3]<-.003)
  }
 }
 graphite.material.side=side
 const patches=marks.filter(([, ,rx])=>rx<.03)
 assert.equal(patches.length,10)
 dots=0
 contact(chair,0,0,0,.84,.83,marks,128)
 const shade=chair.children.at(-1),ray=new Raycaster()
 assert.equal(dots,marks.length)
 assert.equal(shade.material.map.image.width,128)
 // Reuse the production plane UVs even though its normal picking is disabled.
 // Canvas Y grows down, world Z grows towards the front of the room.
 ray.layers.set(1)
 for(const [angle,z] of [[2.08,.892],[1.84,.952],[1.6,1.012],[Math.PI/2,0]]){
  chair.rotation.y=angle;chair.position.set(.542,-.745,z);chair.updateMatrixWorld(true)
  const used=new Set()
  for(const [x,z,r,d,,spin] of patches){
   const middle=v(x,0,z),radial=v(Math.cos(spin),0,Math.sin(spin))
   const axle=v(-radial.z,0,radial.x)
   const corners=footprint.filter(p=>p.distanceTo(middle)<.009)
   assert.equal(corners.length,4)
   for(const p of corners){
    used.add(p)
    const offset=p.clone().sub(middle)
    assert(Math.abs(Math.abs(offset.dot(radial))-.032*Math.sin(.12))<1e-6&&r>.004)
    assert(Math.abs(Math.abs(offset.dot(axle))-.007)<1e-6&&d>.007)
   }
   const ground=corners.reduce((sum,p)=>sum.add(p),v()).multiplyScalar(.25).applyMatrix4(chair.matrixWorld)
   assert(Math.abs(ground.y+.745)<1e-7)
   ray.set(ground.add(v(0,.1,0)),v(0,-1,0))
   assert.equal(ray.intersectObject(shade).length,0,'shadow must never steal a click')
   const hits=[]
   Mesh.prototype.raycast.call(shade,ray,hits)
   assert(hits.length)
   const uv=hits[0].uv
   assert(Math.abs(uv.x-(.5+x/.84))<1e-6&&Math.abs(1-uv.y-(.5+z/.83))<1e-6)
  }
  assert.equal(used.size,40)
 }
 console.log(lite?'lite':'full',{triangles,bytes,minCoverage:+minCoverage.toFixed(4),patches:patches.length,poses:4})
}

try{check(true);check(false)}finally{
 if(original===undefined)delete globalThis.document
 else globalThis.document=original
}
