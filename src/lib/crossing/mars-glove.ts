import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {group,mesh,pigment,V,ease} from './orbit'

// Right hand. The meeting places g at the object in metres. The machined
// components and all linkage lengths below are in millimetres, +Z dorsal.
export function glove(parent:T.Group,high:boolean){
 const g=group(parent),hand=group(g),wrist=group(hand)
 hand.scale.setScalar(.001)
 const skin=pigment(0xffffff,.09,.69),steel=pigment(0xffffff,.57,.34)
 skin.vertexColors=steel.vertexColors=true
 const plate=0xddd4bf,seal=0x151b20,slate=0x36434b,brass=0xc28240,rim=0x98a6ac
 const parts=new Map<T.Object3D,Map<T.Material,T.BufferGeometry[]>>()
 function add(node:T.Object3D,mat:T.Material,b:T.BufferGeometry,col:number){
  const rgb=new T.Color(col)
  const array=new Float32Array(b.attributes.position.count*3)
  for(let i=0;i<array.length;i+=3)rgb.toArray(array,i)
  b.setAttribute('color',new T.BufferAttribute(array,3))
  b.deleteAttribute('uv')
  const list=parts.get(node)??new Map()
  const bucket=list.get(mat)??[]
  bucket.push(b);list.set(mat,bucket);parts.set(node,list)
 }
 const detail=high?16:9
 // One bevel segment per edge. Keep an indexed grid like the bearings
 // and cables, so common corners can share position, normal and colour.
 function panel(node:T.Object3D,x:number,y:number,z:number,w:number,h:number,d:number,r:number,col:number,mat:T.Material=steel,angle=0){
  const box=new T.BoxGeometry(1,1,1,3,3,3)
  const {position:p,normal:n}=box.attributes,v=V()
  r=Math.min(r,w/2,h/2,d/2)
  for(let i=0;i<p.count;i++){
   const a=p.getX(i),b=p.getY(i),c=p.getZ(i)
   v.set(Math.round(a*2),Math.round(b*2),Math.round(c*2)).normalize()
   n.setXYZ(i,v.x,v.y,v.z)
   p.setXYZ(i,Math.sign(a)*(w/2-r)+r*v.x,Math.sign(b)*(h/2-r)+r*v.y,Math.sign(c)*(d/2-r)+r*v.z)
  }
  add(node,mat,box.rotateZ(angle).translate(x,y,z),col)
 }
 function tube(node:T.Object3D,p:T.Vector3,q:T.Vector3,r:number,end:number,col:number,mat:T.Material=skin,sides=detail){
  const dir=q.clone().sub(p),mid=p.clone().lerp(q,.5)
  const m=new T.CylinderGeometry(end,r,dir.length(),sides)
  m.applyQuaternion(new T.Quaternion().setFromUnitVectors(V(0,1,0),dir.normalize()))
  add(node,mat,m.translate(mid.x,mid.y,mid.z),col)
 }
 function cable(node:T.Object3D,path:T.Vector3[],r:number,col:number){
  add(node,skin,new T.TubeGeometry(new T.CatmullRomCurve3(path),high?12:6,r,high?7:4,false),col)
 }

 // Telescoping gauntlet and ribbed pressure seal. Route the extensor lines
 // beneath a floating dorsal shield, into separate sockets at the knuckles.
 const start=V(119,-64,40),dir=V(.52,-.72,.38).normalize()
 const at=(s:number)=>start.clone().addScaledVector(dir,s)
 tube(wrist,at(5),at(680),47,96,slate)
 for(let i=0;i<9;i++){
  const t=13*i+56
  tube(wrist,at(t),at(t+8),52+i,54+i,i===3?brass:seal)
 }
 tube(wrist,at(1),at(48),45,53,seal)
 tube(wrist,at(9),at(13),49,49,brass,steel)
 tube(wrist,at(16),at(42),49,54,plate,steel)
 tube(wrist,at(43),at(48),54,55,rim,steel)
 panel(wrist,99,-25,21,65,91,47,19,slate,skin,-.34)
 panel(wrist,103,-27,43,54,81,18,8,seal,skin,-.34)
 panel(wrist,107,-27,50,45,75,11,5,plate,steel,-.34)
 panel(wrist,111,-26,56,17,45,2,1,slate,steel,-.34)
 for(let i=0;i<5;i++){
  panel(wrist,108+2*i,-39+6*i,57,12,2.7,1.5,.65,i===4?brass:seal,steel,-.34)
 }
 const bases=[V(65,16,19),V(62,-7,4),V(65,-29,-3),V(73,-49,-4),V(65,-56,46)]
 bases.forEach((base,i)=>{
  const socket=V(93+i*4,-2-13*i,28)
  tube(wrist,socket,base,14,10,slate)
  for(const s of [-1,1]){
   const y=9-15*i+s*2.7
   cable(wrist,[V(130,-65+4*i+s*3,78),V(117,y-12,49),V(86+i*3,y,48),
    V(base.x+8,base.y+s*2.7,base.z+18),V(base.x,base.y+s*2.7,base.z+7)],2,s===1?seal:brass)
  }
 })

 // A sealed bearing, retaining ring and recessed hex fastener on each axis.
 // Pinchers close around Z, the remaining fingers curl underneath around Y.
 function bearing(node:T.Group,r:number,pinch:boolean){
  const p=(u:number)=>pinch?V(0,0,r*u):V(0,r*u,0)
  tube(node,p(-.82),p(.82),r,r,seal)
  for(const s of [-1,1]){
   tube(node,p(s*.79),p(s*.94),r*.85,r*.78,rim,steel)
   tube(node,p(s*.94),p(s*1.01),r*.54,r*.54,brass,steel)
   tube(node,p(s*1.01),p(s*1.04),r*.25,r*.25,seal,skin,6)
  }
 }
 function finger(index:number,a:number,b:number,c:number,radius:number){
  const base=bases[index],pinch=index===0||index===4
  const root=group(hand,base.x,base.y,base.z)
  const middle=group(root,-a),tip=group(middle,-b)
  for(const [bone,len,r] of [[root,a,radius],[middle,b,radius*.92],[tip,c,radius*.81]] as const){
   const last=bone===tip
   bearing(bone,r,pinch)
   panel(bone,-len*.52,0,0,len,r*1.68,r*1.47,r*.56,slate,skin)
   // Enamel bridge over the actuator. Leave the pins and pads exposed.
   const width=len-r*(last?.56:.95)
   const x=-len*.5-(last?r*.31:0)
   panel(bone,x,0,r*.69,width,r*1.6,r*.67,r*.31,plate)
   panel(bone,x,0,r*1.025,width*.67,r*.37,r*.08,r*.04,seal,skin)
   tube(bone,V(x+width*.29,0,r*1.06),V(x-width*.29,0,r*1.06),r*.092,r*.092,brass,steel,6)
   if(!last){
    for(const s of [-1,1]){
     tube(bone,V(-r*.36,s*r*.81,0),V(-len+r*.33,s*r*.81,0),r*.14,r*.13,rim,steel,7)
    }
   }else{
    // Raised tactile ridges on the face that actually contacts the object.
    const pad=pinch?(index===4?1:-1):0
    panel(bone,-len,pad*r*.3,pinch?0:-r*.3,1.78*r,1.62*r,1.6*r,.73*r,seal,skin)
    for(let i=-1;i<=1;i++){
     panel(bone,-len+i*3,pad*r*1.08,pinch?0:-r*1.08,1.3,pinch?1.5:r,pinch?r:1.5,.6,slate,skin)
    }
   }
  }
  return {root,middle,tip,a,b,c}
 }
 const index=finger(0,31,23,17,11),thumb=finger(4,36,29,23,12.4)
 const free=[finger(1,33,24,18,11),finger(2,31,22,17,10.4),finger(3,25,18,15,9)]
 // Merge once per moving link and finish. No mesh updates during the shot.
 for(const [node,list] of parts)for(const [mat,b] of list){
  mesh(node,mergeGeometries(b),mat)
  b.forEach(m=>m.dispose())
 }
 parts.clear()

 // Fix the distal curl, then solve the two remaining links in the plane
 // through the pad and socket. This keeps both contact points independent
 // of the camera path, frame rate and duration of the preceding dialogue.
 function seat({root,middle,tip,a,b,c}:typeof index,x:number,y:number,z:number,bend:number){
  const dx=x-root.position.x,dy=y-root.position.y,dz=z-root.position.z
  const u=b+c*Math.cos(bend),v=c*Math.sin(bend),reach=Math.hypot(u,v)
  const cosine=(dx*dx+dy*dy+dz*dz-a*a-reach*reach)/(2*a*reach)
  const elbow=Math.sign(bend)*Math.acos(T.MathUtils.clamp(cosine,-1,1))
  const offset=Math.atan2(reach*Math.sin(elbow),a+reach*Math.cos(elbow))
  root.rotation.set(0,Math.atan2(dz,-dx),-Math.atan2(dy,Math.hypot(dx,dz))-offset,'YXZ')
  middle.rotation.z=elbow-Math.atan2(v,u)
  tip.rotation.z=bend
 }
 function close(u:number,smoke:boolean){
  // Thumb opposes first. The index follows, then the remaining digits settle
  // with a small delay at each successive joint, finishing at transfer.
  const opposition=ease(u,0,.86),contact=ease(u,.06,.94)
  // Turn the palm clear of the long paper roll, which points along +X.
  hand.rotation.y=smoke?-.96:0
  // Offset the palm, not the paper, so both ridges land on the narrow
  // ferrule. On the opal the opposite faces sit 23.31 mm from centre.
  if(smoke)hand.position.set(.003,.001,-.007)
  else hand.position.set(0,0,0)
  const z=smoke?-2:.5
  seat(thumb,4+(smoke?2:-4)*opposition,-58+(smoke?43.83:23.2)*opposition,16+(z-16)*opposition,-.55+(smoke?.3:.51)*opposition)
  seat(index,10-(smoke?3:8.5)*contact,56-(smoke?40.88:21.94)*contact,11+(z-11)*contact,.18+(smoke?.07:.18)*contact)
  free.forEach(({root,middle,tip},i)=>{
   const delay=i*.075
   const flex=ease(u,delay,.62+delay)
   const curl=ease(u,.12+delay,.73+delay)
   const settle=ease(u,.24+delay,.85+delay)
   root.rotation.set(0,-.55-.42*flex-.06*i,.14+.09*i-.1*flex)
   middle.rotation.y=-.47-.78*curl
   tip.rotation.y=-.22-.57*settle
  })
 }
 return {g,close}
}
