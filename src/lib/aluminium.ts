import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'

// Millimetre profiles. Both halves start in XY with the machined face toward
// +Z. The lower housing turns horizontal only after the ports have been cut.
export function aluminium(mac:T.Group,laptop:T.Group,lite:boolean){
 const pi=Math.PI,n=lite?4:8
 const shell=0xbebfc3,edge=0xd6d8dd,slate=0x323136,black=0x101115
 const alloy=new T.MeshStandardMaterial({vertexColors:true,metalness:.62,roughness:.31})
 const graphite=new T.MeshStandardMaterial({vertexColors:true,metalness:.12,roughness:.46})
 const sets=new Map<T.Material,T.BufferGeometry[]>()
 function part(g:T.BufferGeometry,col:number,m=alloy){
  const rgb=new T.Color(col),count=g.attributes.position.count
  const colors=new T.BufferAttribute(new Float32Array(count*3),3)
  for(let i=0;i<count;i++)colors.setXYZ(i,rgb.r,rgb.g,rgb.b)
  g.setAttribute('color',colors)
  if(!sets.has(m))sets.set(m,[])
  sets.get(m)!.push(g)
 }
 function mount(p:T.Group){
  for(const [material,parts] of sets){
   const geo=mergeGeometries(parts).scale(.001,.001,.001)
   if(p===mac)geo.rotateX(-pi/2)
   p.add(new T.Mesh(geo,material))
   for(const g of parts)g.dispose()
  }
  sets.clear()
 }
 // Keep the same vertex ordering through the chamfers, including the
 // thumb relief at the front. That lip is a real slope across the body.
 function line(w:number,h:number,r:number,x=0,y=0,relief?:number){
  const path:T.Vector2[]=[]
  for(let i=0;i<4;i++){
   const cx=x+(i===0||i===3?1:-1)*(w/2-r),cy=y+(i<2?1:-1)*(h/2-r)
   for(let j=0;j<=n;j++){
    const a=pi*.5*(i+j/n)
    path.push(new T.Vector2(cx+r*Math.cos(a),cy+r*Math.sin(a)))
   }
   if(i===2&&relief!==undefined){
    for(const u of [-43,-40,-36,-32,32,36,40,43])
     path.push(new T.Vector2(u,-h/2+relief*(1-T.MathUtils.smoothstep(Math.abs(u),32,43))))
   }
  }
  return path
 }
 type Loop=T.Vector2[]
 function face(loop:Loop,z:number,holes:Loop[]=[]){
  const shape=new T.Shape(loop)
  shape.holes=holes.map(h=>new T.Path(h))
  return new T.ShapeGeometry(shape).translate(0,0,z)
 }
 function band(low:Loop,z0:number,high:Loop,z1:number,open=false){
  const v:number[]=[],uv:number[]=[],index:number[]=[]
  for(let i=0;i<low.length;i++){
   const j=(i+1)%low.length,a=low[i],b=low[j]
   if(open&&Math.abs(a.y-b.y)>180)continue // side walls have their own port profiles
   const c=high[j],d=high[i],k=v.length/3
   v.push(a.x,a.y,z0,b.x,b.y,z0,c.x,c.y,z1,d.x,d.y,z1)
   uv.push(0,0,1,0,1,1,0,1)
   index.push(k,k+1,k+2,k,k+2,k+3)
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(v,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
  g.setIndex(index);g.computeVertexNormals()
  return g
 }
 function pin(x:number,y:number,z:number,r:number,h:number){
  return new T.CylinderGeometry(r,r,h,lite?16:28).rotateX(pi/2).translate(x,y,z)
 }

 const foot=line(316,219,8,0,0,0),flank=line(325,228,11,0,0,0)
 const lower=line(322,225,10,0,0,0),heel=line(324.3,227.3,10.65,0,0,0)
 part(face(foot,8).rotateX(pi),0xa4a4a8)
 part(band(foot,-8,lower,-7.2),shell)
 part(band(lower,-7.2,heel,-5.7),shell)
 part(band(heel,-5.7,flank,-4.3),shell)
 part(band(flank,-4.3,flank,4.7,true),shell)
 const lip=line(325,228,11,0,0,3.8),deck=line(323.9,226.9,10.45,0,0,4)
 part(band(flank,4.7,lip,7.45),shell)
 part(band(lip,7.45,deck,8),edge)
 for(const s of [-1,1]){
  for(const end of [-1,1]){
   part(pin(s*141,end*92,-8.92,8,2.16),black,graphite)
   part(pin(s*141,end*92,-8.19,8.5,.57),slate)
  }
  const side=(g:T.BufferGeometry)=>g.rotateX(pi/2).rotateZ(s*pi/2).translate(s*162.5,0,0)
  const openings:Loop[]=[]
  function port(z:number,w:number,h:number,r:number){
   const x=-s*z
   const mouth=line(w,h,r,x,.55),throat=line(w-.48,h-.48,r-.24,x,.55)
   openings.push(mouth)
   part(side(band(mouth,0,throat,-.32)),edge)
   part(side(band(throat,-.32,throat,-2.14)),slate,graphite)
   part(side(face(throat,-2.14)),0x050608,graphite)
  }
  function socket(z:number){
   port(z,9.3,3.78,1.8)
   part(side(face(line(6.7,.69,.32,-s*z,.55),-1.21)),0x818389)
  }
  if(s<0){
   port(-82,14.4,4.62,1.9)
   for(let i=-2;i<=2;i++)part(side(pin(-82+1.86*i,.55,-1.7,.56,1)),0xd6ac60)
   socket(-62);socket(-47)
   port(-25,4.25,4.25,2.12)
  }else{
   port(-83,15.5,5.6,.89)
   part(side(face(line(11.9,1.12,.47,83,1.26),-1.4)),slate,graphite)
   socket(-62)
   port(-30,27,2.96,.68)
  }
  // The straight sides run from -103 to 103, between the corner tangents.
  const plate=[new T.Vector2(-103,-4.3),new T.Vector2(103,-4.3),new T.Vector2(103,4.7),new T.Vector2(-103,4.7)]
  part(side(face(plate,0,openings)),shell)
 }
 // Same centre and key pitch as keycaps(portable). The top of the keyboard
 // bed lies just below the bases of the keycaps, leaving a continuous shadow.
 const keys=line(282.6,106,4,0,38),bed=line(281.2,104.6,3.3,0,38)
 const recess=line(149.6,82,5,0,-63),pad=line(148.2,80.6,4.3,0,-63)
 const pivot=line(275,8.8,3,0,106)
 const vents=[-150,150].map(x=>[
  new T.Vector2(x-5,-12),new T.Vector2(x+5,-12),
  new T.Vector2(x+5,88),new T.Vector2(x-5,88)
 ])
 part(face(deck,8,[keys,recess,pivot,...vents]),shell)
 part(band(keys,8,bed,7.42),0x6a6b70)
 part(face(bed,7.42),0x0c0b10,graphite)
 part(band(recess,8,pad,7.61),0x44434a,graphite)
 part(face(pad,7.61),0xb8b8bf,graphite)
 part(band(pivot,8,pivot,5.2),slate)
 part(face(pivot,5.2),black,graphite)
 part(new T.CylinderGeometry(3.5,3.5,272,18).rotateZ(pi/2).translate(0,106,8.8),black,graphite)
 for(const s of [-1,1])
  part(new T.CylinderGeometry(3.59,3.59,14,18).rotateZ(pi/2).translate(s*127,106,8.8),slate)

 // Punch an octagon through each cell, with charcoal felt behind the panel.
 // Share the deck material so neither grille needs a separate draw call.
 for(const vent of vents){
  part(face(vent,7.63),black,graphite)
  part(band(vent,8,vent,7.63),slate,graphite)
 }
 const v:number[]=[],uv:number[]=[],ix:number[]=[]
 const cols=lite?4:6,rows=10*cols,size=10/cols
 for(const s of [-1,1])for(let i=0;i<rows;i++)for(let j=0;j<cols;j++){
  const cx=s*150-5+(j+.5)*size,cy=-12+(i+.5)*size
  const first=v.length/3
  for(let k=0;k<12;k++){
   const a=(k-3)*pi/4
   const x=k<4 ? (k===0||k===3 ? .5 : -.5) : .35*Math.cos(a)
   const y=k<4 ? (k<2 ? .5 : -.5) : .35*Math.sin(a)
   v.push(cx+size*x,cy+size*y,8);uv.push(x+.5,y+.5)
  }
  for(let k=0;k<4;k++){
   const next=(k+1)%4,a=first+k,b=first+next
   const p=first+4+2*k,q=first+4+2*next
   ix.push(a,b,p+1,a,p+1,p,b,q,p+1)
  }
 }
 const grille=new T.BufferGeometry()
 grille.setAttribute('position',new T.Float32BufferAttribute(v,3))
 grille.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 grille.setIndex(ix);grille.computeVertexNormals()
 part(grille,shell)
 mount(mac)

 // Lid and bezel sit behind the independent display, whose front is z=6.
 const rim=line(325,211,10,0,106),back=line(320,206,7.5,0,106)
 const gasket=line(322.8,208.8,8.9,0,106),glass=line(320,206,7.5,0,106)
 part(face(back,4).rotateX(pi).translate(0,212,0),shell)
 part(band(back,-4,rim,-2.3),shell)
 part(band(rim,-2.3,rim,1.6),shell)
 part(band(rim,1.6,gasket,2.7),edge)
 part(band(gasket,2.7,glass,3.93),0x292a30,graphite)
 part(face(glass,3.93),0x09090c,graphite)
 const island=line(32,7.7,2.6,0,200.3)
 part(band(island,3.94,island,6.41),black,graphite)
 part(face(island,6.41),0x08080d,graphite)
 part(pin(0,200.1,6.52,1.55,.29),0x333345)
 part(pin(0,200.1,6.75,1.18,.28),0x15233c,graphite)
 part(pin(.36,200.44,6.91,.25,.08),0x9db8d3)
 mount(laptop)
}
