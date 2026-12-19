import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {mountDyson} from './dyson'
import {bedsideShadows,glasses} from './bedside-glasses'

type Vec=[number,number,number]
const {sin,cos,PI}=Math
export function bedside(table:T.Group,holder:T.Group,lite:boolean,reduced:boolean,model:Promise<T.Group|undefined>){
 const paint=(color:number,metalness=0,roughness=.63)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const enamel=paint(0xe4e1d8,.1,.32),silver=paint(0xc8bfa9,.83,.3)
 const ink=paint(0x171820,.21,.43),gloss=paint(0x43575a,.33,.22)
 const paper=paint(0xe6d6be),russet=paint(0x8e452a,.055,.69)
 function mesh(p:T.Object3D,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
  const item=new T.Mesh(g,m);item.position.set(x,y,z);item.castShadow=item.receiveShadow=true;p.add(item)
  return item
 }
 function box(p:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,l:number,r=.002){
  return mesh(p,r?new RoundedBoxGeometry(w,h,l,1,r):new T.BoxGeometry(w,h,l),m,x,y,z)
 }
 function cylinder(p:T.Object3D,m:T.Material,x:number,y:number,z:number,r:number,h:number,rt=r,open=false){
  return mesh(p,new T.CylinderGeometry(rt,r,h,lite?20:36,1,open),m,x,y,z)
 }
 function cord(p:T.Object3D,m:T.Material,r:number,pts:Vec[],steps=lite?14:28){
  const path=new T.CatmullRomCurve3(pts.map(pt=>new T.Vector3(...pt)))
  return mesh(p,new T.TubeGeometry(path,steps,r,lite?5:7),m,0,0,0)
 }
 function part(p:T.Object3D,x:number,y:number,z:number,angle=0){
  const child=new T.Group();child.position.set(x,y,z);child.rotation.y=angle;p.add(child);return child
 }
 const top=part(table,0,.217,0)
 top.name='Bedside top'
 const shadow=bedsideShadows(top)
 const fan=mountDyson(top,model,lite,reduced)
 // Leave the rear of the fixed foot, then follow the tabletop to the edge.
 cord(table,ink,.0046,[[-.216,.226,.372],[-.2265,.226,.3825],[-.234,.225,.390]],5).name='Lead sleeve'
 cord(table,ink,.003,[[-.218,.226,.374],[-.231,.225,.387],[-.244,.2228,.40],[-.264,.2206,.412],[-.302,.2204,.418],
  [-.334,.2206,.411],[-.346,.2202,.406],[-.358,.204,.401],[-.365,.044,.36],[-.364,-.134,.25]]).name='Fan lead'
 shadow.mark(top,.00026,-.301,.415,.053,.006,.42)
 // Three differently bound pocket notebooks with exposed page blocks.
 for(let i=0;i<3;i++){
  const g=part(top,.107,i*.018,.108,[.19,-.055,.33][i]),c=[gloss,ink,russet][i]
  g.name='Notebook '+(i+1)
  const w=.207-.012*i,h=.134-.007*i
  for(const s of [.001,.017])box(g,c,0,s,0,w,.002,h)
  box(g,paper,0,.009,0,w-.007,.014,h-.006)
  box(g,c,0,.009,-h/2+.001,w,.017,.005)
  for(const s of [.005,.009,.013])box(g,silver,w/2-.003,s,0,.0013,.0006,h-.007,0)
  if(i===2)box(g,ink,-w*.414,.0181,0,.006,.0002,h-.004,0)
 }
 const card=part(top,.039,0,-.045,.61)
 card.name='Cards'
 for(let i=0;i<4;i++)box(card,paper,.001*i,.0005+.001*i,-.003*i,.113,.001,.067,0).rotation.y=i*.109
 const foil=part(card,.003,.004,-.009,.327)
 box(foil,gloss,-.039,.00009,-.014,.016,.00014,.016,0)
 box(foil,silver,.009,.00009,.008,.072,.00014,.0012,0)
 box(foil,russet,.02,.00009,.013,.05,.00014,.0012,0)
 shadow.mark(card,.00026,0,0,.079,.049,.46)
 const pencil=part(top,.192,.0037584,-.067,.59)
 pencil.name='Pencil'
 pencil.rotation.z=.0024
 function ferrule(m:T.Material,start:number,end:number,r:number,tip=r){
  const piece=mesh(pencil,new T.CylinderGeometry(tip,r,end-start,8),m,(start+end)/2,0,0)
  piece.rotation.z=-PI/2
 }
 ferrule(ink,-.076,-.073,.00009,.001)
 ferrule(paper,-.073,-.066,.001,.0036)
 ferrule(ink,-.066,.059,.0036)
 ferrule(silver,.059,.069,.0039)
 ferrule(russet,.069,.076,.00345)
 shadow.mark(pencil,.00026,0,0,.087,.006,.56)
 const frames=part(top,.107,.054,.107,.25)
 frames.name='Reading glasses'
 glasses(frames,ink,silver,lite)
 for(const side of [-1,1]){
  shadow.mark(frames,.05424,side*.034,0,.037,.025,.21)
  shadow.mark(frames,.05424,0,side*.011,.065,.005,.44)
 }
 shadow.finish()
 // Tinted fluted PET with horizontal ribs, neck rings and plain paper bands.
 const bark=new T.MeshStandardMaterial({vertexColors:true,metalness:.025,roughness:.185})
 const bottle=(p:T.Group,x:number,z:number,scale:number,index:number)=>{
  const g=part(p,x,0,z,.46*index)
  g.name='PET '+(index+1)
  g.scale.setScalar(scale)
  const outline=[[0,.006],[.031,.006],[.038,0],[.043,.005],[.045,.019],[.043,.033]]
  for(let i=0;i<5;i++){
   const h=.037+i*.014;outline.push([.041,h],[.044,h+.004],[.044,h+.011])
  }
  outline.push([.0422,.112],[.0426,.186],[.045,.191],[.045,.208],[.042,.214],[.045,.218],[.043,.228],[.036,.245],[.019,.266],[.014,.272],[.014,.287],[0,.287])
  const geo=new T.LatheGeometry(outline.map(([r,y])=>new T.Vector2(r,y)),lite?19:31)
  const points=geo.attributes.position,attr=new T.BufferAttribute(new Float32Array(points.count*3),3)
  const shade=new T.Color([0x397560,0xaccad1,0x728c92,0x255546][index])
  for(let i=0;i<points.count;i++){
   const h=points.getY(i),th=Math.atan2(points.getX(i),points.getZ(i))
   const wave=1+(h<.034?.074:h<.114?.025:0)*cos(6*th)
   const light=(.79+.18*cos(9*th)+.06*sin(21*th))*(h<.034?.68:h>.219?1.32:1)
   points.setXYZ(i,points.getX(i)*wave,h,points.getZ(i)*wave)
   attr.setXYZ(i,shade.r*light,shade.g*light,shade.b*light)
  }
  geo.setAttribute('color',attr);geo.computeVertexNormals()
  mesh(g,geo,bark,0,0,0)
  cylinder(g,paper,0,.149,0,.0425,.065,.0429,true)
  const cap=[gloss,enamel,gloss,russet][index]
  for(const h of [.121,.125,.176]){
   const radius=.04285+(h-.121)*.006
   cylinder(g,cap,0,h,0,radius,.002,radius,true)
  }
  cylinder(g,enamel,0,.274,0,.019,.003)
  const lid=cylinder(g,cap,0,.287,0,.016,.02)
  const vertices=lid.geometry.attributes.position
  for(let i=0;i<vertices.count;i++){
   const x=vertices.getX(i),z=vertices.getZ(i)
   const grip=1+.031*cos(Math.atan2(x,z)*(lite?10:18))
   vertices.setXYZ(i,x*grip,vertices.getY(i),z*grip)
  }
  lid.geometry.computeVertexNormals()
  cylinder(g,cap,0,.138,.043,.012,.003).rotation.x=PI/2
 }
 bottle(top,-.239,-.367,1.08,0)
 bottle(top,-.079,-.403,.89,1)
 bottle(top,-.20,-.23,.72,2)
 bottle(part(holder,.061,.0195,0),0,0,1.14,3)
 return fan
}
