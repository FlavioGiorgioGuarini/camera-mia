import * as T from 'three'
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js'
import {solderMask} from './mx-board.ts'

// Original visual reconstruction. Only the envelope is dimensioned.
// The sections, hidden surfaces and distribution of parts are illustrative,
// not a service drawing, wiring diagram or manufacturer CAD.
type V=T.Vector3
type Pair=[number,number]
type Triple=[number,number,number]
type Surface=(v:number,u:number)=>V
const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z)
const pi=Math.PI, mix=T.MathUtils.lerp, ease=T.MathUtils.smoothstep
const levels={
 shell:[0,85,27],buttons:[0,76,-47],wheel:[0,39,-60],thumb:[-68,44,-18],
 haptic:[-76,2,7],frame:[0,-65,0],glides:[0,-87,0],sensor:[0,-51,0],
 mainboard:[0,-27,0],battery:[15,7,36],switches:[6,31,0],ribbon:[58,5,-12]
} as const
export type MxPart=keyof typeof levels
// Local targets, not the centres of hollow bounding boxes. These remain
// valid when the inspection view clones the hierarchy and rescales it.
const targets:Record<MxPart,Triple>={
 shell:[-4,50.7,14],buttons:[-6,30,-26],wheel:[9,31,-35.3],thumb:[-22.6,33,1.6],
 haptic:[-23.9,13,7.5],frame:[26,3,-26],glides:[9,0,-43],sensor:[9,2,5],
 mainboard:[8,9.89,-10],battery:[9,18.75,23],switches:[24,24,-26],ribbon:[-5,21,-4]
}
export type MxControl='left'|'right'|'middle'|'wheel'|'thumbWheel'|'mode'|'forward'|'back'|'gesture'|'haptic'|'power'|'easy'
const ebony=0x17181b, shadow=0x090b0d, coal=0x27282b, graphite=0x434448, nickel=0xb4b6bb,
 gold=0xc09048, enamel=0x164431, slate=0x34363b, porcelain=0xcbd0cc, copper=0xb6623a

// z, wing edge, left shoulder, right shoulder, crown. Monotone cubic
// interpolation avoids pinching the rim between unevenly spaced stations.
const stations=[
 [-64.075,-3,-3,3,11.35],[-62,-10,-10,14,12.8],[-56,-15,-15,27,15],
 [-51,-17,-17,35,18],[-45,-18,-18,38.5,21],[-34,-18.5,-18.5,40.5,26.8],
 [-20,-19,-19,41,34],[-16,-19.8,-19.4,41.2,36.3],[-9,-32,-20,41.5,41],
 [-4,-35,-20.4,41.7,44],[0,-36.8,-20.7,42,46.6],[14,-42,-22.3,43.6,50.8],
 [21,-43.8,-23.6,44.175,50.5],[25,-44.175,-24.4,44,49.75],[32,-42,-25.5,43.3,47.2],
 [39,-36,-25.7,42.2,43.5],[45,-30,-24.7,39.4,39],[51,-24,-21.5,35.8,33],
 [56,-17.5,-17,30.5,27.7],[59,-12,-12,26.5,23.2],[62,-4.5,-4.5,20,17.4],
 [63,0,0,17,14.4],[64.075,10,10,11,7]
]
function slope(i:number,j:number){
 const a=stations[i-1],b=stations[i],c=stations[i+1]
 if(!a||!c)return 0
 const p=(b[j]-a[j])/(b[0]-a[0]),q=(c[j]-b[j])/(c[0]-b[0])
 return p*q<=0?0:2*p*q/(p+q)
}
const slopes=stations.map((row,i)=>row.map((_,j)=>slope(i,j)))
function section(z:number){
 let i=0
 while(i<stations.length-2&&stations[i+1][0]<z)i++
 const a=stations[i],b=stations[i+1],d=b[0]-a[0],t=T.MathUtils.clamp((z-a[0])/d,0,1)
 function at(j:number){
  return mix(a[j],b[j],t*t*(3-2*t))+d*t*(1-t)*((1-t)*slopes[i][j]-t*slopes[i+1][j])
 }
 // Tuck the shoulder in above the horizontal wheel. Its leading edge
 // blends back into the left click plate, the trailing edge into the palm.
 const saddle=ease(z,-15,-9)*(1-ease(z,10.8,23))
 return {wing:at(1),left:at(2)+7.1*saddle,right:at(3),height:at(4),saddle}
}
function crown(z:number,u:number){
 const {left,right,height,saddle}=section(z)
 const heel=ease(z,20,61),nose=1-ease(z,-50,-13)
 const roll=(.17-.068*saddle+.09*heel)*Math.exp(-31*u)+.097*Math.exp(-37*(1-u))
 const fall=.19*(u-.27)**2+(.295-.08*nose)*u**3+.046*heel*Math.sin(u*pi)**2
 // The crown tips toward the little finger. Blend a second softer shoulder
 // into the rear instead of turning down at a uniform radius.
 const taper=ease(u,.42,.86)*(1-ease(u,.86,1))*ease(z,-17,9)*(1-ease(z,31,61))
 let y=4+(height-4)*(1-roll-fall)-1.08*taper
 if(z< -53)y=mix(y,Math.max(y,10.05),1-ease(z,-60,-53))
 return v(mix(left,right,u),y,z)
}
function top(x:number,z:number){
 const {left,right}=section(z)
 return crown(z,(x-left)/(right-left))
}
function side(z:number,k:number,left:boolean){
 const p=crown(z,left?0:1),s=section(z),f=Math.min((s.right-s.left)/22,1)
 // Thumb saddle flares from a concave shoulder onto the rest.
 const turnover=Math.sin(pi*k),heel=ease(z,11,45)
 if(left){
  const dish=(s.wing-s.left)*k**(3.13-.5*s.saddle)
  const hollow=1.25*ease(z,13,23)*(1-ease(z,29,44))*(1-ease(k,.28,.84))
  p.x+=dish+f*turnover*(2.8-1.6*s.saddle-.56*Math.cos(pi*k)+hollow)
 }else{
  p.x-=f*turnover*(.82+heel-.56*Math.sin(2*pi*k))
 }
 const nose=1-ease(z,left?-12:-20,left?-10:-18)
 p.y=mix(p.y-1.82*nose,3.817,k)
 return p
}
function grid(at:Surface,rows:number,cols:number,grain=false){
 const points:V[]=[],uv:number[]=[],triangles:number[]=[]
 for(let i=0;i<=rows;i++)for(let j=0;j<=cols;j++){
  const p=at(i/rows,j/cols),a=points.length,b=a+cols+1
  points.push(p)
  if(grain)uv.push((p.x+.37*p.y)/9,(p.z-.24*p.y)/9)
  else uv.push(j/cols,i/rows)
  if(i<rows&&j<cols)triangles.push(a,b,a+1,b,b+1,a+1)
 }
 const geo=new T.BufferGeometry().setFromPoints(points)
 geo.setIndex(triangles);geo.setAttribute('uv',new T.Float32BufferAttribute(uv,2));geo.computeVertexNormals()
 return geo
}
function stipple(){
 const n=128,data=new Uint8Array(n*n*4)
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){
  // Crossed grooves in the mould. Height and roughness share one tile,
  // with small irregularities that average away when seen on the desk.
  const k=(y*n+x)*4,a=2*pi*6/n
  const channel=Math.max((.5+.5*Math.cos(a*(x-y)))**4,(.5+.5*Math.cos(a*(x+y)))**4)
  const hash=Math.imul(x+8191*y,2654435761)
  const grain=(((hash^(hash>>>13))>>>8)/16777216-.5)
  data[k]=184-131*channel+grain*47;data[k+1]=181+53*channel+grain*28
  data[k+2]=0;data[k+3]=255
 }
 const map=new T.DataTexture(data,n,n)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.anisotropy=4;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.needsUpdate=true
 return map
}

