import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {V,tau,group,mesh,pigment,neon} from './orbit'
import type {visitors} from './visitors'
import type {Expression} from './performance'

type Cast=Awaited<ReturnType<typeof visitors>>
// Bake rigid details in joint space. Each metal, inlay and mineral layer
// is a single draw regardless of the number of segments in the ornament.
function metalwork(parent:T.Object3D,high:boolean){
 const layers=new Map<T.Material,T.BufferGeometry[]>()
 function append(m:T.Material,g:T.BufferGeometry){
  const bucket=layers.get(m)??[]
  // The untextured layers can retain every shared vertex of the chains,
  // rings and pearls. Only the faceted octahedra need an explicit index.
  g.deleteAttribute('uv')
  if(!g.index)g.setIndex(Array.from({length:g.attributes.position.count},(_,i)=>i))
  bucket.push(g);layers.set(m,bucket)
 }
 function bead(m:T.Material,p:T.Vector3,r:number){
  append(m,new T.SphereGeometry(r,high?10:7,high?7:5).translate(p.x,p.y,p.z))
 }
 function trace(m:T.Material,points:T.Vector3[],r:number,steps=24){
  append(m,new T.TubeGeometry(new T.CatmullRomCurve3(points),high?steps:Math.ceil(.68*steps),r,high?8:6))
 }
 function finish(){
  for(const [m,parts] of layers){
   mesh(parent,mergeGeometries(parts),m)
   parts.forEach(p=>p.dispose())
  }
  layers.clear()
 }
 return {bead,trace,append,finish}
}

