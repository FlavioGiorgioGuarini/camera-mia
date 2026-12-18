import * as T from 'three'
import {Plate,brass,bone,steel,soot,matte,foil,lamp,optic} from './club-print'

const {PI,cos,sin}=Math
const black=0x080412, red=0x9b192a, enamel=0xe6c6a6
const smooth=T.MathUtils.smoothstep
const group=(root:T.Object3D,x=0,y=0,z=0)=>{
 const obj=new T.Group();root.add(obj);obj.position.set(x,y,z);return obj
}
const lip=(x:number)=>-.126-.075*(x/.166)**2
const cheek=(x:number)=>.251-2.37*x*x
const glaze=0xb6aaa0,oxide=0x5b3931,gun=0x332938
const shellZ=(x:number,y:number)=>.243-1.11*x*x-.4*y*y-1.9*Math.max(0,y-.205)**1.56

// A pressed sheet with a dark return and a narrow, worn bevel. The inset
// follows the original polygon, including the torn edges. All panels merge
// into the existing printed batches and use the club's two-tone lighting.
function sheet(p:Plate,points:number[][],color:number,finish=matte,edge=.005){
 const n=points.length,positions:number[]=[],tri:number[]=[]
 if(T.ShapeUtils.isClockWise(points.map(([x,y])=>new T.Vector2(x,y))))points.reverse()
 const path=points.map(([x,y])=>new T.Vector2(x,y))
 const mid=path.reduce((v,a)=>v.add(a),new T.Vector2()).multiplyScalar(1/n)
 for(let i=0;i<n;i++){
  const [x,y,z]=points[i],v=path[i].clone().sub(mid)
  v.multiplyScalar(Math.min(.27,edge/v.length()))
  positions.push(x,y,z-edge*1.7,x-v.x,y-v.y,z)
  const a=i*2,b=(a+2)%(2*n)
  tri.push(a,b,a+1,b,b+1,a+1)
 }
 for(const [a,b,c] of T.ShapeUtils.triangulateShape(path,[]))tri.push(2*a+1,2*b+1,2*c+1)
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(positions,3))
 g.setIndex(tri);g.computeVertexNormals()
 p.put(g,color,finish)
 const pigment=g.getAttribute('pigment')
 for(let i=0;i<n*2;i++){
  const f=i%2?.91+.09*sin(i*7.9+points[0][0]*312):.22
  pigment.setXYZ(i,f*pigment.getX(i),f*pigment.getY(i),f*pigment.getZ(i))
 }
}
function optics(head:T.Group,material:T.Material,s:number,high:boolean){
 const lens=new Plate(),visor=new Plate()
 const n=high?18:12
 // One recessed sensor behind smoked quartz, one repaired with a bronze
 // diaphragm. A pinpoint reflection rather than a luminous target.
 lens.oval(0,0,0,.063,.053,.041,0x15141c,foil,n)
 lens.tube([0,0,.03],[0,0,.043],.033,s<0?oxide:steel,foil,.029,n)
 lens.tube([0,0,.043],[0,0,.045],.027,black,matte,.027,n)
 for(let i=0;i<7;i++){
  const a=i*2*PI/7
  lens.box(.021*cos(a),.021*sin(a),.046,.0035,.016,.002,i%3?gun:brass,foil,a+.39)
 }
 lens.tube([0,0,.046],[0,0,.047],s<0?.016:.014,red,optic,s<0?.016:.014,n)
 lens.oval(0,0,.047,s<0?.008:.004,.011,.003,black,matte,8)
 lens.oval(-.008,.007,.051,.003,.003,.002,bone,lamp,6)
 // The shutter slides in a guide behind the brow. The lens stays rigid.
 const rim=[[-.073,.011,.032],[-.045,.017,.05],[-.012,.024,.059],[.037,.025,.054],[.073,.012,.031]]
 for(let i=1;i<rim.length;i++){
  const a=rim[i-1],b=rim[i]
  sheet(visor,[a,b,[b[0],.086,b[2]],[a[0],.086,a[2]]],gun,foil,.0012)
 }
 visor.cable([[-.069,.013,.034],[-.016,.025,.06],[.031,.026,.057],[.07,.014,.033]],.0026,s>0?steel:oxide,foil,6,4)
 const x=s*.104,y=s<0?.031:.039,z=.175
 const eye=lens.fix(head,material,x,y,z),lid=visor.fix(head,material,x,y,z)
 eye.name='Testimone · ottica';lid.name='Testimone · otturatore'
 return {eye,lid,y,s}
}
function armour(p:Plate,s:number,high:boolean){
 const panel=(xy:number[][],col:number,d=0,k=matte,e=.005)=>sheet(p,xy.map(([x,y])=>[s*x,y,shellZ(x,y)+d]),col,k,e)
 // The right side has lost its enamel. The fracture opens onto the narrow
 // actuator that draws the cheek towards the jaw hinge.
 const bare=s>0
 panel([[.004,.145],[.036,.1],[.116,.13],[.195,.149],[.229,.19],[.177,.271],[.092,.328],[.003,.343]],bare?glaze:enamel)
 panel([[.015,.113],[.064,.093],[.127,.106],[.206,.134],[.23,.094],[.177,.065],[.107,.077],[.042,.059]],bare?steel:glaze,.011,bare?foil:matte)
 panel([[.005,.086],[.035,.068],[.029,.026],[.014,-.041],[.003,-.05]],bare?oxide:glaze,.006)
 panel([[.171,.064],[.212,.118],[.249,.14],[.256,.033],[.229,-.045],[.185,-.04]],bare?gun:steel,-.004,foil)
 p.oval(s*.103,.039,.159,.108,.094,.048,black,matte,high?14:10)
 // The lower orbital flange cuts into the socket differently on each side.
 const dy=bare?.006:-.004
 panel([[.027,-.004],[.061,.012+dy],[.113,.006+dy],[.155,.02+dy],[.196,.048],[.213,.004],[.156,-.036],[.064,-.044]],bare?steel:glaze,.004)
 panel([[.033,-.046],[.059,-.029],[.121,-.051],[.174,-.103],[.158,-.16],[.09,-.129],[.045,-.111]],bare?gun:glaze,-.005)
 if(bare){
  for(let i=0;i<4;i++){
   const x=.14+i*.017,y=-.057+i*.01
   p.tube([x,y,shellZ(x,y)-.001],[x+.026,y-.081,shellZ(x+.026,y-.081)],.005,i%2?steel:oxide,foil,.003,5)
  }
  panel([[.159,-.031],[.207,.007],[.23,-.028],[.211,-.066],[.199,-.048],[.192,-.084],[.176,-.068]],glaze,.007)
 }else panel([[.127,-.05],[.214,.008],[.236,-.038],[.193,-.127],[.166,-.146],[.172,-.099]],enamel,.003)
 panel([[.197,.157],[.228,.12],[.238,.174],[.206,.244],[.13,.321],[.156,.264]],steel,-.005,foil)
 for(const [x,y] of [[.157,.165],[.225,.067],[.067,-.076],[.144,-.116]]){
  const z=shellZ(x,y)+.006
  p.tube([s*x,y,z-.027],[s*x,y,z],.0078,gun,foil,.0071,6)
  p.box(s*x,y,z+.001,.009,.0023,.0015,black,matte,x*32)
 }
 if(!bare){
  // A stapled crack through the enamel. Each point rests against the
  // convex shell instead of hanging like a cable below the eye.
  const fissure=[[.099,.309],[.088,.28],[.12,.241],[.113,.207],[.132,.194],[.122,.179],[.15,.146]]
  for(let i=1;i<fissure.length;i++){
   const [x,y]=fissure[i], [u,v]=fissure[i-1]
   p.tube([-u,v,shellZ(u,v)-.003],[-x,y,shellZ(x,y)-.003],.0025,black,matte,.002,4)
  }
  for(const [x,y] of [[.098,.264],[.112,.221],[.123,.186]]){
   p.tube([-x-.014,y,shellZ(x+.014,y)],[-x+.014,y,shellZ(x-.014,y)],.0021,steel,foil,.0021,5)
  }
 }
 if(high){
  // Scored porcelain around the fracture and worn paint beside the bolt.
  for(const [x,y] of [[.151,.18],[.086,.145],[.209,.067],[.144,-.102]]){
   for(let j=0;j<3;j++){
    const a=x-j*.006,b=y+.004*j
    p.tube([s*a,b,shellZ(a,b)+.002],[s*(a-.008),b-.007,shellZ(a-.008,b-.007)+.002],.00095,j===1?bone:oxide,matte,.0003,3)
   }
  }
 }
}
function dentition(p:Plate,j:Plate,high:boolean){
 // Thirteen opposed pairs on two curved steel rails. Deliberately retain
 // the inverted smile and its count, including the chipped replacements.
 const upper:number[][]=[],lower:number[][]=[]
 for(let i=-6;i<=6;i++){
  const x=i*.0255,y=lip(x),z=cheek(x)
  upper.push([x,y+.006,z]);lower.push([x,y-.068,z-.009])
  const back=([a,b]:number[])=>[a,lip(a)+b,cheek(a)-.027+b*.52]
  sheet(p,[[x-.014,.019],[x+.014,.019],[x+.014,-.13],[x-.014,-.13]].map(back),black,matte,.001)
  for(const s of [-1,1]){
   const top=s<0,b=top?p:j
   const gap=.0025*sin(i*2.7+s)+.002*cos(i*4.8)
   const start=top ? .006:-.066
   const length=(top ? .035:.031)+gap-((top&&i===3||!top&&i===-4)?.014:0)
   const left=.009+.0015*sin(i*2+s),right=.0096+.001*cos(i*6+s)
   const offset=.0023*sin(i*.7+s)*s
   const color=top&&i===3||!top&&i===-4?steel:i===s*5?oxide:i%3===0?glaze:enamel
   const cap=[[-.012,0],[.012,0],[right+offset,.81],[offset+.005,1],[-left+offset,.92]]
   sheet(b,cap.map(([u,f])=>[x+u,lip(x+u)+start+s*f*length,cheek(x+u)+(top?0:-.01)+.008*f-.003*sin(i*4)]),color,color===steel?foil:matte,.0026)
   if(high&&i%2===0)b.tube([x,y+start,z-.012],[x,y+start,z+(top?.003:-.005)],.0038,gun,foil,.003,5)
  }
 }
 p.cable(upper,.0095,gun,foil,18,6);j.cable(lower,.009,steel,foil,18,6)
 p.cable(upper.map(([x,y,z])=>[x,y+.011,z-.001]),.004,oxide,matte,18,4)
 j.shell([[-.367,.041,.045,.112],[-.342,.099,.085,.112],[-.296,.151,.093,.106],[-.247,.145,.096,.118],[-.221,.084,.064,.14]],gun,foil,high?22:14)
 for(const s of [-1,1]){
  sheet(j,[[.004,-.218,.238],[s*.071,-.22,.224],[s*.142,-.26,.184],[s*.116,-.317,.183],[s*.064,-.352,.204],[s*.005,-.337,.218]],s<0?glaze:steel,matte,.008)
  j.tube([s*.218,-.11,.073],[s*.14,-.284,.141],.02,steel,foil,.026,8)
 }
 for(let i=-2;i<=2;i++)j.box(.017*i,-.277-.003*i,.234-.0018*i*i,.008,.069-.007*Math.abs(i),.012,soot)
}
function clawPlate(s:number,high:boolean){
 const b=new Plate()
 // Four curled digits in front of the rail, opposed thumb behind it.
 b.oval(0,.054,-.032,.121,.046,.069,gun,foil,12)
 b.tube([0,.045,-.093],[0,.055,-.003],.049,steel,foil,.052,9)
 b.tube([s*.067,.04,-.055],[s*.124,-.026,-.074],.027,steel,foil,.019,7)
 b.tube([s*.124,-.026,-.074],[s*.09,-.063,-.061],.019,glaze,matte,.013,6)
 for(let i=0;i<4;i++){
  const x=s*(i-1.5)*.056,y=.062+.012*sin(i*1.1),reach=.066+.008*sin(i*1.3)
  b.tube([x*.82,.061,-.053],[x,y,.046],.024,i===1?steel:glaze,matte,.019,7)
  b.tube([x-.023,y,.05],[x+.023,y,.05],.022,gun,foil,.022,7)
  b.tube([x,y,.052],[x,-.047,reach],.019,i===2?oxide:steel,foil,.014,7)
  b.tube([x,-.047,reach],[x*.97,-.074-i*.003,.044],.0145,glaze,matte,.007,6)
  if(high){
   b.tube([x-.018,-.047,reach],[x+.018,-.047,reach],.014,soot,foil,.014,8)
   b.tube([x-.004,y-.006,.07],[x-.004,-.036,reach+.015],.004,brass,foil,.003,4)
  }
 }
 return b
}

