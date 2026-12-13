import * as T from 'three'
import {Plate,brass,bone,steel,soot,matte,foil,lamp,optic} from './club-print'

const {PI,cos,sin}=Math
const black=0x080412, red=0x9b192a, enamel=0xe6c6a6
const smooth=T.MathUtils.smoothstep
const group=(root:T.Object3D,x=0,y=0,z=0)=>{
 const obj=new T.Group();root.add(obj);obj.position.set(x,y,z);return obj
}
const lip=(x:number)=>-.143-.098*(x/.178)**2
const cheek=(x:number)=>.248-.079*(x/.2)**2

// A gantry-mounted automaton. The rail is fixed in world space. An inboard
// carriage carries the rib cage while the fingers move onto the illuminated rail.
export function witness(parent:T.Group,material:T.Material,high:boolean){
 const base=group(parent,-2.36,0,-15.86);base.rotation.y=PI/2
 const core=group(base),head=group(core,0,.03,.044)
 const drum=new Plate(),body=new Plate(),plate=new Plate(),mouth=new Plate(),lenses:T.Mesh[]=[]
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
 // The pale shell narrows towards a separately suspended mechanical jaw.
 plate.shell([[-.31,.065,.044,.062],[-.232,.189,.151,.02],[-.11,.259,.196,.026],[.036,.283,.229,.013],[.189,.278,.235],[.305,.213,.197,-.017],[.364,.135,.11,-.021],[.389,.015,.013]],enamel,matte,n)
 plate.oval(0,.084,-.116,.267,.3,.203,soot,foil,n)
 plate.cable([[0,.118,.254],[0,.191,.241],[0,.265,.217],[0,.338,.138],[0,.391,-.02],[0,.327,-.166]],.006,black)
 for(let i=-1;i<=1;i++)plate.box(i*.028,.247,.228-Math.abs(i)*.003,.009,.067,.007,brass,foil)
 plate.put(new T.TorusGeometry(.051,.007,6,n),brass,foil,0,.244,.22,-.38)
 plate.oval(0,-.032,.235,.034,.078,.042,soot,foil)
 for(const s of [-1,1]){
  const x=s*.127
  // Recesses with concentric optical rings and independently aimed irises.
  plate.oval(x,.029,.204,.128,.116,.065,black,matte,n)
  plate.hoop(x,.028,.25,.083,.012,steel,foil,0,0,n)
  plate.hoop(x,.028,.255,.073,.004,brass,foil,0,0,n)
  const eye=new Plate()
  eye.oval(0,0,0,.071,.071,.043,black,foil,16)
  eye.hoop(0,0,.033,.048,.003,red,optic,0,0,n)
  eye.hoop(0,0,.041,.034,.005,red,optic,0,0,n)
  eye.oval(0,0,.043,.028,.028,.008,black,matte)
  eye.oval(-.021,.019,.054,.006,.006,.004,0xfffcdd,lamp)
  for(let i=0;i<12;i++){
   const a=i/6*PI
   eye.box(.059*cos(a),.059*sin(a),.032,.011,.004,.005,brass,foil,a)
  }
  lenses.push(eye.fix(head,material,x,.025,.253))
  plate.cable([[s*.016,.074,.261],[s*.086,.142,.248],[s*.17,.165,.209],[s*.248,.132,.132]],.023,bone,matte)
  plate.cable([[s*.021,.091,.26],[s*.088,.16,.245],[s*.185,.18,.197],[s*.255,.131,.132]],.007,brass,foil)
  plate.cable([[s*.099,-.064,.227],[s*.142,-.12,.204],[s*.156,-.154,.187],[s*.187,-.16,.154]],.009,red)
  plate.cable([[s*.245,.003,.151],[s*.246,-.05,.133],[s*.22,-.105,.153],[s*.201,-.16,.13],[s*.189,-.184,.114]],.022,brass,foil)
  for(let j=0;j<3;j++){
   plate.oval(s*(.055+.039*j),-.095-.011*j,.225-.017*j,.012,.012,.012,black)
   plate.hoop(s*(.27+.014*j),.043,-.021,.12-.026*j,.021,j===1?brass:soot,foil,0,PI/2,n)
  }
  plate.tube([s*.242,.043,-.021],[s*.313,.043,-.021],.064,steel,foil,.061,12)
  plate.hoop(s*.313,.043,-.021,.043,.009,red,optic,0,PI/2,n)
  for(let j=0;j<4;j++){
   const r=.291+j*.017
   plate.cable([[s*.224,.12-j*.023,-.082],[s*r,.165,-.168],[s*r,.021,-.228],[s*r,-.218-j*.024,-.201],[s*.166,-.417,-.127],[s*.064,-.434,0]],.014,j===1?red:soot,foil,high?21:10)
  }
  plate.tube([s*.242,-.053,.048],[s*.139,-.308,.099],.023,soot,foil,.021)
  plate.tube([s*.139,-.308,.099],[s*.115,-.37,.124],.018,brass,foil)
  plate.oval(s*.219,-.104,.097,.038,.038,.036,steel,foil)
  plate.box(s*.016,-.097,.256,.013,.024,.021,black,matte,s*.16)
 }
 // Irregular ceramic fissures. Their depth follows the forehead's ellipsoid.
 plate.cable([[.085,.357,.076],[.101,.3,.156],[.081,.268,.181],[.1,.238,.186],[.072,.171,.229]],.0033,black)
 plate.cable([[-.231,.219,.095],[-.174,.214,.175],[-.19,.176,.173],[-.173,.169,.192]],.0036,black)
 // Inverted smile. Each of the 13 pairs of enamel teeth follows the arch.
 const top:number[][]=[],bottom:number[][]=[]
 for(let i=-6;i<=6;i++){
  const x=i*.027,y=lip(x),z=cheek(x),a=-x*3.1
  const gap=.0015*((i*i)%5)
  top.push([x,y+.005,z]);bottom.push([x,y-.068,z])
  plate.box(x,y-.05,z-.025,.032,.124,.05,black,matte,a)
  plate.box(x,y-.014,z,.024,.035-gap,.019,i%3?bone:brass,foil,a)
  mouth.box(x,y-.052,z,.023,.032+gap,.021,i%4?bone:steel,matte,a)
 }
 plate.cable(top,.011,red,matte)
 mouth.cable(bottom,.013,red,matte)
 mouth.shell([[-.364,.044,.04,.113],[-.343,.116,.08,.113],[-.278,.16,.104,.116],[-.242,.134,.075,.142],[-.22,.045,.046,.169]],bone,matte,n)
 for(let j=-2;j<=2;j++)mouth.box(j*.029,-.285,.224-.004*j*j,.012,.075-.007*j*j,.018,soot)
 const jaw=mouth.fix(head,material)
 plate.fix(head,material)
 const limbs:{s:number,hand:T.Mesh,upper:T.Mesh,fore:T.Mesh,elbow:T.Mesh}[]=[]
 for(const s of [-1,1]){
  body.oval(s*.35,-.65,0,.135,.141,.161,brass,foil,14)
  body.hoop(s*.417,-.65,0,.131,.014,steel,foil,0,PI/2)
  body.cable([[s*.23,-.76,-.132],[s*.31,-1.174,-.118],[s*.16,-1.427,-.132],[s*.076,-1.11,-.023]],.035,red,foil)
  const claw=new Plate()
  claw.oval(0,.036,-.02,.121,.064,.084,steel,foil)
  for(let j=-2;j<=1;j++){
   const x=(j+.5)*.056
   const len=.054+.023*cos(j)
   claw.tube([x,.061,-.053],[x,.063,.042],.024,brass,foil)
   claw.oval(x,.063,.042,.026,.026,.026,soot)
   claw.tube([x,.062,.047],[x,-len,.064],.021,bone,matte,.013)
   claw.tube([x,-len,.064],[x,-len-.036,.028],.014,soot,foil,.006)
  }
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
  jaw.position.y=-bite*.059+.019*smooth(t,.714,.742)+.002*machine*sin(13*now)
  jaw.rotation.x=-bite*.046
  lenses.forEach((g,i)=>{
   g.rotation.y=(i?-.1:.1)+.27*(1-smooth(t,.513,.581))
   g.rotation.x=.021
   g.rotation.z=machine*(i?1:-1)*.52*sin(now*1.36)
   g.scale.y=1-machine*.94*sin(PI*smooth(t,.63,.663))
  })
  for(const {s,upper,fore,elbow,hand} of limbs){
   const grab=smooth(t,.423+.028*s,.585+.033*s)
   a.set(s*.357,-.65,0)
   b.set(s*(.444+.067*grab),-.756+.093*grab,.22+.45*grab)
   m.set(s*(.574+.031*sin(now)*machine*(1-grab)),-.995,.214)
   lengthen(upper,a,m);lengthen(fore,m,b)
   elbow.position.copy(m);hand.position.copy(b)
  }
 }
}