export function host(parent:T.Group,model:Cast,smoke:boolean,high:boolean){
 const actor=model.actor(parent,smoke?0xdeb19b:0x9dc6cb,!smoke,smoke?-.9:1.04)
 const {skull,g}=actor
 const copper=pigment(smoke?0xb97545:0xffdf9a,.54,.27)
 const enamel=pigment(smoke?0x241e29:0x133543,.37,.28)
 const tip=neon(smoke?0xff844a:0x91fbed)
 const jewel=pigment(smoke?0x8c4125:0x4abcae,.46,.22)
 jewel.emissive.setHex(smoke?0x2d0b02:0x03272a)
 const crown=group(skull,0,.252,-.127)
 const rig=metalwork(crown,high),face=metalwork(skull,high)
 const halo=group(crown)
 const edge=metalwork(halo,high)
 const arc=(r:number,z:number,from:number,to:number,n:number)=>
  Array.from({length:n+1},(_,i)=>V(r*Math.sin(from+(to-from)*i/n),r*Math.cos(from+(to-from)*i/n),z))
 if(!smoke){
  // Nacre. A broken astrolabe with vanes of polished shell.
  for(const [r,z] of [[.379,0],[.397,-.019],[.415,0],[.287,.014]]){
   rig.trace(copper,arc(r,z,-2.16,2.16,52),.004,80)
  }
  for(let i=-14;i<=14;i++){
   const a=i*.147,tall=1-(Math.abs(i)/15)**1.44
   const len=.111+tall*.077+.061*(i%2===0?1:0)
   const x=Math.sin(a),y=Math.cos(a)
   const r=.302+len/2
   const vane=new T.OctahedronGeometry(1,0).scale(.021,len*.59,.023).rotateY(a*1.25).rotateZ(-a).translate(x*r,y*r,-.026)
   rig.append(i%3?jewel:enamel,vane)
   rig.trace(copper,[V(x*.27,y*.27,.033),V(x*.37,y*.37,.009),V(x*(r+len*.5),y*(r+len*.5),-.014)],.0026,8)
   edge.bead(tip,V(x*.397,y*.397,.013),i%4?.004:.009)
   edge.bead(copper,V(x*.438,y*.438,-.015),.006)
  }
  for(let j=0;j<3;j++){
   const r=.047+j*.007
   face.trace(j===0?copper:enamel,arc(r,.255,-2.4,2.4,22).map(p=>V(p.x,.32+p.y*.68,p.z-.019*p.y/.05)),.0023,30)
  }
 }else{
  // Vesper. Ridged fossil horns and votive chains cast in warm metal.
  for(const side of [-1,1]){
   const horn=new T.CatmullRomCurve3([V(.14*side,.03,0),V(.31*side,.22,-.04),V(.435*side,.137,-.017),V(.416*side,-.043,.08),V(.311*side,-.136,.181),V(.22*side,-.09,.255)])
   const shell=new T.TubeGeometry(horn,high?72:46,.081,high?18:12,false)
   const a=shell.attributes.position,N=high?19:13
   for(let i=0;i<a.count;i++){
    const u=Math.floor(i/N)/(high?72:46),q=horn.getPointAt(u)
    const v=V().fromBufferAttribute(a,i).sub(q).multiplyScalar((1-u*.99)**.79*(1+.08*Math.sin(u*104))).add(q)
    a.setXYZ(i,v.x,v.y,v.z)
   }
   shell.computeVertexNormals();rig.append(enamel,shell)
   for(let j=1;j<=20;j++){
    const t=j/22,r=.085*(1-t*.99)**.79
    const ring=new T.TorusGeometry(r,j%4?.002:.005,6,high?28:18)
    ring.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,0,1),horn.getTangentAt(t)))
    const p=horn.getPointAt(t)
    rig.append(j%4?copper:jewel,ring.translate(p.x,p.y,p.z))
   }
   for(let j=0;j<3;j++){
    const pts=Array.from({length:13},(_,i)=>{
     const u=i/12
     return V(side*(.174+.235*u),-.03-(.18+.043*j)*Math.sin(Math.PI*u),.106-.11*u)
    })
    edge.trace(copper,pts,.002,24)
    edge.bead(tip,pts[6],.006)
    edge.bead(jewel,pts[6].clone().add(V(0,-.013,0)),.01)
   }
  }
  for(let i=0;i<5;i++){
   const y=.27+.026*i
   face.bead(i%2?copper:tip,V(0,y,.267-.012*i),.0085-.0009*i)
  }
 }
 for(const s of [-1,1]){
  const dots=smoke?8:6
  for(let i=0;i<dots;i++){
   const u=i/dots
   face.bead(i%3?copper:tip,V(s*(.055+.112*u),.127+.061*u*u,.213-.082*u*u),.0035+.001*Math.sin(u*4))
  }
 }
 rig.finish();face.finish();edge.finish()
 const collar=group(g,0,2.035,0),bands=metalwork(collar,high)
 for(let j=0;j<7;j++){
  const r=.135+.011*j
  const p=arc(r,0,0,tau,33).map(v=>V(v.x*(1+.094*j),-.021*j-.1*Math.max(v.y,0)*j,v.y-.029))
  bands.trace(j%2?copper:enamel,p,j%2?.006:.014,40)
 }
 for(let i=-6;i<=6;i++){
  const u=i/6
  const y=-.37+.19*Math.abs(u)
  bands.append(i%2?enamel:jewel,new T.OctahedronGeometry().scale(.021,.048,.016).translate(.193*u,y,.178-.104*u*u))
  bands.bead(tip,V(.193*u,y+.032,.196-.104*u*u),.004)
 }
 bands.finish()
 const scale=smoke?.856:.811
 g.scale.setScalar(scale)
 function pose(t:number,extend:number,face:Expression|undefined,look:number,reduced:boolean){
  actor.animate(reduced?0:t,extend*.88,face,reduced?0:look)
  const {arm,elbow,hand}=actor.limbs[0]
  const blend=(a:number,b:number)=>a+(b-a)*extend
  arm.rotation.set(blend(-.22,-.77),blend(.19,.035),blend(.047,.29))
  elbow.rotation.set(blend(-.52,-1.35),blend(.14,-.066),blend(0,.17))
  hand.rotation.set(blend(.04,.44),.07,blend(-.11,-.68))
  const motion=reduced?0:1
  collar.rotation.z=.022*Math.sin(t*1.7)*motion
  halo.rotation.z=(smoke?.031:.18)*motion*Math.sin(t*.61)
  crown.rotation.x=.025*Math.sin(t*.93)*motion
  actor.iris.scale.y=.18+.82*extend
 }
 const grip=group(actor.limbs[0].hand,.024,-.181,.041)
 return {g,pose,grip,skull}
}
