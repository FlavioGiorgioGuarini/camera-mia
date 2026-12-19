import assert from 'node:assert/strict'
import * as T from 'three'
import {flotation,level,waterGrid} from '../src/lib/crossing/ocean.ts'
import {bladeSurface,oarWake} from '../src/lib/crossing/scull.ts'
import {ferryman} from '../src/lib/crossing/ferryman.ts'
const V=(...xyz)=>new T.Vector3(...xyz)
for(const high of [false,true]){
 // Sample barycentric combinations of the actual indexed ocean triangles,
 // including points right next to the chord between displaced grid nodes.
 const grid=waterGrid(high),n=high?450:242
 const {surface}=bladeSurface(high)
 const a=V(),b=V(),c=V()
 let oldError=0,error=0
 for(let i=0;i<6000;i++){
  const t=i*.011
  const cell=n*(n/2+i%13-6)+n/2+((i*17)%11+4)
  const k=6*cell+3*(i%2)
  function corner(p,j){
   p.fromBufferAttribute(grid.attributes.position,grid.index.getX(k+j))
   p.multiplyScalar(1+.00176*p.lengthSq())
   p.y=level(p.x,p.z,t)
  }
  corner(a,0);corner(b,1);corner(c,2)
  a.lerp(b,(i*73%101)/100).lerp(c,(i*47%103)/102)
  oldError=Math.max(oldError,Math.abs(a.y-level(a.x,a.z,t)))
  error=Math.max(error,Math.abs(a.y-surface(a.x,a.z,t)))
 }
 assert(error<1e-6&&oldError>.003)
 grid.dispose()
 const row=new T.Group(),body=new T.Group(),head=new T.Group(),boat=new T.Group()
 boat.add(row);row.add(body);body.add(head)
 body.position.set(.03,1.46,-1.22)
 const wood=new T.MeshStandardMaterial(),mat=new T.MeshStandardMaterial()
 const pose=ferryman(row,body,head,wood,mat,mat,high)
 const pivot=row.children.find(c=>Math.abs(c.position.x-.967)<1e-6)
 const scull=pivot.children[0],grip=scull.children.find(c=>c.isGroup)
 const component=scull.children.find(c=>c.material===wood)
 assert(component.geometry.index.count/3<300)
 const tip=V(),heel=V(),hand=V(),shoulder=V()
 let peak=0,lift=0,wet=0,face=0
 for(const reduced of [false,true]){
  const scene=new T.Scene(),camera=new T.PerspectiveCamera()
  const float=flotation(),wake=oarWake({scene,camera,high,reduced})
  const [water,drops]=scene.children
  assert.equal(scene.children.length,2)
  let directed=0,lo=Infinity,hi=-Infinity
  const fps=high?60:30,motion=reduced?.14:1
  for(let i=0;i<=68*fps;i++){
   const t=i/fps
   body.position.y=1.46+.045*Math.sin(t*1.23)*motion
   float(boat,t,1/fps,motion)
   pose(t,false,motion,tip,heel)
   lo=Math.min(lo,scull.rotation.x);hi=Math.max(hi,scull.rotation.x)
   hand.copy(grip.position).applyQuaternion(scull.quaternion).add(pivot.position)
   shoulder.set(.239,-.363,0).add(body.position)
   peak=Math.max(peak,hand.distanceTo(shoulder))
   if(!reduced&&Math.cos(1.16*t)<-.55&&t<65&&tip.y<surface(tip.x,tip.z,t)){
    face+=Math.abs(Math.sin(scull.rotation.x));wet++
   }
   wake.tick(t,1/fps,tip,heel)
   if(water.visible){
    const d=water.geometry.attributes.drive
    directed+=Math.hypot(d.getX(0),d.getY(0))>.12?1:0
   }
   if(reduced)assert(!drops.visible)
   if(drops.visible){
    const {centre}=drops.geometry.attributes
    for(let j=0;j<drops.geometry.instanceCount;j++){
     const gap=centre.getY(j)-surface(centre.getX(j),centre.getZ(j),t)
     assert(gap>=-1e-6,'submerged spray')
     lift=Math.max(lift,gap)
    }
   }
   if(i===fps*5){
    const version=water.geometry.attributes.position.version
    wake.tick(t,0,tip,heel)
    assert.equal(water.geometry.attributes.position.version,version)
   }
  }
  assert(!water.visible&&!drops.visible)
  assert(reduced?directed===0:directed>30)
  assert(reduced?hi-lo<.21:hi-lo>1.4)
  // Seek from the breaker to a stroke whose entire paddle is under a crest.
  const h=surface(1.84,-.81,1/30)
  wake.tick(0,0,tip.set(2.5,h+.35,-.81),heel.set(1.84,h+.845,-.81))
  wake.tick(1/30,1/30,tip.set(2.5,h-.53,-.81),heel.set(1.84,h-.035,-.81))
  const {position,pulseData}=water.geometry.attributes
  const contact=position.getX(0)-pulseData.getX(0)
  assert(water.visible&&contact<1.84&&contact>.9,'lost the shaft intersection')
  wake.dispose()
  assert.equal(scene.children.length,0)
 }
 assert(peak<.74&&lift>.04&&wet>120&&face/wet>.95)
 console.log('PASS · scull',{high,oldError,error,peak,face:face/wet,triangles:component.geometry.index.count/3})
}