// Merge static details by moving parent and finish. Keep the two wheels,
// levers and indicator lamps on independent pivots for the inspection view.
export function mxMaster(lite:boolean){
 const root=new T.Group(),mm=new T.Group()
 root.name='MX Master 4';root.add(mm)
 const parts=(Object.keys(levels) as MxPart[]).map(id=>{
  const node=new T.Group(),internal=['mainboard','battery','switches','ribbon'].includes(id)
  node.name=id;node.userData={mxPart:id,indicative:true};mm.add(node)
  return {id,node,internal}
 })
 const part=(id:MxPart)=>parts.find(p=>p.id===id)!.node
 function pivot(id:MxPart,control:MxControl|undefined,x=0,y=0,z=0){
  const node=new T.Group()
  node.position.set(x,y,z);node.userData={mxPart:id,mxControl:control}
  part(id).add(node);return node
 }
 const finish=(roughness:number,metalness=0)=>new T.MeshStandardMaterial({roughness,metalness,vertexColors:true,side:T.DoubleSide})
 const satin=finish(.365,.24),steel=finish(.24,.69),plastic=finish(.66),grip=finish(.77),board=finish(.47,.27)
 const silicone=finish(.79),machined=finish(.275,.89),aluminium=finish(.31,.84)
 const micro=stipple()
 grip.roughnessMap=micro;grip.bumpMap=micro;grip.bumpScale=.27
 type Batch={p:number[],n:number[],uv:number[],c:number[],idx:number[]}
 const batches=new Map<T.Group,Map<T.Material,Batch>>()
 type Shade=(x:number,y:number,z:number)=>number
 function add(node:T.Group,geo:T.BufferGeometry,mat:T.Material,tint:number,shade?:Shade){
  if(!batches.has(node))batches.set(node,new Map())
  const group=batches.get(node)!
  if(!group.has(mat))group.set(mat,{p:[],n:[],uv:[],c:[],idx:[]})
  const b=group.get(mat)!,color=new T.Color(tint)
  const {position:p,normal:n,uv}=geo.attributes,off=b.p.length/3
  for(let i=0;i<p.count;i++){
   b.p.push(p.getX(i),p.getY(i),p.getZ(i));b.n.push(n.getX(i),n.getY(i),n.getZ(i))
   const f=shade?shade(p.getX(i),p.getY(i),p.getZ(i)):1
   b.uv.push(uv.getX(i),uv.getY(i));b.c.push(color.r*f,color.g*f,color.b*f)
  }
  const idx=geo.index
  for(let i=0;i<(idx?.count??p.count);i++)b.idx.push(off+(idx?idx.getX(i):i))
  geo.dispose()
 }
 function box(node:T.Group,mat:T.Material,color:number,pos:Triple,size:Triple,r=0,rot:Triple=[0,0,0]){
  const geo=r?new RoundedBoxGeometry(...size,1,r):new T.BoxGeometry(...size)
  add(node,geo.rotateX(rot[0]).rotateY(rot[1]).rotateZ(rot[2]).translate(...pos),mat,color)
 }
 function disc(node:T.Group,mat:T.Material,color:number,pos:Triple,r:number,h:number,axis:'x'|'y'|'z'='y'){
  const geo=new T.CylinderGeometry(r,r,h,r<1?(lite?6:9):lite?14:26)
  if(axis==='x')geo.rotateZ(pi/2)
  if(axis==='z')geo.rotateX(pi/2)
  add(node,geo.translate(...pos),mat,color)
 }
 function line(node:T.Group,mat:T.Material,color:number,pts:V[],r:number,steps=pts.length-1,closed=false){
  const curve=new T.CatmullRomCurve3(pts,closed)
  add(node,new T.TubeGeometry(curve,Math.max(2,steps),r,lite?4:6,closed),mat,color)
 }
 function flat(node:T.Group,mat:T.Material,color:number,outline:Pair[],y:number,h:number,holes:Triple[]=[]){
  const shape=new T.Shape(outline.map(([x,z])=>new T.Vector2(x,z)))
  for(const [x,z,r] of holes){
   const hole=new T.Path();hole.absarc(x,z,r,0,2*pi,false);shape.holes.push(hole)
  }
  const g=new T.ExtrudeGeometry(shape,{depth:h,steps:1,bevelEnabled:false,curveSegments:lite?6:12})
  g.rotateX(pi/2).translate(0,y+h,0)
  if(node.userData.mxPart==='mainboard')add(node,g,solderMask(g,holes,lite),0xffffff)
  else add(node,g,mat,color)
 }
 function light(parent:T.Group,pos:Triple,r:number){
  const lamp=new T.Mesh(new T.SphereGeometry(r,10,6),new T.MeshBasicMaterial({color:0xabfc6c,toneMapped:false}))
  lamp.position.set(...pos);lamp.userData={...parent.userData};parent.add(lamp)
  return lamp
 }

 const shell=part('shell'),frame=part('frame'),glides=part('glides'),wheel=part('wheel'),thumb=part('thumb')
 const L=64.075,s=lite?32:60,w=lite?18:32
 function panel(node:T.Group,at:Surface,material:T.Material,color:number,rows:number,cols:number,dy:number){
  const inner:Surface=(t,u)=>{const p=at(t,u);p.y-=dy;return p}
  add(node,grid(at,rows,cols,true),material,color)
  add(node,grid((t,u)=>inner(t,1-u),rows,cols),plastic,coal)
  for(const a of [0,1]){
   add(node,grid((t,u)=>at(t,a).lerp(inner(t,a),u),rows,1),material,slate)
   add(node,grid((u,t)=>at(a,t).lerp(inner(a,t),u),1,cols),material,slate)
  }
 }
 const seam=(u:number)=>-12.5-9.2*u+.98*Math.exp(-40*u)+.6*Math.exp(-24*(1-u))
 // Concentrate edge samples on the 2 mm rolled lip.
 const edgeBlend=(u:number)=>.5-.5*Math.cos(pi*u)
 const palm:Surface=(t,k)=>{
  const u=edgeBlend(k),z=mix(seam(u)+.35,L,1-(1-t)**1.43)
  const p=crown(z,u)
  p.y-=.49*Math.exp(-t*82)
  return p
 }
 panel(shell,palm,grip,0x35373a,s,w,1.3)
 const breakLine=Array.from({length:w+1},(_,i)=>{
  const u=edgeBlend(i/w),p=crown(seam(u),u)
  p.y-=2.85;return p
 })
 line(shell,plastic,shadow,breakLine,.36,w)
 // The cradle and haptic face share a single cut line on the saddle.
 // Curving the upper edge towards the heel gives the pad its asymmetric
 // footprint. The two end corners close gradually, leaving a broad lip.
 const edge=(t:number,u:number)=>{
  const z=mix(-11.25,43.25,t),a=crown(z,0).y
  const shoulder=18.6+3.46*ease(z,-11,11)-13.5*ease(z,14,43.25)
  const lower=5.1+1.48*(1-ease(z,-11,8))+2.05*ease(z,25,43)
  const round=.5*(1-Math.sqrt(Math.max(0,1-Math.max(0,1-Math.min(t,1-t)*7)**2)))
  const y=mix(shoulder,lower,mix(round,1-round,u))
  return {z,k:(a-y)/(a-3.8)}
 }
 const cradle=(z:number,k:number)=>{
  const p=side(z,k,true)
  const mask=ease(z,-18.5,-15.62)*(1-ease(z,13.7,17.1))
  const lip=18.6+3.46*ease(z,-11,11)-13.5*ease(z,14,43.25)
  const recess=ease(p.y,lip,lip+1.23)*ease(k,0,.052)
  p.x=mix(p.x,Math.max(p.x,-10.65),mask*recess)
  return p
 }
 const cut=(t:number,u:number,lift=0)=>{
  const {z,k}=edge(t,u)
  const p=side(z,k,true)
  const angle=k*1.29*(1-.83*ease(t,.811,.983))
  p.x-=lift*Math.cos(angle);p.y+=lift*Math.sin(angle)
  return p
 }
 // Baked contact falloff in the two undercuts. Do not bake the wheel
 // silhouette into the panel, which also has to work in isolation.
 const recessTone:Shade=(x,y,z)=>{
  const lip=1-ease(y,4,8)
  const pocket=ease(z,-18,-9)*(1-ease(z,12,24))*ease(x,-21,-11)
  return 1-.29*lip-.44*pocket
 }
 const saddleSteps=lite?36:78
 for(const [a,b] of [[-L,-11.25],[43.25,L]]){
  add(shell,grid((t,k)=>cradle(mix(a,b,edgeBlend(t)),k),s,lite?9:16,true),grip,coal,recessTone)
 }
 add(shell,grid((t,u)=>{
  const {z,k}=edge(edgeBlend(t),0)
  return cradle(z,k*u)
 },saddleSteps,lite?9:16,true),grip,coal,recessTone)
 add(shell,grid((t,u)=>{
  const {z,k}=edge(edgeBlend(t),1)
  return side(z,mix(k,1,u),true)
 },saddleSteps,4,true),grip,coal,recessTone)
 const rimPath=(u:number)=>Array.from({length:saddleSteps+1},(_,i)=>cut(edgeBlend(i/saddleSteps),u))
 const border=rimPath(0).concat(rimPath(1).reverse().slice(1,-1))
 line(shell,plastic,shadow,border,.11,border.length,true)
 for(const u of [0,1]){
  add(shell,grid((t,k)=>cut(edgeBlend(t),u,-k*.94),saddleSteps,1),plastic,ebony)
  add(shell,grid((t,k)=>cut(edgeBlend(t),u?1-.19*k:.19*k,-.94),saddleSteps,3),plastic,ebony)
 }
 for(const t of [0,1])add(shell,grid((k,u)=>cut(t?1-.058*k:.058*k,u,-.94),6,9),plastic,ebony)
 const flank:Surface=(t,k)=>side(mix(-61.65,L,edgeBlend(t)),k,false)
 add(shell,grid(flank,s*2,lite?10:17,true),grip,0x303236,recessTone)
 for(const left of [true,false]){
  const band=Array.from({length:s+1},(_,i)=>side(mix(left?-L:-61.65,L,edgeBlend(i/s)),.954,left))
  line(shell,plastic,ebony,band,.054)
 }
 // Right grip break and shallow diagonal traction ribs.
 const gripLine=Array.from({length:35},(_,i)=>side(mix(-18,50,i/34),.66-.51*Math.sin(i/34*pi),false))
 line(shell,plastic,shadow,gripLine,.24)
 for(let i=0;i<(lite?7:13);i++){
  const k=.74+i*(lite?.032:.016)
  const ridge=Array.from({length:19},(_,j)=>side(mix(-17,46,j/18),k-.51*Math.sin(j/18*pi),false))
  line(shell,plastic,slate,ridge,.105)
 }
 add(shell,grid((k,u)=>{const p=crown(L,u);p.y=mix(p.y,3.817,k);return p},1,6),plastic,ebony)
 box(frame,plastic,ebony,[5.21,5.84,-62.14],[16.33,3.98,2.52],.72)

 // Split click plates wrap around a real central opening.
 const clicks=[pivot('buttons','left'),pivot('buttons','right')]
 for(const [i,node] of clicks.entries()){
  const profile:Surface=(t,u)=>{
   u=edgeBlend(u)
   const lane=i?u:1-u,q=.463
   const z=mix(-L,seam(i?mix(q,1,u):u*q)-.45,.5-.5*Math.cos(t*pi))
   const {left,right}=section(z)
   const inset=.36+6.32*ease(z,-50.6,-47.37)*(1-ease(z,-24.1,-21.15))
   const center=T.MathUtils.clamp(9,left+.15*(right-left),right-.15*(right-left))
   const x=mix(center+(i?1:-1)*Math.min(inset,(right-left)*.133),i?right:left,lane)
   const p=top(x,z)
   p.y-=.38*Math.exp(-lane*34)+.41*Math.exp(-(1-t)*28)
   // Broad finger channels blend into the polished click lips.
   p.y-=(i?.52:.7)*Math.sin(lane*pi)**2*Math.sin(t*pi)**2
   return p
  }
  panel(node,profile,satin,i?0x414347:graphite,s,Math.ceil(w/2),1.35)
 }
 // A dark underlay only below the joins. The wheel remains free.
 add(shell,grid((t,u)=>{const p=crown(seam(u)+mix(-2,2,t),u);p.y-=2.61;return p},2,w),plastic,shadow)
 for(const [a,b] of [[-60,-48],[-21,-19.5]])add(part('buttons'),grid((t,u)=>{
  const p=top(7.5+u*3,mix(a,b,t));p.y-=1.68;return p
 },5,2),plastic,shadow)

 // Follow the finger channel, leaving just the etched strokes at the surface.
 const logo=(coords:Pair[],loop=false)=>line(clicks[0],satin,0xadafb1,coords.map(([x,z])=>{
  const p=top(-13+x,-23.1+z)
  const lane=(8.64-p.x)/(8.64-section(p.z).left)
  const t=Math.acos(1-2*(p.z+L)/(L+seam((1-lane)*.463)-.45))/pi
  p.y-=.14+.7*Math.sin(lane*pi)**2*Math.sin(t*pi)**2
  return p
 }),.265,coords.length*2,loop)
 const oval=(x:number)=>logo(Array.from({length:12},(_,i)=>[x+Math.cos(i*pi/6)*1.13,1.63+Math.sin(i*pi/6)*1.1]),true)
 logo([[0,-.8],[0,2.7]]);oval(2.42);oval(5.88)
 logo([[6.98,.47],[6.98,2.9],[6.5,3.86],[5.3,3.96],[4.8,3.6]])
 logo([[8.2,.46],[8.2,2.67]]);logo([[8.2,-.55],[8.2,-.36]])

 const mode=pivot('shell','mode',...top(9,-9.6).toArray())
 mode.rotation.x=-.57;mode.rotation.z=-.08
 box(mode,plastic,shadow,[0,.02,0],[6.5,1.5,10.6],.73)
 box(mode,satin,coal,[0,.99,0],[5.15,1.35,9.25],.67)
 for(let i=-1;i<=1;i++)box(mode,satin,nickel,[0,1.68,i],[i===0?2:1.55,.09,.26])
 const led=light(shell,top(9,-.85).toArray(),.79)
 const usb=part('frame')
 // Recessed USB-C receptacle and tongue, interrupting the front skirt.
 box(usb,plastic,ebony,[6,5.92,-62.18],[12.35,4.15,2.63],.94)
 box(usb,steel,0x868993,[6,5.92,-63.32],[9.78,3.86,.68],.34)
 box(usb,plastic,shadow,[6,5.92,-63.53],[9.34,3.39,.53],.265)
 box(usb,board,0x64666a,[6,5.92,-63.822],[6.35,.61,.32],.15)
 for(let j=0;j<12;j++)box(usb,steel,gold,[3.52+j*.45,6.145,-63.986],[.18,.107,.04])


 // Turned barrels. A corrugated radius gives real grooves and moving
 // highlights without a separate mesh or material per tooth.
 function hoop(node:T.Group,mat:T.Material,color:number,pos:Triple,r:number,wire:number,axis:'x'|'y'|'z'='y'){
  const geo=new T.TorusGeometry(r,wire,lite?4:5,r<3?(lite?12:19):lite?16:28)
  if(axis==='x')geo.rotateY(pi/2)
  if(axis==='y')geo.rotateX(pi/2)
  add(node,geo.translate(...pos),mat,color)
 }
 function barrel(parent:T.Group,r:number,d:number,axis:'x'|'z'){
  const metal=axis==='x'?machined:aluminium
  const teeth=axis==='x'?(lite?42:78):(lite?31:53)
  const p=(a:number,b:number,q:number)=>axis==='x'?v(b,q*Math.cos(a),q*Math.sin(a)):v(q*Math.cos(a),q*Math.sin(a),b)
  disc(parent,plastic,ebony,[0,0,0],r-.64,d,axis)
  disc(parent,metal,axis==='x'?0x202327:0x5c6266,[0,0,0],r-.36,1.08,axis)
  // Keep the bottoms of the machined cuts dark under broad reflections.
  const groove:Shade=(x,y,z)=>.77+.23*Math.cos(teeth*(axis==='x'?Math.atan2(z,y):Math.atan2(y,x)))
  for(const sign of [-1,1]){
   add(parent,grid((t,u)=>{
    const a=pi*2*t,b=sign*mix(.56,d/2,u)
    const edge=Math.exp(-u*21)+Math.exp((u-1)*21)
    const flute=.5-.5*Math.cos(a*teeth)
    const q=r-.24*flute*(1-edge)-.37*edge
    return p(a,b,q)
   },teeth*3,lite?3:5),metal,axis==='x'?0xbac0c5:0xc2c6c9,groove)
   hoop(parent,metal,porcelain,p(0,sign*.59,0).toArray(),r-.34,.124,axis)
   const center=p(0,sign*(d/2-.16),0)
   disc(parent,metal,nickel,center.toArray(),r-.41,.42,axis)
   disc(parent,plastic,coal,p(0,sign*d/2,0).toArray(),r*.72,.26,axis)
   disc(parent,metal,0x85898d,p(0,sign*d/2,0).toArray(),r*.39,.42,axis)
   hoop(parent,metal,0x93979d,p(0,sign*(d/2+.116),0).toArray(),r*.51,.17,axis)
  }
 }
 const roller=pivot('wheel','wheel',9,22.9,-35.3)
 barrel(roller,10.7,8.35,'x')
 for(const sign of [-1,1]){
  box(wheel,plastic,shadow,[9+sign*5.18,17.26,-35.3],[1.24,11.28,15.2],.56,[-.12,0,0])
  disc(wheel,steel,slate,[9+sign*5.06,22.9,-35.3],1.19,2.32,'x')
  disc(wheel,steel,copper,[9+sign*6.09,18.55,-35.3],2.96,.81,'x')
  for(let j=0;j<(lite?2:4);j++){
   hoop(wheel,steel,j%2?0xa64c25:0xd27d43,[9+sign*6.35,18.55,-35.3],1.22+j*(lite?1.16:.45),.176,'x')
  }
  disc(wheel,steel,slate,[9+sign*6.26,18.55,-35.3],.93,.44,'x')
 }
 box(wheel,plastic,ebony,[9,10.97,-35.3],[14.5,2.26,22],.66)
 box(wheel,board,enamel,[9,9.38,-35.3],[15.4,.91,23],.21)
 for(const sign of [-1,1]){
  const wire=Array.from({length:25},(_,j)=>v(11.96+j*.224+sign*.38*Math.cos(j*.81),11.48+sign*.38*Math.sin(j*.81),-27+j*.66))
  line(wheel,plastic,sign<0?0xb52a2e:porcelain,wire,.29)
 }
 box(wheel,plastic,porcelain,[18.55,10.16,-10],[3.5,2.55,3.7],.33)

 const thumbRoll=pivot('thumb','thumbWheel',-17.4,33,1.6)
 barrel(thumbRoll,5.25,18.3,'z')
 box(thumb,plastic,shadow,[-11.74,31.35,1.99],[1.12,8.7,21.38],.51)
 for(const z of [-8.39,11.59]){
  box(thumb,plastic,ebony,[-14.95,32.04,z],[6.62,6.45,1.1],.54)
  disc(thumb,satin,slate,[-17.4,33,z],4.02,1.08,'z')
 }
 for(const d of [-1,1]){
  const z=1.6+d*10.67
  disc(thumb,plastic,ebony,[-17.4,33,z],2.77,.5,'z')
  disc(thumb,steel,nickel,[-17.4,33,z+.26*d],1.44,.36,'z')
 }
 disc(thumb,steel,slate,[-17.4,33,1.6],1.29,22,'z')
 const aux=(['forward','back','gesture'] as const).map((id,j)=>{
  const node=pivot('thumb',id,-19.35-j*.34,23.44+j*1.72,-10.65+j*9.85)
  node.rotation.x=-.17
  box(node,plastic,shadow,[.43,0,0],[5.3,5.38,9.77],1.42)
  // Tapered rockers follow the thumb arc. Recess the near edge into the
  // black carrier so all three make contact throughout their travel.
  const button:Surface=(t,u)=>{
   const a=t*pi*2
   const oval=(n:number)=>Math.sign(n)*Math.abs(n)**.61
   const span=1-u**3,trim=ease(u,0,.4)
   const z=(4.39-.08*j)*oval(Math.sin(a))*span
   const y=(2.18-.08*(j%2))*oval(Math.cos(a))*span
   return v(-1.78-.84*trim-.69*u+.021*z*z+.043*y,y+.028*z*(1-j),z)
  }
  add(node,grid(button,lite?12:20,6),satin,0x303237,(_,y)=>.89+.10*y)
  box(node,plastic,coal,[3.57,0,0],[1.95,2.18,4.32],.73)
  return node
 })
 // The tactile plate has a rolled perimeter and actual relief. Elliptical
 // waves decay away from the little dotted target on its forward half.
 const pad=pivot('haptic','haptic')
 const origin=cut(.302,.34,.65)
 const face:Surface=(t,u)=>{
  const a=mix(.018,.982,edgeBlend(t));u=mix(.085,.915,u)
  const p=cut(a,u)
  const r=p.distanceTo(origin)
  const inset=Math.min(1,Math.min(a,1-a)*36,Math.min(u,1-u)*18)
  const wave=Math.cos(r*2.04)*Math.exp(-r*.076)*ease(r,1,3)
  return cut(a,u,.66+inset*(.13+.228*wave))
 }
 const ripple:Shade=(x,y,z)=>{
  const r=Math.hypot(x-origin.x,y-origin.y,z-origin.z)
  return .88+.19*Math.cos(r*2.04)*Math.exp(-r*.066)*ease(r,1,3)
 }
 add(pad,grid(face,saddleSteps,lite?14:32),silicone,0x202124,ripple)
 add(pad,grid((t,u)=>cut(mix(.018,.982,edgeBlend(t)),mix(.915,.085,u),.31),saddleSteps,6),plastic,ebony)
 for(const u of [0,1])add(pad,grid((t,k)=>cut(mix(.018,.982,edgeBlend(t)),mix(.085,.915,u),.66-k*.35),saddleSteps,1),plastic,coal)
 for(const t of [.018,.982])add(pad,grid((k,u)=>cut(t,mix(.085,.915,u),.66-k*.35),1,lite?14:32),plastic,coal)
 for(let i=0;i<9;i++){
  const a=2*pi*i/9
  const p=cut(.302+.033*Math.cos(a),.34+.064*Math.sin(a),.96)
  add(pad,new T.SphereGeometry(.301,8,5).translate(...p.toArray()),plastic,0xd4d5cf)
 }
 const seat=cut(.302,.34,.83)

 // Bottom carriage, sensor aperture, guides and PTFE pads. These are
 // separate solids. The feet alone touch the shelf.
 const rim:Pair[]=[]
 for(let i=0;i<=s*2;i++){
  const z=-L*Math.cos(pi*i/(s*2)),a=section(z)
  rim.push([a.right,z]);rim.unshift([a.wing,z])
 }
 flat(frame,plastic,0x26282a,rim,1,2.8,[[9,5,5.815]])
 flat(glides,plastic,ebony,[[-14,-39],[-11,-51],[-7,-55],[4,-55],[26,-49],[31,-45],[32,-39],[30,-37],[-12,-37]],0,.997)
 flat(glides,plastic,ebony,[[-37,18],[-34,11],[-28,3],[-24,2],[-24,20],[-28,29],[-34,28],[-37,24]],0,.997)
 flat(glides,plastic,ebony,[[-22,36],[-11,40],[1,43],[11,44],[21,42],[34,35],[35,39],[32,45],[26,51],[15,56],
 [9,56],[8,54],[6,53],[4,53],[2,54],[1,56],[-8,53],[-16,48],[-23,41]],0,.997)
 const screws:Pair[]=[[-11.75,-31],[32,-30],[35,20],[5,55.8],[-16,21]]
 for(const [x,z] of screws){
  disc(frame,plastic,shadow,[x,1.09,z],2.08,.44)
  disc(frame,steel,0x64666a,[x,.87,z],1.53,.39)
  for(const a of [.51,.51+pi/2])box(frame,plastic,shadow,[x,.65,z],[.39,.11,2.2],0,[0,a,0])
  disc(frame,plastic,ebony,[x,5.78,z],2.6,4)
  disc(frame,plastic,shadow,[x,7.79,z],1.22,.13)
 }
 for(const x of [-10.3,28.5])box(frame,plastic,coal,[x,5,-.4],[1.2,3.8,80])
 for(const z of [-35,19,37])box(frame,plastic,coal,[9,5.06,z],[40.6,3.31,.86])
 // Witness lips, keyways and nested screw bosses on the carrier.
 for(const side of [-1,1]){
  const x=9+20*side
  for(const z of [-32,15,34]){
   box(frame,plastic,ebony,[x,5.52,z],[3.6,3.6,.89])
   box(frame,plastic,slate,[x,6.43,z],[.67,1.55,3.64])
  }
 }
 for(const [x,z] of screws){
  hoop(frame,plastic,slate,[x,4.23,z],2.68,.37)
  hoop(frame,plastic,coal,[x,7.63,z],1.84,.18)
 }
 for(const x of [2.54,15.46])box(frame,plastic,ebony,[x,4.36,5],[.55,.9,6.5])
 const sensor=part('sensor')
 disc(sensor,plastic,shadow,[9,2.55,5],5.48,4.24)
 disc(sensor,steel,slate,[9,.67,5],4.6,.59)
 hoop(sensor,steel,0x999ba1,[9,.48,5],3.85,.13)
 disc(sensor,plastic,shadow,[9,.63,5],3.24,.26)
 const glass=finish(.105,.57)
 hoop(sensor,plastic,ebony,[9,.45,5],2.75,.164)
 add(sensor,new T.SphereGeometry(2.4,16,10).scale(1,.12,1).translate(9,.52,5),glass,0x45667d)
 box(sensor,glass,0x93afbb,[9,4.95,5],[9.2,2.1,10.6],1.06)
 box(sensor,board,shadow,[9,6.52,5],[11,1.5,12],.25)
 for(let i=0;i<6;i++)for(const d of [-1,1])box(sensor,steel,nickel,[9+d*5.7,6.65,.3+i*1.82],[1.7,.74,.7])
 const power=pivot('frame','power',26,.92,6),easy=pivot('frame','easy',9,.87,26)
 box(frame,plastic,shadow,[26,.97,5],[4.24,.32,9],.16)
 box(power,plastic,coal,[0,-.25,0],[3.62,.76,5.44],.36)
 for(let i=-1;i<=1;i++)box(power,satin,slate,[0,-.61,i],[2.65,.21,.24])
 const powerLED=light(frame,[26,.79,2.28],.53)
 disc(frame,plastic,shadow,[9,.96,26],4,.31)
 disc(easy,satin,slate,[0,-.18,0],3.44,.62)
 const channel=[-1,0,1].map(i=>light(easy,[i*6,0,-6],.54))

 // Small markings in geometry avoid canvas, fonts, serials and document images.
 function mark(node:T.Group,word:string,x:number,y:number,z:number,step:number,down=false){
  const glyphs:Record<string,string>={
   M:'57755',X:'55255',A:'25755',S:'74217',T:'72222',E:'74647',R:'65655',H:'55755',W:'55575',V:'55552',
   '0':'75557','1':'26227','2':'71747','3':'71717','4':'55711','5':'74717','6':'74757','7':'71111','8':'75757','9':'75717','.':'00002'
  }
  for(let i=0;i<word.length;i++){
   const rows=glyphs[word[i]]
   if(!rows)continue
   for(let j=0;j<5;j++)for(let k=0;k<3;k++)if((+rows[j]&(4>>k))!==0){
    const u=x+(4*i+k-2*word.length+1)*step,w=z+(down?-1:1)*(j-2)*step
    add(node,new T.PlaneGeometry(step*1.04,step*1.04).rotateX(-pi/2).translate(u,y,w),plastic,0xa9abae)
   }
  }
 }
 mark(frame,'MX MASTER 4',9,.952,-20,.68,true)
 for(let i=0;i<3;i++)mark(frame,String(i+1),3+i*6,.95,16,.47,true)

 // The board silhouette and component families follow visual references.
 // The mask and small features are illustrative, not an electrical diagram.
 const pcb=part('mainboard'),pack=part('battery'),switches=part('switches'),ribbon=part('ribbon')
 const vias:Triple[]=[[-4,-39,1.5],[21,-27,1.3],[22.5,34,1.33],[-3,35,1.35],[-5,6,.86]]
 flat(pcb,board,enamel,[[-8.5,-43],[-5,-46],[19,-46],[19,-41],[26.5,-41],[26.5,-4],[23.5,-4],[23.5,5],
  [26.5,5],[26.5,36],[23,40],[-4,40],[-8.5,36],[-8.5,14],[-6,14],[-6,10],[-8.5,10]],7.38,1.32,vias)
 for(const [x,z,r] of vias)for(const y of [7.36,8.72]){
  add(pcb,new T.RingGeometry(r,r+.54,16).rotateX(pi/2).translate(x,y,z),steel,gold)
 }
 for(let i=0;i<15;i++){
  const x=-5+(i%3)*1.69,z=-30+Math.floor(i/3)*2.57
  for(const y of [7.31,8.77])box(pcb,steel,gold,[x,y,z],[.7,.14,1.4])
 }
 box(pcb,board,shadow,[8,9.3,-10],[7.2,1.19,7.2],.16)
 disc(pcb,steel,nickel,[5.6,9.92,-12.4],.34,.1)
 for(let i=0;i<(lite?20:52);i++){
  // The final bank sits under the pack, clear of the larger lands at z=1.6.
  // The fifth component sits outside the plated bore at (21, -27).
  const x=i===4?25.1:i<15?22.2+i%2*1.6:i>=47?17.7+(i-47)*1.29:-4.6+(i%4)*1.25
  const z=i<15?-34+Math.floor(i/2)*3.1:i>=47?23:-15+Math.floor((i-15)/4)*2
  box(pcb,steel,nickel,[x,8.915,z],[.78,.48,1.29])
  box(pcb,board,i%4?0x997850:slate,[x,9.04,z],[.84,.5,.95])
 }
 for(const [x,z] of [[15,-6],[2,33],[21,11]]){
  box(pcb,plastic,porcelain,[x,10,z],[5,2.57,3.1],.28)
  box(pcb,plastic,coal,[x,11.31,z],[4.27,.1,1.92])
  for(let i=-1;i<=1;i++)box(pcb,steel,gold,[x+i,11.37,z],[.41,.2,1.17])
 }
 for(const x of [1,17]){
  box(pcb,plastic,shadow,[x,9.5,-19],[3,1.6,4])
  box(pcb,plastic,0x39719d,[x,10.64,-19],[2,.98,2.42])
 }
 box(pcb,board,enamel,[6,8.2,-52],[16,1.1,6],.25)
 box(pcb,board,enamel,[7,8.02,-47.47],[12,.99,3.3])
 for(const [x,z,a,b] of [[6,-54,14,.64],[-.7,-52.24,.61,4],[12.68,-52.24,.61,4],[4,-50.5,10,.64]]){
  box(pcb,steel,gold,[x,8.79,z],[a,.11,b])
 }
 box(pcb,steel,0x797b7c,[6,7.91,-57.7],[10,3.76,4.32],.59)
 // Small solder lands, registration holes and mask around the radio.
 function solder(x:number,z:number,w:number,d:number){
  const pad=new T.BoxGeometry(w,.28,d)
  const p=pad.attributes.position
  for(let i=0;i<p.count;i++)if(p.getY(i)>0)
   p.setXYZ(i,.61*p.getX(i),p.getY(i),.61*p.getZ(i))
  pad.computeVertexNormals()
  pad.translate(x,8.805,z)
  add(pcb,pad,steel,0xc0c6c4,(_,y)=>.7+.3*ease(y,8.7,8.94))
 }
 for(let j=0;j<10;j++)for(const d of [-1,1]){
  const offset=(j-4.5)*.622
  solder(8+3.77*d,-10+offset,.69,.377)
  solder(8+offset,-10+3.77*d,.377,.69)
 }
 for(const x of [1.71,18.62,20.15]){
  for(let j=0;j<7;j++){
   const z=-14+j*.81
   disc(pcb,steel,gold,[x,8.72,z],.21,.09)
   disc(pcb,plastic,shadow,[x,8.78,z],.109,.091)
  }
 }
 for(const x of [-3.6,18.2]){
  for(let j=0;j<3;j++){
   const z=1.6+j*1.52
   box(pcb,steel,nickel,[x,8.94,z],[2,.53,.84])
   box(pcb,board,j===2?coal:0xab9570,[x,9.1,z],[1.33,.5,.92])
  }
 }
 // Crimped pouch edge, retaining tabs and a matte printed label.
 box(pack,plastic,coal,[9,15.07,23.5],[31,7.01,27.7],1.32)
 box(pack,plastic,ebony,[9,18.48,23.5],[29.4,.46,25.9],.19)
 for(const x of [-6.25,24.25]){
  box(pack,plastic,0x46474a,[x,15.08,23.5],[.82,5.4,25.36],.37)
 }
 for(const z of [11.84,34.77])box(pack,plastic,slate,[9,18.713,z],[25.4,.036,.13])
 for(let i=0;i<3;i++){
  const x=6+i*.82
  line(pack,plastic,[coal,0xb23b28,0xe8e4de][i],[v(x,14.25,10.36),v(x,13.4,7.2),v(x+.8,12.6,6),v(x+3.8,11.9,6.64)],.31,9)
 }
 box(pack,plastic,porcelain,[10.7,11.61,6.77],[4.5,2.52,2.04],.29)
 box(pack,plastic,coal,[10.7,11.92,5.71],[2.87,.46,.15])
 for(const x of [-7.3,25.3]){
  disc(pack,plastic,coal,[x,12.44,17],2.42,2.04)
  disc(pack,plastic,shadow,[x,13.45,17],1.35,.27)
  hoop(pack,steel,slate,[x,13.52,17],1.55,.14)
 }
 mark(pack,'3.85V',9,18.74,18.4,.61)
 mark(pack,'650 MAH',9,18.74,23,.51)
 mark(pack,'2.5 WH',9,18.74,27.7,.51)
 for(const d of [-1,1]){
  const x=9+d*15
  const level=d===1?18.5:21.3
  for(const side of [-1,1]){
   const z=-22.25+side*5,base=11.47,h=level+.21*(z+25)-base-.62
   box(switches,plastic,ebony,[x,base+.5*h,z],[5.1,h,1.08],.48)
  }
  box(switches,board,enamel,[x,level,-25],[8.66,1.12,21],.29,[-.22,0,0])
  box(switches,plastic,coal,[x,level+1.86,-26],[5.8,3.1,10.2],.54,[-.22,0,0])
  box(switches,plastic,0x3c945b,[x,level+3.62,-28],[3.79,2.15,3.1],.37)
  for(const dx of [-3.48,3.48]){
   for(let j=0;j<4;j++)box(switches,steel,gold,[x+dx,level-.74+j*.62,-31+j*2.7],[.63,.18,1.1])
  }
  disc(switches,steel,nickel,[x,level+2.55,-17],1.23,.65)
  box(switches,plastic,ebony,[x,level+2.9,-17],[.36,.1,1.53])
 }
 box(switches,plastic,ebony,[9,20.2,-14],[35.2,3,3.2],.67)
 for(let i=-1;i<=1;i++)line(switches,plastic,coal,[v(-5,22+i,-16),v(-1,18+i,-8),v(19,15+i,-8),v(24,22+i,-16)],.38,12)
 box(thumb,board,gold,[-14.45,25,-.67],[.63,5.38,29.4],.31,[-.17,0,0])
 for(let i=-1;i<=1;i++)disc(thumb,steel,nickel,[-14.9,25+i*1.69,-.67+i*9.85],2.14,.42,'x')
 const haptic=pivot('haptic',undefined)
 haptic.name='counterweight'
 disc(haptic,plastic,shadow,[-21,9,13],6.33,1.3)
 hoop(haptic,steel,nickel,[-21,11.27,13],6.04,.23)
 disc(haptic,steel,slate,[-21,11.43,13],1.13,.37)
 disc(haptic,steel,slate,[-21,9,13],6.1,4.7)
 const winding=Array.from({length:lite?60:135},(_,i)=>{
  const t=i/(lite?59:134),a=2*pi*6*t,r=1.38+4.38*t
  return v(-21+Math.cos(a)*r,11.48,13+Math.sin(a)*r)
 })
 line(haptic,steel,copper,winding,.29)
 const flex=new T.CatmullRomCurve3([v(-4.4,10.13,-6.8),v(-8.66,15.1,-3.3),v(-6,21,-3.4),v(4,23,-5.7),v(9,24,-8.8)])
 add(ribbon,grid((t,u)=>flex.getPoint(t).add(v(0,0,(u-.5)*8)),28,1),plastic,porcelain)
 for(let i=1;i<=7;i++)line(ribbon,plastic,0xb7b9b9,flex.getPoints(20).map(p=>p.add(v(0,.05,i-4))),.068)
 box(ribbon,board,0x2879b5,[9.55,24,-8.8],[3,.25,8],.08)
 for(let i=-3;i<=3;i++)box(ribbon,steel,gold,[10.64,24.13,-8.8+i],[1.2,.075,.52])

 for(const [parent,groups] of batches)for(const [mat,b] of groups){
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.Float32BufferAttribute(b.p,3))
  g.setAttribute('normal',new T.Float32BufferAttribute(b.n,3))
  g.setAttribute('color',new T.Float32BufferAttribute(b.c,3))
  g.setAttribute('uv',new T.Float32BufferAttribute(b.uv,2))
  g.setIndex(b.idx)
  const mesh=new T.Mesh(g,mat)
  mesh.userData={...parent.userData,indicative:true};mesh.name=parent.userData.mxControl||parent.userData.mxPart
  parent.add(mesh)
 }
 batches.clear()
 const bounds=new T.Box3().setFromObject(mm,true),size=bounds.getSize(new T.Vector3())
 mm.scale.set(.08835/size.x,.0508/size.y,.12815/size.z)
 const center=bounds.getCenter(new T.Vector3())
 mm.position.set(-center.x,-bounds.min.y,-center.z).multiply(mm.scale)
 // Absolute tracks. The same fraction is the same assembly in either
 // direction, including when a user scrubs, aborts or reverses midway.
 function explode(fraction:number,target=parts){
  const f=T.MathUtils.clamp(Number.isFinite(fraction)?fraction:0,0,1)
  const baseTravel=levels.frame[1]*ease(f,.073,.546)
  const lift=38*ease(f,.15,.476)
  for(const {node,id,internal} of target){
   const [x,y,z]=levels[id]
   switch(id){
    case 'glides':
     node.position.set(0,baseTravel+(y-levels.frame[1])*ease(f,0,.187),0)
     break
    case 'frame':node.position.set(0,baseTravel,0);break
    case 'sensor':node.position.set(0,y*ease(f,.27,.731),0);break
    case 'mainboard':node.position.set(0,y*ease(f,.351,.813),0);break
    case 'shell':
     node.position.set(0,lift+(y-38)*ease(f,.38,.786),z*ease(f,.476,.827))
     break
    case 'buttons':
     node.position.set(0,y*ease(f,.119,.56),z*ease(f,.398,.739))
     break
    case 'thumb':
     node.position.set(x*ease(f,.018,.435),y*ease(f,.243,.68),z*ease(f,.26,.574))
     break
    case 'haptic':{
     // The face pulls away from the saddle first. The actuator waits
     // inside until the lower chassis and the lip have both cleared.
     const face=ease(f,.031,.482),core=ease(f,.38,.82)
     node.position.set(x*face,y*face,z*ease(f,.254,.59))
     const drive=node.getObjectByName('counterweight')!
     drive.position.set(x*core,y*core,z*core).sub(node.position)
     break
    }
    case 'wheel':
     node.position.set(0,y*ease(f,.56,.954),z*ease(f,.42,.827))
     break
    case 'switches':node.position.set(x*ease(f,.694,.96),y*ease(f,.477,.82),0);break
    case 'battery':
     node.position.set(x*ease(f,.56,.975),y*ease(f,.56,.957),z*ease(f,.397,.846))
     break
    case 'ribbon':
     // Withdraw the tip from beneath the bridge before going sideways.
     node.position.set(x*ease(f,.615,1),y*ease(f,.335,.581),8*ease(f,.33,.495)+(z-8)*ease(f,.706,1))
     break
   }
   if(internal)node.visible=f>0
  }
 }
 const taps={left:0,right:0,middle:0,mode:0,forward:0,back:0,gesture:0,haptic:0,easy:0}
 let on=true,slot=0,ratchet=false,spin=0,roll=0,last=-1,flash=0
 function input(control:MxControl,amount=1){
  if(!Number.isFinite(amount))return
  const impulse=T.MathUtils.clamp(amount,-6,6)
  if(control==='power'){if(amount)on=!on}
  else if(control==='wheel')spin=T.MathUtils.clamp(spin+impulse*9,-45,45)
  else if(control==='thumbWheel')roll=T.MathUtils.clamp(roll+impulse*7,-35,35)
  else{
   if(control==='mode'&&amount)ratchet=!ratchet
   if(control==='easy'&&amount)slot=(slot+1)%3
   taps[control]=Math.min(1,Math.abs(amount))
  }
  flash=1
 }
 function tick(seconds:number){
  const dt=last<0?0:T.MathUtils.clamp(seconds-last,0,.1)
  last=seconds
  for(let j=0;j<2;j++){
   const angle=-.0062*(j?taps.right:taps.left)
   clicks[j].rotation.x=angle
   clicks[j].position.set(0,33*(1-Math.cos(angle))-16*Math.sin(angle),-16*(1-Math.cos(angle))-33*Math.sin(angle))
  }
  roller.position.y=22.9-.83*taps.middle
  // Integrate the decaying angular speed over each frame, including in
  // ratchet mode. A detent must travel equally far at 20 and 120 Hz.
  const drag=ratchet?16:4.7
  const nextSpin=spin*Math.exp(-dt*drag),nextRoll=roll*Math.exp(-9*dt)
  roller.rotation.x+=(spin-nextSpin)/drag
  thumbRoll.rotation.z+=(roll-nextRoll)/9
  spin=nextSpin;roll=nextRoll
  mode.position.y=top(9,-9.6).y-.64*taps.mode
  aux[0].position.x=-19.35+.76*taps.forward
  aux[1].position.x=-19.69+.76*taps.back
  aux[2].position.x=-20.03+.76*taps.gesture
  pad.position.y=taps.haptic*(-.13+.075*Math.cos(102*seconds))
  power.position.z=on?6:3;powerLED.material.color.setHex(on?0x86da45:0xa2554c)
  easy.position.y=.87+.31*taps.easy
  channel.forEach((lamp,i)=>lamp.material.color.setHex(i===slot&&on?0xe7fff0:0x44484a))
  led.material.color.setHex(on?(ratchet?0x7cfbce:0x9ceb57):0x25382a)
  led.scale.setScalar(1+flash*.33)
  flash*=Math.exp(-dt*5)
  for(const key in taps)taps[key as keyof typeof taps]*=Math.exp(-dt*15)
 }
 function reset(){
  on=true;slot=0;ratchet=false;spin=roll=flash=0;last=-1
  for(const key in taps)taps[key as keyof typeof taps]=0
  roller.rotation.x=thumbRoll.rotation.z=0
  explode(0);tick(0);last=-1
 }
 reset()
 return {root,parts,explode,input,tick,reset,anchor:(id:MxPart)=>id==='haptic'?seat.clone():v(...targets[id]),read:()=>({on,slot,ratchet})}
}

