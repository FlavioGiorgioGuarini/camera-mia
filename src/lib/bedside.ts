import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'

// The scan shows an oval air outlet on a short base, a pile of books
// and several bottles. Labels and the controls on the base are original.
type Vec=[number,number,number]
const {sin,cos,PI}=Math
export function bedside(table:T.Group,holder:T.Group,lite:boolean,reduced:boolean){
 const paint=(color:number,metalness=0,roughness=.63)=>new T.MeshStandardMaterial({color,metalness,roughness})
 const enamel=paint(0xe4e1d8,.1,.32),silver=paint(0xc8bfa9,.83,.3)
 const ink=paint(0x171820,.21,.43),gloss=paint(0x43575a,.33,.22)
 const paper=paint(0xe6d6be),russet=paint(0x8e452a,.055,.69)
 const lamp=new T.MeshBasicMaterial({color:0xff9e4f})
 const indicator=new T.MeshBasicMaterial({color:0x15191a})
 function mesh(p:T.Object3D,g:T.BufferGeometry,m:T.Material,x:number,y:number,z:number){
  const item=new T.Mesh(g,m);item.position.set(x,y,z);item.castShadow=item.receiveShadow=true;p.add(item)
  return item
 }
 function box(p:T.Object3D,m:T.Material,x:number,y:number,z:number,w:number,h:number,l:number,r=.002){
  return mesh(p,new RoundedBoxGeometry(w,h,l,1,r),m,x,y,z)
 }
 function cylinder(p:T.Object3D,m:T.Material,x:number,y:number,z:number,r:number,h:number,rt=r){
  return mesh(p,new T.CylinderGeometry(rt,r,h,lite?20:36),m,x,y,z)
 }
 function cord(p:T.Object3D,m:T.Material,r:number,pts:Vec[]){
  const path=new T.CatmullRomCurve3(pts.map(pt=>new T.Vector3(...pt)))
  return mesh(p,new T.TubeGeometry(path,lite?14:28,r,lite?5:7),m,0,0,0)
 }
 function part(p:T.Object3D,x:number,y:number,z:number,angle=0){
  const child=new T.Group();child.position.set(x,y,z);child.rotation.y=angle;p.add(child);return child
 }
 const top=part(table,0,.217,0)
 const base=part(top,-.102,0,.286,1.26)
 base.userData.id='bed'
 cylinder(base,ink,0,.008,0,.092,.015)
 cylinder(base,enamel,0,.082,0,.093,.139,.088)
 cylinder(base,silver,0,.152,0,.089,.009)
 cylinder(base,enamel,0,.162,0,.088,.013,.081)
 // Air intakes on the rear, with a solid strip at the front for controls.
 const holes=document.createElement('canvas');holes.width=512;holes.height=96
 const draw=holes.getContext('2d')!
 draw.fillStyle='#ccc9c1';draw.fillRect(0,0,512,96)
 for(let y=3;y<96;y+=6)for(let x=1;x<512;x+=6){
  if(x<42||x>470)continue
  draw.fillStyle='#413d39';draw.beginPath();draw.arc(x+(y%12===3?0:3),y,1.9,0,PI*2);draw.fill()
 }
 const grille=new T.CanvasTexture(holes);grille.colorSpace=T.SRGBColorSpace;grille.anisotropy=4
 const screen=new T.MeshStandardMaterial({map:grille,roughness:.6})
 mesh(base,new T.CylinderGeometry(.0918,.0936,.051,lite?24:48,1,true),screen,0,.048,0)
 cylinder(base,ink,0,.116,.087,.019,.005).rotation.x=PI/2
 cylinder(base,indicator,0,.116,.090,.012,.003).rotation.x=PI/2
 box(base,silver,0,.089,.09,.019,.003,.003)
 const head=part(base,0,.168,0)
 head.name='oscillation'
 cylinder(head,enamel,0,.017,0,.071,.037,.046)
 // Closed oval lip. Front slot, trim and inner wall travel together.
 function loop(rx:number,ry:number,z:number,r:number,m:T.Material){
  const pts=Array.from({length:48},(_,i)=>new T.Vector3(rx*cos(PI*i/24),ry*sin(PI*i/24),0))
  mesh(head,new T.TubeGeometry(new T.CatmullRomCurve3(pts,true),lite?42:76,r,lite?6:9,true),m,0,.239,z)
 }
 loop(.106,.212,0,.028,enamel)
 loop(.105,.211,.024,.007,silver)
 loop(.101,.207,.027,.005,ink)
 loop(.092,.198,.023,.006,enamel)
 loop(.087,.193,.018,.0025,lamp)
 loop(.104,.21,-.022,.008,enamel)
 cord(table,ink,.003,[[-.184,.235,.269],[-.273,.22,.337],[-.365,.218,.36],[-.363,.045,.36],[-.364,-.134,.25]])
 // Three differently bound pocket notebooks with exposed page blocks.
 for(let i=0;i<3;i++){
  const g=part(top,.107,i*.018,.108,[.19,-.055,.33][i]),c=[gloss,ink,russet][i]
  const w=.207-.012*i,h=.134-.007*i
  for(const s of [.001,.017])box(g,c,0,s,0,w,.002,h)
  box(g,paper,0,.009,0,w-.007,.014,h-.006)
  box(g,c,0,.009,-h/2+.001,w,.017,.005)
  for(const s of [.005,.009,.013])box(g,silver,w/2-.003,s,0,.0013,.0006,h-.007)
 }
 const card=part(top,.039,0,-.045,.61)
 for(let i=0;i<4;i++)box(card,paper,.001*i,.001+.0012*i,-.003*i,.113,.001,.067).rotation.y=i*.109
 const pencil=part(top,.128,.004,.003,.98)
 cylinder(pencil,ink,0,0,0,.0036,.152).rotation.z=PI/2
 cylinder(pencil,silver,.072,0,0,.0039,.009).rotation.z=PI/2
 // Offset folded temples rest above the top cover.
 const frames=part(top,.096,.066,.094,.19)
 for(const k of [-1,1]){
  const lens=mesh(frames,new T.TorusGeometry(.026,.0022,6,26),ink,0,0,k*.034)
  lens.rotation.y=PI/2;lens.rotation.z=-.42;lens.scale.y=.74
  lens.rotation.x=.45
  cord(frames,silver,.0018,[[0,0,k*.06],[.031,.003,k*.04],[.032,.005,-k*.041],[.023,.01,-k*.061]])
 }
 cord(frames,ink,.002,[[0,.003,-.012],[0,.008,0],[0,.003,.012]])
 // Tinted fluted PET with horizontal ribs, neck rings and plain paper bands.
 const bark=new T.MeshStandardMaterial({vertexColors:true,metalness:.18,roughness:.195})
 const bottle=(p:T.Group,x:number,z:number,scale:number,index:number)=>{
  const g=part(p,x,0,z,.46*index)
  g.scale.setScalar(scale)
  const outline=[[0,.006],[.031,.006],[.038,.001],[.043,.005],[.045,.019],[.043,.033]]
  for(let i=0;i<5;i++){
   const h=.037+i*.014;outline.push([.041,h],[.044,h+.004],[.044,h+.011])
  }
  outline.push([.04,.112],[.042,.186],[.045,.191],[.045,.208],[.042,.214],[.045,.218],[.043,.228],[.036,.245],[.019,.266],[.014,.272],[.014,.287],[0,.287])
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
  cylinder(g,paper,0,.149,0,.0427,.065,.044)
  const cap=[gloss,enamel,gloss,russet][index]
  for(const h of [.121,.125,.176])cylinder(g,cap,0,h,0,.0443,.002)
  cylinder(g,enamel,0,.274,0,.019,.003)
  cylinder(g,cap,0,.287,0,.016,.02)
  cylinder(g,cap,0,.138,.043,.012,.003).rotation.x=PI/2
 }
 bottle(top,-.239,-.367,1.08,0)
 bottle(top,-.079,-.403,.89,1)
 bottle(top,-.20,-.23,.72,2)
 bottle(part(holder,.061,.019,0),0,0,1.14,3)
 return {base,head,update:(dusk:number,running:boolean,time:number)=>{
  head.rotation.y=reduced?0:Math.sin(time*1.67)*.54
  indicator.color.setHex(running?0x4fe6dc:0x262525)
  lamp.color.setRGB(.43+dusk*2.7,.36+dusk*.51,.298+dusk*.04)
 }}
}
