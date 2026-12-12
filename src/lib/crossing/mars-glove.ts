import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {group,mesh,pigment,V} from './orbit'

// Right glove in metres, origin at the pinch. Fingers close in sequence.
// The forearm continues behind the camera so the cuff never floats.
export function glove(parent:T.Group,high:boolean){
 const g=group(parent),wrist=group(g)
 const skin=pigment(0xfafafa,.18,.63)
 const steel=pigment(0xffffff,.48,.36)
 const plate=0xb6aea1,seal=0x1d2125,slate=0x36434b,brass=0xb17a3b
 const parts=new Map<T.Object3D,Map<T.Material,T.BufferGeometry[]>>()
 function add(node:T.Object3D,mat:T.Material,geom:T.BufferGeometry,col:number){
  const b=geom.index?geom.toNonIndexed():geom
  if(geom.index)geom.dispose()
  const rgb=new T.Color(col)
  const array=new Float32Array(b.attributes.position.count*3)
  for(let i=0;i<array.length;i+=3)rgb.toArray(array,i)
  b.setAttribute('color',new T.BufferAttribute(array,3))
  const list=parts.get(node)??new Map()
  const bucket=list.get(mat)??[]
  bucket.push(b);list.set(mat,bucket);parts.set(node,list)
 }
 const detail=high?12:8
 function joint(node:T.Object3D,x:number,y:number,z:number,r:number,col=seal){
  add(node,skin,new T.SphereGeometry(r,detail,8).translate(x,y,z),col)
 }
 function tube(node:T.Object3D,p:T.Vector3,q:T.Vector3,r:number,end:number,col:number,mat:T.Material=skin){
  const dir=q.clone().sub(p),mid=p.clone().lerp(q,.5)
  const m=new T.CylinderGeometry(end,r,dir.length(),detail)
  m.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()))
  add(node,mat,m.translate(mid.x,mid.y,mid.z),col)
 }
 const start=V(.112,-.093,.055),dir=V(.4,-.54,.22).normalize()
 const at=(s:number)=>start.clone().addScaledVector(dir,s)
 tube(wrist,at(.008),at(.68),.054,.103,slate)
 for(let i=0;i<10;i++){
  const t=.015*i+.051
  tube(wrist,at(t),at(t+.009),.063+.001*i,.061+.001*i,i===3?brass:seal)
 }
 tube(wrist,at(.02),at(.049),.058,.064,plate,steel)
 add(wrist,skin,new T.SphereGeometry(1,detail,9).scale(.065,.04,.034).rotateZ(-.64).translate(.084,-.064,.037),slate)
 add(wrist,steel,new T.SphereGeometry(1,detail,8).scale(.046,.036,.014).rotateZ(-.57).translate(.1,-.052,.065),plate)
 for(let i=0;i<4;i++)tube(wrist,V(.075+.008*i,-.066-.004*i,.08),V(.09+.008*i,-.04-.004*i,.078),.0018,.0018,seal)
 // Free fingers curl toward the palm while the index meets the object.
 const fingers=Array.from({length:4},(_,i)=>{
  const k=group(g,.067-.007*i,-.009-.021*i,.018-.012*i)
  const knuckle=group(k,-.029,0,0)
  const tip=group(knuckle,-.021,0,0)
  for(const [bone,len,r] of [[k,.029,.012],[knuckle,.021,.011],[tip,.016,.0096]] as const){
   joint(bone,0,0,0,r)
   tube(bone,V(),V(-len,0,0),r,r*.87,slate)
   tube(bone,V(-.003,0,r*.58),V(-len+.003,0,r*.58),r*.68,r*.61,i===0?plate:slate,steel)
   joint(bone,-len,0,0,r*.91)
  }
  return {k,knuckle,tip}
 })
 const thumb=group(g,.035,-.069,.046)
 tube(thumb,V(),V(-.031,.02,0),.019,.014,slate)
 joint(thumb,-.031,.02,0,.014)
 tube(thumb,V(-.031,.02,0),V(-.038,.052,-.026),.014,.011,plate)
 joint(thumb,-.038,.052,-.026,.012)
 skin.vertexColors=steel.vertexColors=true
 for(const [node,list] of parts)for(const [mat,b] of list){
  mesh(node,mergeGeometries(b),mat)
  b.forEach(m=>m.dispose())
 }
 function close(u:number,smoke:boolean){
  // Seat the pads on opposite sides of the actual object as the grip closes.
  thumb.position.y=-.069+(smoke?.018:-.009)*u
  thumb.rotation.x=-.38*u+(smoke?-.08:.22)
  thumb.rotation.y=.27*(1-u)
  fingers.forEach(({k,knuckle,tip},i)=>{
   const t=Math.max(0,Math.min(1,u*1.35-i*.11))
   if(!i)k.position.set(.067-.003*t,-.009+(smoke?.009:.019)*t,.018+.013*t)
   k.rotation.z=i?.28+.36*t:-.48+.24*t
   k.rotation.y=i?-.78*t:-.23-.43*t
   knuckle.rotation.y=i?-.34-.78*t:-.12+.26*t
   tip.rotation.z=i?.52:.16*t
   tip.rotation.y=-.14+(i?-.47:.25)*t
  })
 }
 return {g,close}
}
