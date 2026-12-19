import assert from 'node:assert/strict'
import * as T from 'three'
import {theatreHall} from '../src/lib/crossing/theatre-hall.ts'

for(const high of [false,true]){
 const scene=new T.Scene()
 theatreHall(scene,high)(0,.84,1,1)
 scene.updateMatrixWorld(true)
 const list=scene.getObjectByName('IX · Sala').children.filter(o=>o.isInstancedMesh)
 const ray=new T.Raycaster(),p=new T.Vector3(),v=new T.Vector3(),aim=new T.Vector3(),m=new T.Matrix4()
 const origin=new T.Vector3(0,1.35,1)
 const pillars=list.find(o=>o.count===126)
 const abaci=list.find(o=>o.geometry.type==='BoxGeometry'&&o.material.metalness===.48)
 const ceiling=list.find(o=>o.count===8&&o.material.metalness===.083)
 const metal=list.find(o=>o.count===7&&o.material.metalness===.48&&o.material.vertexColors)
 let worst=0
 for(let i=0;i<pillars.count;i++){
  pillars.getMatrixAt(i,m)
  p.setFromMatrixPosition(m)
  p.y+=1.13
  ray.set(p,aim.set(0,-1,0))
  const [cap]=ray.intersectObject(abaci,false),[panel]=ray.intersectObject(ceiling,false)
  worst=Math.max(worst,Math.abs(cap.distance-panel.distance))
  p.y-=.186
  ray.set(origin,aim.subVectors(p,origin).normalize())
  const first=ray.intersectObjects(list,false).find(h=>!h.object.material.transparent)
  assert.equal(first.object.material.metalness,.48,'curtain or open shaft above the capital')
 }
 assert(worst<.00001,'capital detached from ceiling')
 // Both the curved and straight bays used to have two surfaces at the
 // same depth immediately behind the lip of the parapet.
 for(let i=0;i<19;i++)for(let j=1;j<=7;j++){
  const theta=T.MathUtils.clamp((i-9)*Math.PI/11,-Math.PI/2,Math.PI/2)
  p.set(11.065*Math.sin(theta),j*3-.4,11.065*Math.cos(theta)+3*Math.min(0,i-3.5,14.5-i))
  ray.set(p,aim.set(0,1,0))
  const [a]=ray.intersectObject(ceiling,false),[b]=ray.intersectObject(metal,false)
  assert(a&&Math.abs(a.distance-.17)<.00001)
  assert(!b||b.distance>a.distance+.001,'double soffit')
 }
 // Sample the centre line of each tie along the actual mesh triangles.
 const fabric=list.find(o=>o.count===134&&o.material.vertexColors)
 const piping=list.find(o=>o.count===134&&!o.material.vertexColors)
 const cloth=new T.Mesh(fabric.geometry,fabric.material)
 const pos=piping.geometry.attributes.position,cols=5,first=pos.count-cols*4
 const add=(i,t)=>p.addScaledVector(v.fromBufferAttribute(pos,i),t)
 let samples=0
 for(let i=0;i<piping.count;i++){
  piping.getMatrixAt(i,m)
  fabric.getMatrixAt(i,cloth.matrixWorld)
  for(const seat of [origin,new T.Vector3(1.54,1.23,1)])for(let wing=0;wing<2;wing++)for(let k=1;k<40;k++){
   const x=(cols-1)*k/40,j=Math.floor(x),u=x-j,n=first+2*wing*cols+j
   p.setScalar(0)
   if(u<=.5){add(n,.5-u);add(n+1,u);add(n+cols,.5)}
   else{add(n+1,.5);add(n+cols,1-u);add(n+cols+1,u-.5)}
   p.applyMatrix4(m)
   ray.set(seat,aim.subVectors(p,seat).normalize())
   const [hit]=ray.intersectObject(cloth,false)
   assert(!hit||hit.distance>=p.distanceTo(seat)-.0001,'trim inside a pleat')
   samples++
  }
 }
 const triangles=list.reduce((sum,o)=>sum+o.count*(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0)
 assert.equal(samples,20904)
 assert(list.length<=(high?47:46))
 assert(triangles<=(high?202155:80175))
 console.log('PASS · gallery capitals, soffits and visible ties',{high,samples,maxGapMm:worst*1000,triangles})
}
