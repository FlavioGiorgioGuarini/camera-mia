import * as T from 'three'
import {workshop} from './theatre-ornaments.ts'

const {PI,sin,cos,abs}=Math,tau=2*PI
const bone=0xf5dfba,ivory=0xffefcf,red=0x9b142f,wine=0x560d22,gold=0xe6b35a,brass=0xb68140,umber=0x6a3d26

// A bay is 3 m on the sides, π/11 radians on the semicircle.
function edge(bay:number,r:number){
 const theta=T.MathUtils.clamp((bay-9.5)*PI/11,-PI/2,PI/2)
 return {x:r*sin(theta),z:r*cos(theta)+3*Math.min(0,bay-4,15-bay),theta}
}
type Point=[number,number,number,number?,number?]
function surface(n:number,m:number,point:(u:number,v:number)=>Point){
 const pos:number[]=[],uv:number[]=[],idx:number[]=[]
 for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){
  const [x,y,z,s=i/n,t=j/m]=point(i/n,j/m)
  pos.push(x,y,z);uv.push(s,t)
  const k=j*(n+1)+i
  if(i<n&&j<m)idx.push(k,k+1,k+n+1,k+n+1,k+1,k+n+2)
 }
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(pos,3))
 g.setAttribute('uv',new T.Float32BufferAttribute(uv,2))
 g.setIndex(idx);g.computeVertexNormals()
 return g
}

// Bake the amber cone, off-centre grazing falloff and moulding reveals once.
// One opaque plaster layer replaces the stack of additive light cards.
function acousticShell(high:boolean){
 const w=high?128:64,h=w*4,pixels=new Uint8ClampedArray(4*w*h)
 const {exp,min,max,sqrt}=Math
 let seed=1903
 for(let j=0;j<h;j++){
  const y=(j+.5)/h
  for(let i=0;i<w;i++){
   const x=(i+.5)/w*2-1,u=abs(x),k=(j*w+i)*4
   const arch=.832+.115*sqrt(max(0,1-(u/.87)**2))
   const inset=min((.87-u)*.13,arch-y,y-.063)
   const penumbra=.6+.4*T.MathUtils.smoothstep(inset,-.016,.031)
   const relief=inset<-.008?.69:inset<-.004?1.27:inset<.002?.54:inset<.007?1.09:1
   const feather=.4+.6*T.MathUtils.smoothstep(y,.028,.14)
   const shade=penumbra*relief*feather*(1-.46*y)
   const beam=(x-.062*y)/(.19+1.23*y)
   const light=exp(-beam*beam-((y-.184)**2)*7.3)*shade
   const flame=exp(-x*x*18-((y-.121)**2)*76)
   const dust=((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296-.5)*8
   pixels[k]=151*shade+185*light+42*flame+dust
   pixels[k+1]=81*shade+133*light+65*flame+dust
   pixels[k+2]=73*shade+60*light+54*flame+dust
   pixels[k+3]=255
  }
 }
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),w,h)
 map.name='IX · Conchiglia acustica';map.colorSpace=T.SRGBColorSpace
 map.generateMipmaps=true;map.minFilter=T.LinearMipMapLinearFilter;map.magFilter=T.LinearFilter;map.needsUpdate=true
 return map
}

