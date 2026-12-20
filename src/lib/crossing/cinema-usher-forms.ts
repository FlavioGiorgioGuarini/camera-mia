import * as T from 'three'
import {pivot,tau,studio,ink,noir,brass,edge,bone,wine} from './cinema-sculpt'
import type {World} from './api'
import type {DuelFrame} from './cinema-duel'

const {sin,cos,PI}=Math
const smooth=T.MathUtils.smoothstep
const rust=0x9d4827,iron=0x433941,steel=0xc6b7a3,patina=0x43736b

// Build only when the Controllore enters a fight. All moving parts are
// attached to the ordinary skeleton, including the blade in the free hand.
export function usherForms(art:ReturnType<typeof studio>,high:boolean,prefs:Pick<World,'mild'|'reduced'>,
 head:T.Group,wrist:T.Group,spine:T.Group,neck:T.Group){
 const {layer}=art
 const teeth=high?16:12
 const ring=(r:number,w:number,z:number,n=teeth)=>new T.TorusGeometry(r,w,high?5:4,n).translate(0,0,z)
 const rivet=(x:number,y:number,z:number,r=.022)=>new T.CylinderGeometry(r*.78,r,.032,6).rotateX(PI/2).translate(x,y,z)
 // Faceted blades with a honed edge. Coordinates follow the local XY plane.
 function blade(parent:ReturnType<typeof layer>,a:number[],b:number[],tip:number[],depth:number,color:number){
  const g=new T.BufferGeometry()
  const x=(a[0]+b[0]+tip[0])/3,y=(a[1]+b[1]+tip[1])/3,z=(a[2]+b[2]+tip[2])/3
  g.setAttribute('position',new T.Float32BufferAttribute([...a,...b,...tip,x,y,z+depth,x,y,z-depth],3))
  g.setIndex([0,1,3,1,2,3,2,0,3,1,0,4,2,1,4,0,2,4])
  g.computeVertexNormals()
  parent.append(g,color)
 }

 // I. A ticket punch has grown around the muzzle and the left hand.
 const muzzle=pivot(head,0,-.068,.392),bridle=layer(muzzle,'wet')
 const shear=pivot(wrist,-.069,-.143,.113),cutter=layer(shear,'wet')
 for(const s of [-1,1]){
  bridle.sweep(iron,.046,[[s*.34,.087,-.049],[s*.282,-.064,.099],[s*.199,-.082,.27],[s*.098,-.047,.344]],.68,6)
  bridle.sweep(edge,.012,[[s*.355,.1,-.027],[s*.311,-.047,.113],[s*.226,-.064,.298],[s*.101,-.032,.366]],.79,6,4)
  bridle.append(rivet(s*.261,-.05,.225,.032),brass)
  blade(bridle,[s*.277,-.048,.19],[s*.171,-.062,.297],[s*.324,-.331,.164],.049,steel)
  blade(bridle,[s*.367,.036,.01],[s*.274,-.084,.093],[s*.563,.115,.045],.041,rust)
 }
 cutter.append(ring(.155,.039,.096),rust)
 cutter.append(rivet(0,0,.112,.084),brass)
 cutter.append(rivet(0,0,.136,.045),iron)
 cutter.sweep(iron,.069,[[0,0,0],[-.119,-.267,.034],[-.105,-.531,.067],[.045,-.711,.096]],.07,8)
 blade(cutter,[-.108,-.056,.059],[.102,-.106,.094],[-.11,-.52,.087],.041,steel)
 blade(cutter,[-.107,-.514,.067],[.011,-.275,.087],[.058,-.739,.103],.055,edge)
 for(let i=0;i<5;i++){
  const y=-.164-i*.078
  blade(cutter,[-.083,y,.069],[-.084,y-.1,.066],[-.246,y-.085,.089],.036,i%2?rust:brass)
 }
 bridle.finish();cutter.finish()

 // II. A second pupil behind a pair of articulated rib doors.
 const projector=pivot(spine,0,.706,.474),casework=layer(projector,'wet')
 const lens=pivot(projector,0,0,.101),iris=layer(lens,'lit')
 const ribs:T.Group[]=[]
 casework.mass(noir,0,0,-.052,.343,.337,.132)
 casework.append(ring(.305,.045,.009,24),rust)
 casework.append(ring(.251,.029,.063,24),brass)
 casework.append(ring(.226,.016,.088,24),steel)
 iris.mass(0xff5b19,0,0,0,.213,.213,.034)
 iris.mass(0xffd662,0,0,.017,.127,.148,.029)
 iris.mass(noir,0,0,.039,.044,.159,.014)
 iris.append(rivet(.036,.073,.049,.026),0xfffcca)
 for(let i=0;i<12;i++){
  const a=i*tau/12
  casework.append(rivet(.304*cos(a),.304*sin(a),.053),edge)
  blade(iris,[.216*cos(a),.216*sin(a),.02],[.216*cos(a+.44),.216*sin(a+.44),.02],
   [.151*cos(a+.1),.151*sin(a+.1),.035],.006,wine)
 }
 for(const s of [-1,1]){
  const gate=pivot(projector,s*.306,0,.054),rib=layer(gate,'wet')
  ribs.push(gate)
  for(let i=-1;i<=1;i++){
   const h=i*.174
   rib.sweep(i?patina:iron,.044,[[s*.217,h,.001-.25],[s*.119,h*1.36,-.024],[0,h,.024],[-s*.138,h*1.17,.071]],.65,6,5)
   blade(rib,[-s*.096,h+.053,.063],[-s*.112,h-.052,.061],[-s*.289,h*.781,.115],.028,bone)
   rib.append(rivet(0,h,.068,.035),brass)
  }
  rib.finish()
 }
 casework.finish();iris.finish()

 // III. Additional arms unfold from the epaulettes like the paired
 // scissors on a mechanical film splicer.
 const claws:{arm:T.Group;elbow:T.Group;glint:T.Group;s:number}[]=[]
 for(const s of [-1,1]){
  const arm=pivot(spine,s*.49,1.08,-.108),metal=layer(arm,'wet')
  const elbow=pivot(arm,0,.866,0),hook=layer(elbow,'wet')
  for(const k of [-1,1]){
   metal.sweep(k>0?rust:iron,.058,[[k*.098,0,0],[k*.127,.301,0],[k*.061,.826,0]],.62,5)
   metal.sweep(k>0?edge:steel,.017,[[k*.087,.018,.062],[k*.113,.319,.053],[k*.04,.793,.048]],.7,5,4)
  }
  for(let i=0;i<4;i++){
   const y=.188+i*.119
   metal.append(new T.BoxGeometry(.222-.018*i,.037,.087).translate(0,y,-.007),ink)
  }
  hook.append(ring(.142,.046,0),brass)
  hook.append(rivet(0,0,.036,.119),iron)
  hook.append(rivet(0,0,.07,.07),edge)
  hook.sweep(rust,.089,[[0,0,0],[s*.105,.301,0],[s*.047,.631,.012],[-s*.155,.861,.031]],.035,7)
  blade(hook,[-s*.091,.07,.026],[s*.142,.291,.052],[s*.031,.664,.046],.041,steel)
  blade(hook,[s*.104,.392,.03],[s*.061,.673,.044],[-s*.196,.922,.061],.044,edge)
  for(let i=0;i<4;i++){
   const y=.214+i*.111
   blade(hook,[0,y,.051],[s*.028,y+.134,.051],[-s*.14,y+.012,.066],.021,rust)
  }
  metal.finish();hook.finish()
  const glint=pivot(elbow),hot=layer(glint,'lit')
  hot.sweep(0xffdc9a,.031,[[s*.127,.299,.052],[s*.085,.647,.058],[-s*.196,.922,.065]],.08,5)
  hot.append(ring(.107,.017,.089),0xff9857)
  hot.finish()
  claws.push({arm,elbow,glint,s})
 }

 // IV. A toothed reel turns behind the head. A ring of exposed film
 // perforations remains readable even when the hall is barely lit.
 const reel=pivot(neck,0,-.035,-.476),wheel=layer(reel,'wet'),film=layer(reel,'lit')
 wheel.append(ring(.976,.066,0,40),rust)
 wheel.append(ring(.833,.046,.017,40),patina)
 wheel.append(ring(.779,.018,.024,40),edge)
 for(let i=0;i<32;i++){
  const a=tau*i/32
  const p=(r:number,angle:number,z:number)=>[r*cos(angle),r*sin(angle),z]
  film.append(new T.BoxGeometry(.089,.043,.039).rotateZ(a).translate(.903*cos(a),.903*sin(a),.029),i%4?0xbb3b14:0xffc475)
  blade(wheel,p(.974,a,.014),p(1.002,a+.181,.014),p(i%4?1.119:1.291,a+.23,.021),.041,i%4?steel:brass)
  if(i%4===0){
   wheel.append(new T.BoxGeometry(.59,.099,.098).rotateZ(a).translate(.563*cos(a),.563*sin(a),0),iron)
   wheel.append(rivet(.834*cos(a),.834*sin(a),.063,.048),brass)
  }
 }
 wheel.finish();film.finish()
 // Cast a physical shutter from the active lens or reel. Keep it separate
 // from the eye used in the corridor and batch the vanes into one draw.
 const root=spine.parent!
 const disc=pivot(root),shutter=layer(disc,'lit')
 shutter.append(ring(.93,.018,0,40),0xff8a49)
 shutter.append(ring(.77,.009,0,40),0xffdda4)
 for(let i=0;i<16;i++){
  const a=i*tau/16
  const v=(r:number,t:number)=>[r*cos(a+t),r*sin(a+t),0]
  blade(shutter,v(.94,0),v(.94,.24),v(i%4?1.09:1.26,.39),.035,i%4?0xdd4721:0xffcf81)
  shutter.append(new T.BoxGeometry(.046,.13,.027).rotateZ(a).translate(.85*cos(a),.85*sin(a),.01),0xffc96a)
 }
 shutter.finish()
 function project(f:DuelFrame,motion:number,range:number){
  const wheel=f.weapon==='reel'
  if((!wheel&&f.weapon!=='iris')||!(f.phase==='wind'||f.phase==='strike'))return
  const casting=f.phase==='strike',u=f.fraction
  const charge=casting?1:smooth(u,0,.92)
  const launch=casting?smooth(u,0,.62):0
  const retract=casting?smooth(u,.61,1):0
  const reflected=f.success&&!f.expected
  const travel=motion*launch*(reflected?1-retract:1)
  disc.visible=charge>.01&&retract<1
  const source=wheel?reel:lens
  root.worldToLocal(source.getWorldPosition(disc.position))
  disc.position.z+=.13
  disc.position.z+=(Math.max(1.6,range*.62)-disc.position.z)*travel
  disc.position.y+=(1.86-disc.position.y)*travel
  disc.position.x-=f.expected*travel*.97
  disc.rotation.set(.19*f.expected*travel,.34*f.expected*travel,
   motion*(wheel?-1:1)*(2.2*charge+3.1*travel))
  const size=wheel?1.03+.09*charge:.23+.23*charge+.23*travel
  disc.scale.setScalar(Math.max(.001,size*(wheel?1:charge)*(1-retract)))
 }
 const nodes=[muzzle,shear,projector,...claws.map(c=>c.arm),reel,disc]
 function hide(){for(const node of nodes)node.visible=false}
 hide()
 function pose(stage:number,t:number,reveal:number,draw:number,cut:number,hit:number,fall:number,fight?:DuelFrame,range=4){
  const motion=prefs.reduced?0:prefs.mild?.42:1
  const beat=sin(t*2.7)*motion
  const open=(index:number)=>stage>index?1:stage===index?smooth(reveal,.04,.89):0
  const mount=(node:T.Group,n:number)=>{
   node.visible=n>.001
   node.scale.setScalar(Math.max(n,.001))
  }
  const first=open(1),second=open(2),third=open(3),fourth=open(4)
  mount(muzzle,first);mount(shear,first)
  muzzle.rotation.x=motion*(1-first)*.8-.35*draw+.29*cut
  shear.rotation.z=motion*(1-first)*1.74+.28*beat+.22*draw-.51*cut
  mount(projector,second)
  lens.rotation.z=motion*(.13*sin(t*1.47)+.4*(1-second))+.58*draw-.71*cut
  lens.scale.set(.84+.11*beat+.23*draw,Math.max(.022,1-fall-.68*hit),1)
  for(let i=0;i<2;i++)ribs[i].rotation.y=(i?1:-1)*(.73*second+.23*beat+.72*draw-.42*cut-.86*fall)
  for(const {arm,elbow,glint,s} of claws){
   const extension=smooth(third,s>0?.23:0,s>0?1:.77)
   mount(arm,extension)
   const folded=(1-extension)*motion
   arm.rotation.set(.21-.52*folded-.44*draw+1.02*cut,.073*beat,
    -s*(.79+folded+.11*s*beat-.24*draw+.46*hit+1.26*fall),'ZXY')
   elbow.rotation.set(.51+.23*draw+.53*cut,0,-s*(1.36+.78*folded-.77*draw-.51*cut+.058*beat))
   const active=fight?.weapon==='claw'&&s===-fight.expected
   glint.visible=!!active
   if(active){
    // Load outside the ears before shearing back across the silhouette.
    arm.rotation.z+=s*(-.46*draw+.47*cut)
    arm.rotation.x+=.62*draw
    elbow.rotation.x+=.34*draw+.37*cut
   }
  }
  mount(reel,fourth*(1-.64*fall))
  reel.rotation.z=motion*(t*.32+.98*(1-fourth)+.22*hit)+.12*draw-.53*cut
  reel.rotation.x=.21*draw-.29*cut+.67*fall
  disc.visible=false
  if(fight)project(fight,motion,range)
 }
 return {pose,hide}
}