// A gantry-mounted automaton. The rail is fixed in world space. An inboard
// carriage carries the rib cage while the fingers move onto the illuminated rail.
export function witness(parent:T.Group,material:T.Material,high:boolean){
 const base=group(parent,-2.36,0,-15.86);base.rotation.y=PI/2
 const core=group(base),head=group(core,0,.03,.044)
 const drum=new Plate(),body=new Plate(),plate=new Plate(),mouth=new Plate(),lenses:ReturnType<typeof optics>[]=[]
 const n=high?28:18
 drum.tube([0,-3.55,0],[0,-3.18,0],.54,soot,foil,.46,12)
 for(let j=0;j<3;j++)drum.hoop(0,-3.5+j*.145,0,.51-.036*j,.028,j===1?red:steel,foil,PI/2)
 for(const s of [-1,1]){
  drum.box(s*.18,-1.69,-.21,.102,3.54,.122,soot,foil)
  drum.box(s*.18,-1.72,-.144,.012,3.25,.012,brass,lamp)
  for(let j=0;j<16;j++)drum.box(s*.18,-3.21+.203*j,-.133,.096,.022,.021,steel,foil)
 }
 drum.fix(base,material)
 const post=new Plate().tube([0,0,0],[0,1,0],.137,steel,foil,.137,14)
 for(const s of [-1,1])post.tube([s*.175,0,-.045],[s*.175,1,-.045],.033,brass,foil)
 const rod=post.fix(base,material,0,-3.3,0)
 body.shell([[-1.11,.15,.13],[-.918,.21,.205],[-.76,.324,.236],[-.595,.35,.203],[-.49,.126,.14]],soot,foil)
 for(let i=0;i<6;i++)body.hoop(0,-.56+i*.054,0,.098+i*.003,.019,i%2?steel:brass,foil,PI/2)
 for(let i=0;i<5;i++){
  const r=.315-i*.028,y=-.62-i*.082
  body.cable([[-r,y+.07,0],[-r*.8,y,.173],[0,y-.061,.232],[r*.8,y,.173],[r,y+.07,0]],.027,i===2?brass:steel,foil,high?18:10)
 }
 body.hoop(0,-.755,.247,.089,.018,brass,foil)
 body.oval(0,-.755,.25,.074,.074,.036,black)
 for(let i=-1;i<=1;i++)body.box(.027*i,-.755,.29,.012,.08-Math.abs(i)*.02,.009,bone,lamp)
 // Dark liner behind separate pressed plates. The open sockets, creased
 // cheeks and clipped nose silhouette remain readable in the red cutaway.
 plate.shell([[-.29,.067,.039,.037],[-.206,.164,.119,.022],[-.089,.225,.153,.017],[.038,.248,.17],[.17,.251,.18],[.261,.214,.139],[.336,.134,.093,-.012],[.363,.045,.067,-.069]],gun,matte,n)
 plate.oval(0,.085,-.094,.25,.281,.2,soot,foil,high?20:14)
 // Retain the III seal as three inlaid slits on a battered forehead plate.
 sheet(plate,[[-.063,.177,.239],[.062,.172,.24],[.06,.245,.224],[.021,.285,.202],[-.058,.267,.213]],gun,foil)
 for(let i=-1;i<=1;i++)plate.tube([i*.019,.191,.24],[i*.019,.254,.222],.0048,brass,foil,.0042,6)
 sheet(plate,[[-.029,.071,.241],[.014,.092,.243],[.033,.042,.246],[.026,-.043,.273],[-.01,-.061,.281],[-.033,-.033,.261]],glaze,matte,.009)
 sheet(plate,[[-.023,-.043,.261],[.006,-.066,.273],[.031,-.04,.262],[.047,-.079,.242],[.008,-.096,.244],[-.043,-.078,.243]],gun,foil)
 for(const s of [-1,1]){
  armour(plate,s,high)
  lenses.push(optics(head,material,s,high))
  plate.tube([s*.209,.036,-.02],[s*.281,.036,-.02],.086,gun,foil,.085,14)
  plate.hoop(s*.28,.036,-.02,.06,.008,steel,foil,0,PI/2,n)
  plate.tube([s*.233,.02,.081],[s*.218,-.107,.071],.023,soot,foil,.025,7)
  plate.tube([s*.199,-.108,.073],[s*.256,-.108,.073],.039,gun,foil,.035,10)
  plate.hoop(s*.255,-.108,.073,.023,.004,brass,foil,0,PI/2,12)
  for(let j=0;j<3;j++){
   const r=.247+j*.014
   plate.cable([[s*.212,.057-j*.023,-.082],[s*r,.087,-.137],[s*r,-.164,-.145],[s*.161,-.313,-.096],[s*.079,-.44,-.086]],.011,j===1?steel:soot,foil,high?15:9)
  }
 }
 dentition(plate,mouth,high)
 const jaw=mouth.fix(head,material)
 // Express the mandible in hinge space rather than translating loose teeth.
 jaw.geometry.translate(0,.108,-.073)
 jaw.name='Testimone · mandibola'
 plate.fix(head,material).name='Testimone · smalto'
 const limbs:{s:number,hand:T.Mesh,upper:T.Mesh,fore:T.Mesh,elbow:T.Mesh}[]=[]
 for(const s of [-1,1]){
  body.oval(s*.35,-.65,0,.135,.141,.161,gun,foil,14)
  sheet(body,[[s*.2,-.598,.154],[s*.303,-.533,.134],[s*.407,-.547,.124],[s*.454,-.651,.15],[s*.371,-.691,.179],[s*.285,-.628,.177]],s<0?glaze:steel,matte,.011)
  for(let j=0;j<3;j++){
   const x=s*(.267+j*.041)
   body.tube([x,-.588,.14],[x,-.588,.165],.009,gun,foil,.008,6)
  }
  body.tube([s*.066,-.421,.044],[s*.186,-.568,.133],.016,steel,foil,.011,7)
  body.tube([s*.149,-.522,.106],[s*.207,-.596,.149],.024,gun,foil,.019,7)
  body.hoop(s*.417,-.65,0,.131,.014,steel,foil,0,PI/2)
  body.cable([[s*.23,-.76,-.132],[s*.31,-1.174,-.118],[s*.16,-1.427,-.132],[s*.076,-1.11,-.023]],.035,red,foil)
  const claw=clawPlate(s,high)
  const link=(r:number)=>{
   const arm=new Plate()
   arm.tube([0,0,0],[0,1,0],r,soot,foil,.038)
   arm.tube([0,.118,0],[0,.47,0],r*1.1,steel,foil,r*1.06)
   for(const side of [-1,1])arm.tube([r*side,.089,0],[r*.56*side,.908,0],.012,brass,foil)
   return arm.fix(core,material)
  }
  limbs.push({s,hand:claw.fix(core,material),upper:link(.082),fore:link(.064),elbow:new Plate().oval(0,0,0,.077,.077,.077,brass,foil).fix(core,material)})
 }
 body.fix(core,material)
 const inverse=new T.Quaternion()
 const a=new T.Vector3(),v=new T.Vector3(),b=new T.Vector3(),m=new T.Vector3(),up=new T.Vector3(0,1,0)
 function lengthen(mesh:T.Mesh,from:T.Vector3,to:T.Vector3){
  v.subVectors(to,from);mesh.scale.y=v.length()
  mesh.quaternion.setFromUnitVectors(up,v.normalize());mesh.position.copy(from)
 }
 return (seconds:number,t:number,quiet:boolean,camera:T.Vector3)=>{
  const climb=smooth(t,.346,.602)
  const lean=smooth(t,.544,.728)
  const machine=quiet?0:1
  const now=quiet?0:seconds
  core.position.y=-1.52+3.263*climb
  rod.scale.y=3.3+core.position.y-1.024
  head.position.z=.044+lean*.089
  // The mast faces world +X. Track the camera through the final dolly,
  // including the extra stand-off and higher eyeline on narrow screens.
  const forward=Math.max(.15,camera.x-base.position.x-head.position.z)
  const side=camera.z-base.position.z
  const yaw=T.MathUtils.clamp(Math.atan2(-side,forward),-1,1)
  const pitch=T.MathUtils.clamp(Math.atan2(core.position.y+head.position.y+.029-camera.y,Math.hypot(forward,side)),-.34,.3)
  const lock=smooth(t,.48,.626)
  head.rotation.set(pitch*lock,.38*(1-lock)+yaw*lock,.073-.236*smooth(t,.58,.699)+.127*smooth(t,.736,.766),'YXZ')
  const bite=smooth(t,.584,.705)
  const catchUp=smooth(t,.714,.742)
  const shock=machine*sin(PI*smooth(t,.704,.741))
  jaw.position.set(0,-.108,.073)
  jaw.rotation.set(.295*bite-.09*catchUp+.024*shock+.006*machine*sin(13*now),-.023*bite,.026*bite,'XYZ')
  // Resolve the camera in the head's own space after the snap. Aim both
  // rigid sensors at that point, accounting for the roll and handheld framing.
  v.set(-side,camera.y-core.position.y-head.position.y,forward)
  v.applyQuaternion(inverse.copy(head.quaternion).invert())
  const focus=smooth(t,.513,.581)
  const scan=machine*(smooth(t,.67,.68)-smooth(t,.702,.716))
  for(const {eye,lid,y,s} of lenses){
   const dx=v.x-eye.position.x,dy=v.y-y,dz=Math.max(.21,v.z-eye.position.z)
   const inward=T.MathUtils.clamp(Math.atan2(dx,dz),-.32,.32)
   const blink=machine*sin(PI*smooth(t-.003*s,.63,.663))
   eye.rotation.set(-T.MathUtils.clamp(Math.atan2(dy,Math.hypot(dx,dz)),-.25,.25)*focus-.036*scan,
    .28*(1-focus)+inward*focus+.078*scan,.036*s*shock,'YXZ')
   lid.position.y=y-.067*blink-.009*bite+.005*s*catchUp
  }
  for(const {s,upper,fore,elbow,hand} of limbs){
   const grab=smooth(t,.423+.028*s,.585+.033*s)
   a.set(s*.357,-.65,0)
   // Reach over the cyan rail, then settle the fingertips on its far edge.
   const slide=smooth(t,.556+.009*s,.64+.009*s)
   const hover=smooth(t,.53+.009*s,.577+.009*s)*(1-smooth(t,.64+.009*s,.684+.009*s))
   b.set(s*(.444+.067*grab),-.756+.093*grab+.174*hover,.22+.226*grab+.224*slide)
   hand.rotation.x=-.19*(1-slide)
   m.set(s*(.574+.031*sin(now)*machine*(1-grab)),-.995,.214)
   lengthen(upper,a,m);lengthen(fore,m,b)
   elbow.position.copy(m);hand.position.copy(b)
  }
 }
}