export function theatreHall(scene:T.Scene,high:boolean){
 const {hall,maps,finish,ivoryPlaster,gilt,timber,damask,relief,velvet,light,crystal,lit,cube,plane,ball,shaft,bevel,local,place,box,sconce,submit}=workshop(scene,high,'IX · Sala')
 function at(bay:number,r:number,y:number){
  const p=edge(bay,r)
  local.makeRotationY(p.theta).setPosition(p.x,y,p.z)
 }
 const white=0xffffff,divisions=high?5:3
 // A single continuous moulding follows the radius, avoiding overlapping chords.
 function ribbon(r:number,y:number,R:number,Y:number,from=0,to=19,repeat=1){
  return surface(Math.ceil((to-from)*divisions),1,(u,v)=>{
   const a=from+u*(to-from),{x,z}=edge(a,v?R:r)
   return [x,v?Y:y,z,repeat*a,v]
  })
 }
 function tier(g:T.BufferGeometry,mat:T.Material,c:number,first=1,last=7){
  for(let j=first;j<=last;j++)place(g,mat,c,0,3*j,0)
 }
 const rail=(r:number,y:number,R:number,Y:number,c:number,mat:T.Material=gilt)=>
  tier(ribbon(r,y,R,Y),mat,c)
 const arch=surface(high?34:18,1,(u,v)=>{
  const t=u*PI,drop=.27*Math.pow(abs(cos(t)),4)+.083*(1-cos(t*4))
  return [u-.5,v?2.765:2.55-drop,0]
 })
 const piping=surface(high?34:18,1,(u,v)=>{
  const t=u*PI,drop=.27*Math.pow(abs(cos(t)),4)+.083*(1-cos(t*4))
  return [u-.5,2.52-drop+.039*v,0]
 })
 // Stall floor, stage and balcony galleries. The passage behind each box
 // spans r=12.3..14 and the rear opening spans x=-2.3..2.3 on every floor.
 const stalls=new T.Shape()
 stalls.moveTo(-14,-12);stalls.lineTo(14,-12);stalls.absarc(0,0,14,0,PI,false);stalls.closePath()
 const floor=new T.ShapeGeometry(stalls,high?70:38).rotateX(PI/2)
 const vertex=floor.getAttribute('position'),uv=floor.getAttribute('uv')
 for(let i=0;i<vertex.count;i++)uv.setXY(i,vertex.getX(i)/3.3,vertex.getZ(i)/1.4)
 place(floor,timber,0xd7beba,0,0,0)
 tier(ribbon(11,-.23,14.07,-.23),ivoryPlaster,bone,1,8)
 tier(ribbon(11,0,14.07,0),timber,0xe5c7be)
 rail(11.13,-.23,11.13,.91,wine,velvet)
 rail(11,-.23,11.13,-.23,brass)
 rail(11,-.23,11,-.12,umber)
 rail(11,-.12,10.93,-.068,gold)
 rail(10.93,-.068,10.93,.032,ivory,ivoryPlaster)
 rail(10.93,.032,11,.06,brass)
 rail(11,.06,11,.76,white,relief)
 rail(11,.76,10.94,.788,gold)
 rail(10.94,.788,10.94,.841,brass)
 rail(10.94,.841,10.95,.894,red,velvet)
 rail(10.95,.894,11.02,.933,red,velvet)
 rail(11.02,.933,11.13,.91,red,velvet)
 const opening=2.3,backGap=Math.asin(opening/14)*11/PI,sideGap=Math.asin(1.6/14)*11/PI
 const left=9.5-backGap,right=9.5+backGap
 for(const [a,b] of [[0,left],[right,19]]){
  tier(ribbon(14,0,14,2.77,a,b),damask,white)
  tier(ribbon(13.965,0,13.965,.11,a,b),gilt,brass)
 }
 for(const [a,b] of [[0,4-1.6/3],[4+sideGap,left],[right,15-sideGap],[15+1.6/3,19]]){
  place(ribbon(14,0,14,2.77,a,b),damask,white,0,0,0)
  place(ribbon(13.95,0,13.95,.7,a,b),relief,white,0,0,0)
 }
 const labelPos:number[]=[],labelUV:number[]=[],labelIndices:number[]=[]
 for(let j=1;j<=7;j++){
  const y=3*j
  for(let i=0;i<19;i++){
   const royal=j===2&&i===9
   at(i+.5,11,y)
   const width=i<4||i>=15?3:2*11.11*Math.tan(PI/22)
   const depth=i<4||i>=15?.15:.027
   place(arch,velvet,royal?0xc62144:wine,0,0,depth,width,1,1)
   place(piping,gilt,gold,0,0,depth-.008,width,1,1)
   if(royal){
    place(arch,velvet,red,0,-.106,depth+.07,width,1,1)
    place(piping,gilt,gold,0,-.106,depth+.061,width,1,1)
    for(const s of [-1,1])box(gold,1.346*s,1.594,-.043,.12,1.4,.15,gilt)
   }
   const first=labelPos.length/3
   for(const v of [0,1])for(const u of [0,1]){
    const p=new T.Vector3((u-.5)*.315,.574+.198*v,.137).applyMatrix4(local)
    labelPos.push(p.x,p.y,p.z);labelUV.push((i+u)/19,1-(j-v)/7)
   }
   labelIndices.push(first,first+1,first+2,first+1,first+3,first+2)
  }
  for(let i=0;i<=19;i++){
   at(i,11,y)
   if(i>0&&i<19){
    box(i%2?wine:0x711527,0,1.36,.7,.14,2.72,1.1,velvet)
    box(brass,0,1.36,1.26,.152,2.72,.035,gilt)
    place(shaft,ivoryPlaster,bone,0,1.76,.069,.154,1.78,.154)
    for(const dy of [1.01,2.406])place(bevel,gilt,gold,0,dy,.069,.237,.17,.237)
    box(gold,0,2.54,.069,.27,.11,.271,gilt)
    box(brass,0,.936,.069,.235,.093,.239,gilt)
   }
   place(ball,gilt,brass,0,.394,-.082,.275,.355,.193)
   box(gold,0,.367,-.197,.084,.093,.422,gilt)
   sconce(0,.633,-.348)
   if(high||j<=2)for(const dir of [-1,1]){
    place(cube,gilt,gold,dir*.137,.405,-.28,.315,.043,.045,0,dir*.394)
    sconce(dir*.273,.67,-.28)
   }
  }
 }
 local.identity()
 const plaques=new T.BufferGeometry()
 plaques.setAttribute('position',new T.Float32BufferAttribute(labelPos,3))
 plaques.setAttribute('uv',new T.Float32BufferAttribute(labelUV,2))
 plaques.setIndex(labelIndices);plaques.computeVertexNormals()
 place(plaques,finish(.45,.2,maps.labels),white,0,0,0)
 // The stage deck ends flush with the two approach ramps at z=-12.
 box(0x301317,0,.597,-18,22,1.19,12)
 // Falloff towards the wings and the back of the orchestra. Leave both
 // approach ramps readable, without a shadow pass or more lights.
 const deck=new T.PlaneGeometry(22,12,high?26:14,high?14:8).rotateX(-PI/2)
 const st=deck.getAttribute('uv')
 const wash=new Float32Array(st.count*3)
 for(let i=0;i<st.count;i++){
  const u=st.getX(i),v=st.getY(i),x=u*22-11,z=v*12
  const front=1-.6*T.MathUtils.smoothstep(z,2,9)
  const pool=Math.exp(-.067*x*x-.163*(z-2.67)**2)
  const light=front*(.76-.42*T.MathUtils.smoothstep(abs(x),5,10))+.37*pool
  wash[i*3]=light;wash[i*3+1]=light*.94;wash[i*3+2]=light*.92+.066
  st.setXY(i,u*6,v*8)
 }
 deck.setAttribute('color',new T.BufferAttribute(wash,3))
 const stageBoards=timber.clone();stageBoards.vertexColors=true
 place(deck,stageBoards,0xf3dec9,0,1.2,-18)
 box(0x462118,0,.59,-11.99,15.95,1.173,.096)
 const apron=new T.PlaneGeometry(15.94,.85),apronUV=apron.getAttribute('uv')
 for(let i=0;i<apronUV.count;i++)apronUV.setX(i,apronUV.getX(i)*5)
 place(apron,relief,white,0,.63,-11.934)
 for(const h of [.153,1.097])box(brass,0,h,-11.94,15.95,.064,.094,gilt)
 const ramp=new T.Shape()
 ramp.moveTo(0,0);ramp.lineTo(0,1.2);ramp.lineTo(-5,0);ramp.closePath()
 const rise=new T.ExtrudeGeometry(ramp,{depth:2.55,bevelEnabled:false}).rotateY(PI/2)
 for(const side of [-1,1]){
  place(rise,velvet,wine,side*8.975-1.275,0,-12)
  for(const edge of [7.75,10.2]){
   place(cube,gilt,gold,side*edge,.6,-9.5,.061,.012,Math.hypot(5,1.2),0,0,Math.atan2(1.2,5))
  }
 }
 // The fluted shell stands against the upstage wall, behind the wings.
 box(0x35131b,0,12,-24.18,22.07,24,.36)
 box(0x18111b,0,23.91,-18,22,.26,12)
 for(const s of [-1,1]){
  box(0x301423,s*11.11,12,-18.092,.22,24,12.26)
  box(0x70182b,s*12.51,12,-12.1,3.02,24,.2)
  for(let i=0;i<=7;i++){
   box(0xbe965e,s*12.52,i*3+1.4,-11.975,2.52,2.3,.061,gilt)
   box(0x4f1220,s*12.52,i*3+1.4,-11.935,2.43,2.224,.035,velvet)
  }
 }
 const shell=finish(.79,0,acousticShell(high))
 // Nine facets turn the reflected sound towards the house. Each bay is
 // tangent to z=.018x², with shared edges at the midpoints.
 for(let i=-4;i<=4;i++){
  const x=i*2.39,yaw=-Math.atan(.036*x),width=2.39/cos(yaw)
  local.makeRotationY(yaw).setPosition(x,0,-23.77+.018*x*x)
  box(0x652639,0,6.1,-.068,width+.018,9.8,.134)
  place(plane,shell,[0xffefdc,0xf0f0f8,0xffdac7,0xeccbbb,0xb0a1a1][abs(i)],0,6.08,.014,width-.12,8.73)
  box(0x663121,0,1.61,.043,width,.81,.21)
  box(brass,0,2.035,.119,width,.059,.19,gilt)
  for(const s of [-1,1]){
   const a=s*(width*.5-.211)
   place(shaft,ivoryPlaster,0xc39c7c,a,6.2,.108,.225,8.43,.225)
   for(const y of [2.148,10.182]){
    place(bevel,gilt,brass,a,y,.108,.364,.326,.364,0,0,y>6?PI:0)
    if(high)box(gold,a,y+(y>6?.18:-.18),.108,.407,.072,.414,gilt)
   }
  }
  box(0xb78a63,0,10.71,.095,width+.04,.65,.557)
  box(brass,0,10.407,.121,width+.04,.106,.64,gilt)
  box(gold,0,11.081,.129,width+.04,.117,.827,gilt)
  if(high)for(let k=-2;k<=2;k++)box(0xddb585,k*width/5,10.944,.412,.153,.213,.186)
 }
 local.identity()
 // Pleats curve in depth and spread towards each weighted hem.
 const wave=(u:number)=>sin(tau*u)*.73+sin(tau*2*u+.4)*.23+cos(tau*3*u)*.07
 const curtain=(u:number,v:number):Point=>[
  (u-.5)*21.95,
  10.77+.225*cos(tau*7*u)+.076*sin(tau*29*u)+v*3.99,
  -12.798+wave(u*30)*.147+.076*cos(tau*7*u)
 ]
 place(surface(high?296:132,3,curtain),velvet,red,0,0,0)
 for(const h of [.041,.291]){
  place(surface(high?296:132,1,(u,v)=>{
   const [x,y,z]=curtain(u,0)
   return [x,y+h+v*(h<.1?.159:.035),z+.023]
  }),gilt,h<.1?brass:gold,0,0,0)
 }
 for(const s of [-1,1]){
  const drape=(u:number,v:number):Point=>{
   const pull=sin(v*PI),spread=Math.max(0,v-.49)**2*4
   const x=10.993-u*(.241+2.42*spread+.56*pull*v)
   return [s*x,1.2+v*12.32,-12.71+wave(u*7)*(.07+.14*v)+.376*pull]
  }
  place(surface(high?74:32,high?26:14,drape),velvet,0x82142e,0,0,0)
  place(surface(high?74:32,1,(u,v)=>{
   const [x,y,z]=drape(u,.354+.013*v)
   return [x,y-.122*sin(u*PI),z+.054]
  }),gilt,gold,0,0,0)
  // Monumental gilt jambs stop outside the walkable portions of the ramps.
  const x=s*10.584
  box(bone,s*10.875,1.682,-11.8,.25,3.364,.581)
  box(bone,x,8.376,-11.8,.767,10.028,.581)
  box(gold,x,8.264,-11.457,.581,9.576,.11,gilt)
  box(0x9f4b39,x,8.246,-11.377,.401,9.425,.061)
  for(let k=-1;k<=1;k++)place(shaft,ivoryPlaster,ivory,x+k*.166,8.232,-11.293,.106,9.277,.106)
  for(let i=0;i<5;i++){
   const w=1.09+i*.28
   box(i%2?bone:gold,s*(11-w/2),11.03+i*.396,-11.775,w,.42,.711,i%2?ivoryPlaster:gilt)
  }
  place(ball,ivoryPlaster,bone,s*9.556,12.158,-11.41,1.655,1.942,.668)
  place(ball,gilt,brass,s*9.556,12.158,-11.176,1.428,1.736,.527)
  place(ball,ivoryPlaster,ivory,s*9.556,12.158,-11.052,1.23,1.53,.357)
  for(let i=0;i<6;i++)sconce(s*(7.58+i*.449),12.063,-11.239)
 }
 // Above the opening the vertical face is closed all the way to the plaster ceiling.
 box(0xb27952,0,18.897,-12.277,22,10.136,.551)
 box(bone,0,12.973,-11.93,22,1.854,1.03)
 const header=new T.PlaneGeometry(20.3,1.05),huv=header.getAttribute('uv')
 for(let i=0;i<huv.count;i++)huv.setX(i,huv.getX(i)*5)
 place(header,relief,white,0,12.992,-11.399)
 for(const [y,d,h,c] of [[11.983,.72,.15,gold],[12.175,.595,.229,ivory],[12.351,.633,.1,brass],[13.615,.672,.12,gold],[13.804,.771,.281,bone],[14.062,.896,.239,brass],[14.232,.975,.128,gold]]){
  box(c,0,y,-11.962,22,h,d*1.83,c===bone||c===ivory?ivoryPlaster:gilt)
 }
 for(let i=-19;i<=19;i++){
  box(ivory,i*.526,13.691,-11.202,.244,.25,.325)
  if(high)box(gold,i*.526,13.627,-11.146,.26,.061,.356,gilt)
 }
 for(let i=-6;i<=6;i++){
  const x=i*1.723
  box(i%2?0xca9566:0xd19c6e,x,18.916,-11.98,1.705,9.48,.088)
  box(brass,x+.84,19.01,-11.81,.086,9.47,.275,gilt)
  place(ball,gilt,brass,x,21.687,-11.819,1.231,2.004,.429)
  place(ball,ivoryPlaster,0x543234,x,21.687,-11.726,.99,1.735,.41)
 }
 // A radial sunburst, gilt bezel and two independent hands for the clock.
 const clockY=15.756
 for(let i=0;i<48;i++){
  const t=tau*i/48,r=i%2?1.652:1.946
  place(cube,gilt,i%2?gold:brass,r*sin(t),clockY+r*cos(t),-11.765,.077+i%2*.039,r*.763,.244,0,-t)
 }
 const rim=new T.TorusGeometry(1.176,.092,8,high?68:40)
 place(rim,gilt,gold,0,clockY,-11.332)
 place(rim,gilt,brass,0,clockY,-11.51,1.21,1.21,1.9)
 const dial=finish(.54,.12,maps.clock);dial.emissiveMap=maps.clock;dial.emissive.setHex(0x96855c)
 place(new T.CircleGeometry(1.151,high?68:40),dial,white,0,clockY,-11.32)
 const hand=(length:number,w:number,z:number)=>{
  const hand=new T.Mesh(new T.BoxGeometry(w,length,.032).translate(0,length*.338,0),new T.MeshStandardMaterial({color:0x302023}))
  hand.position.set(0,clockY,z);hall.add(hand);return hand
 }
 const minute=hand(1.033,.054,-11.244),hour=hand(.765,.091,-11.19)
 place(ball,gilt,brass,0,clockY,-11.133,.203,.203,.133)
 // The dome springs from an annular ceiling. The painted vault, its
 // projected light, and the ribbed glass oculus have independent finishes.
 const roof=stalls.clone(),round=new T.Path()
 round.absarc(0,-.409,10.681,0,tau,true)
 roof.holes.push(round)
 place(new T.ShapeGeometry(roof,high?90:52).rotateX(PI/2),ivoryPlaster,bone,0,23.747,0)
 const r=10.724,oculus=2.073,height=5.918
 const vault=(u:number,v:number):Point=>{
  const a=u*tau,t=v*Math.acos(oculus/r),x=cos(t)*sin(a),z=cos(t)*cos(a)
  return [r*x,23.703+height*sin(t),r*z-.409,.5+x*.494,.5+z*.494]
 }
 const fresco=finish(.92,0,maps.sky)
 fresco.emissiveMap=maps.sky;fresco.emissive.setHex(0x958699)
 const span=high?120:72
 place(surface(span,high?26:15,vault),fresco,white,0,0,0)
 for(let i=0;i<4;i++){
  const g=surface(2,high?28:15,(u,v)=>{
   const [x,y,z]=vault(i*.25+(.002+.005*v)*(u-.5),v)
   return [x,y-.061-.074*sin(u*PI),z]
  })
  place(g,gilt,brass,0,0,0)
 }
 const zenith=vault(0,1)[1]
 const ring=(radius:number,y:number,d:number,c:number)=>{
  const g=new T.TorusGeometry(radius,d,high?8:5,span)
  place(g,gilt,c,0,y,-.409,1,1,1,0,0,PI/2)
 }
 ring(10.731,23.603,.203,brass);ring(10.551,23.548,.081,gold)
 ring(oculus,zenith-.108,.158,umber);ring(oculus+.173,zenith-.18,.071,gold)
 const glass=finish(.181,.285)
 glass.emissive.setHex(0x36bce7)
 place(new T.CircleGeometry(oculus,span),glass,0x68bbd0,0,zenith,-.409,1,1,1,0,0,PI/2)
 for(let i=0;i<24;i++){
  const a=tau*i/24
  place(cube,gilt,brass,sin(a),zenith-.05,cos(a)-.409,.048,.065,2.064,a)
  const t=a+PI/24
  place(ball,light,0xffdb9e,10.405*sin(t),23.593,10.405*cos(t)-.409,.165,.214,.165)
 }
 const projection=lit.clone()
 projection.color.setHex(0x68c9ff);projection.opacity=.247
 place(plane,projection,white,0,zenith-.291,-.409,13,13,1,0,0,PI/2)
 submit()
 const night=new T.Color(0x36bce7),noon=new T.Color(0xfff3c8)
 return (time:number,daylight:number)=>{
  minute.rotation.z=-tau*(23+time/60)/60
  hour.rotation.z=-tau*(10+(23+time/60)/60)/12
  glass.emissive.lerpColors(night,noon,daylight)
  projection.color.copy(glass.emissive)
  projection.opacity=.32+.054*sin(time*.516)+daylight*.32
  fresco.emissiveIntensity=.59+.71*daylight
  crystal.emissiveIntensity=.74-.42*daylight
 }
}