// Columns follow the site's language selector. Region variants are resolved
// by language, including pt-BR and zh-Hans.
const languages=['it','en','fr','es','ja','uk','ru','pl','pt','ar','he','zh','ko','sw']
const partLabels:Record<MxPart,string>={
 shell:'Scocca e poggiapalmo|Shell and palm rest|Coque et repose-paume|Carcasa y reposamanos|外装とパームレスト|Корпус і опора для долоні|Корпус и опора для ладони|Obudowa i podparcie dłoni|Carcaça e apoio da palma|الهيكل ومسند راحة اليد|מעטפת ומשענת כף היד|外壳与掌托|외장과 손바닥 받침|Ganda na sehemu ya kupumzisha kiganja',
 buttons:'Pulsanti principali|Main buttons|Boutons principaux|Botones principales|メインボタン|Основні кнопки|Основные кнопки|Przyciski główne|Botões principais|الأزرار الرئيسية|לחצנים ראשיים|主按键|기본 버튼|Vitufe vikuu',
 wheel:'Rotella MagSpeed|MagSpeed wheel|Molette MagSpeed|Rueda MagSpeed|MagSpeed ホイール|Коліщатко MagSpeed|Колесо MagSpeed|Kółko MagSpeed|Roda MagSpeed|عجلة MagSpeed|גלגלת MagSpeed|MagSpeed 滚轮|MagSpeed 휠|Gurudumu la MagSpeed',
 thumb:'Rotella e pulsanti laterali|Thumb wheel and side buttons|Molette et boutons latéraux|Rueda y botones laterales|サムホイールとサイドボタン|Бічне коліщатко й кнопки|Боковое колесо и кнопки|Kółko i przyciski boczne|Roda e botões laterais|العجلة والأزرار الجانبية|גלגלת ולחצני צד|侧滚轮与侧键|측면 휠과 버튼|Gurudumu na vitufe vya pembeni',
 haptic:'Pannello aptico|Haptic panel|Panneau haptique|Panel háptico|触覚フィードバックパネル|Панель із тактильним відгуком|Панель с тактильной отдачей|Panel haptyczny|Painel tátil|لوحة الاستجابة اللمسية|משטח משוב מישושי|触觉反馈面板|햅틱 패널|Sehemu ya mtetemo',
 frame:'Telaio inferiore e porta USB-C|Lower frame and USB-C port|Châssis inférieur et port USB-C|Bastidor inferior y puerto USB-C|底面フレームと USB-C ポート|Нижня рама та порт USB-C|Нижняя рама и порт USB-C|Dolna rama i port USB-C|Estrutura inferior e porta USB-C|القاعدة ومنفذ USB-C|מסגרת תחתונה ושקע USB-C|底架与 USB-C 接口|하단 프레임과 USB-C 포트|Fremu ya chini na kiunganishi cha USB-C',
 glides:'Piedini di scorrimento|Glide feet|Patins de glisse|Patines de deslizamiento|マウスソール|Ковзні ніжки|Скользящие ножки|Ślizgacze|Pés deslizantes|قواعد الانزلاق|רגליות החלקה|脚贴|마우스 피트|Miguu ya kuteleza',
 sensor:'Sensore ottico e lente|Optical sensor and lens|Capteur optique et lentille|Sensor óptico y lente|光学センサーとレンズ|Оптичний сенсор і лінза|Оптический сенсор и линза|Czujnik optyczny i soczewka|Sensor óptico e lente|المستشعر البصري والعدسة|חיישן אופטי ועדשה|光学传感器与透镜|광학 센서와 렌즈|Kihisi cha mwanga na lenzi',
 mainboard:'Scheda elettronica principale|Main circuit board|Carte électronique principale|Placa de circuito principal|メイン基板|Основна плата|Основная плата|Płyta główna|Placa principal|لوحة الدوائر الرئيسية|לוח המעגלים הראשי|主电路板|메인 회로 기판|Bodi kuu ya saketi',
 battery:'Batteria ricaricabile|Rechargeable battery|Batterie rechargeable|Batería recargable|充電式バッテリー|Акумулятор|Аккумулятор|Akumulator|Bateria recarregável|بطارية قابلة للشحن|סוללה נטענת|充电电池|충전식 배터리|Betri inayochajiwa',
 switches:'Supporto e microinterruttori|Switch carrier and microswitches|Support et micro-interrupteurs|Soporte y microinterruptores|支持部とマイクロスイッチ|Кріплення й мікроперемикачі|Крепление и микропереключатели|Wspornik i mikroprzełączniki|Suporte e microinterruptores|الحامل والمفاتيح الدقيقة|תושבת ומתגים זעירים|支架与微动开关|지지대와 마이크로 스위치|Kishikio na swichi ndogo',
 ribbon:'Cavo piatto flessibile|Flexible ribbon cable|Nappe souple|Cable plano flexible|フラットケーブル|Гнучкий шлейф|Гибкий шлейф|Taśma połączeniowa|Cabo plano flexível|كابل شريطي مرن|כבל סרט גמיש|柔性扁平排线|플랫 케이블|Kebo bapa inayopinda'
}
const controlLabels:Record<MxControl,string>={
 left:'Clic sinistro|Left click|Clic gauche|Clic izquierdo|左クリック|Лівий клік|Левый щелчок|Lewe kliknięcie|Clique esquerdo|نقرة يسار|לחיצה שמאלית|左键单击|왼쪽 클릭|Bofya kushoto',
 right:'Clic destro|Right click|Clic droit|Clic derecho|右クリック|Правий клік|Правый щелчок|Prawe kliknięcie|Clique direito|نقرة يمين|לחיצה ימנית|右键单击|오른쪽 클릭|Bofya kulia',
 middle:'Clic centrale|Middle click|Clic central|Clic central|中央クリック|Середній клік|Средний щелчок|Środkowe kliknięcie|Clique do meio|نقرة وسطى|לחיצה אמצעית|中键单击|가운데 클릭|Bofya katikati',
 wheel:'Scorrimento verticale|Vertical scrolling|Défilement vertical|Desplazamiento vertical|縦スクロール|Вертикальне прокручування|Вертикальная прокрутка|Przewijanie pionowe|Rolagem vertical|التمرير الرأسي|גלילה אנכית|垂直滚动|세로 스크롤|Sogeza juu au chini',
 thumbWheel:'Scorrimento orizzontale|Horizontal scrolling|Défilement horizontal|Desplazamiento horizontal|横スクロール|Горизонтальне прокручування|Горизонтальная прокрутка|Przewijanie poziome|Rolagem horizontal|التمرير الأفقي|גלילה אופקית|水平滚动|가로 스크롤|Sogeza kushoto au kulia',
 mode:'Cambia modalità di scorrimento|Switch scrolling mode|Changer le mode de défilement|Cambiar modo de desplazamiento|スクロールモード切替|Змінити режим прокручування|Сменить режим прокрутки|Zmień tryb przewijania|Alternar modo de rolagem|تبديل وضع التمرير|שינוי מצב הגלילה|切换滚动模式|스크롤 모드 변경|Badili hali ya kusogeza',
 forward:'Avanti|Forward|Suivant|Adelante|進む|Уперед|Вперёд|Dalej|Avançar|للأمام|קדימה|前进|앞으로|Mbele',
 back:'Indietro|Back|Précédent|Atrás|戻る|Назад|Назад|Wstecz|Voltar|للخلف|אחורה|后退|뒤로|Nyuma',
 gesture:'Pulsante dei gesti|Gesture button|Bouton de gestes|Botón de gestos|ジェスチャーボタン|Кнопка жестів|Кнопка жестов|Przycisk gestów|Botão de gestos|زر الإيماءات|לחצן מחוות|手势按键|제스처 버튼|Kitufe cha ishara',
 haptic:'Risposta aptica|Haptic feedback|Retour haptique|Respuesta háptica|触覚フィードバック|Тактильний відгук|Тактильная отдача|Reakcja haptyczna|Resposta tátil|استجابة لمسية|משוב מישושי|触觉反馈|햅틱 피드백|Mwitikio wa mtetemo',
 power:'Accensione e spegnimento|Power switch|Interrupteur marche-arrêt|Encendido y apagado|電源スイッチ|Вимикач живлення|Выключатель питания|Włącznik|Ligar e desligar|مفتاح الطاقة|מתג הפעלה|电源开关|전원 스위치|Swichi ya umeme',
 easy:'Cambia dispositivo|Switch devices|Changer d’appareil|Cambiar dispositivo|デバイス切替|Змінити пристрій|Сменить устройство|Zmień urządzenie|Alternar dispositivo|تبديل الجهاز|מעבר בין מכשירים|切换设备|장치 전환|Badili kifaa'
}
function label(row:string,lang:string){
 const cells=row.split('|'),index=languages.indexOf(lang.toLowerCase().split('-')[0])
 return cells[index]||cells[1]
}
export const mxPartName=(id:MxPart,lang:string)=>label(partLabels[id],lang)
export const mxControlName=(id:MxControl,lang:string)=>label(controlLabels[id],lang)
