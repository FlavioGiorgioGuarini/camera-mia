import * as T from 'three'
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js'
import {consoleReach} from './night-reach'
import {group,mesh,pigment,neon,shape,flare,line,ease,limit,V,random,tau,put,ship} from './orbit'
const {cos,sin}=Math
import type {visitors} from './visitors'
import type {Expression} from './performance'

// Separate from the distant transit ship. Dimensions in court metres, with
// the emitter at the local origin so the beam tracks the moving aperture.
export function interceptor(parent:T.Group,high:boolean){
 const hull=group(parent),rotor=group(hull),iridium=pigment(0x697683,.61,.32)
 const graphite=pigment(0x263344,.47,.29),rim=pigment(0xc3966a,.67,.26)
 const ion=neon(0x8afce6),coils=neon(0xfaa563),segments=high?128:72
 function turn(owner:T.Group,material:T.Material,profile:number[][],count=1,gap=0){
  const section=profile.map(([x,y])=>new T.Vector2(x,y))
  const geometry=new T.LatheGeometry(section,Math.ceil(segments/count),0,tau/count-gap)
  if(count===1)return mesh(owner,geometry,material)
  const row=new T.InstancedMesh(geometry,material,count)
  for(let i=0;i<count;i++)row.setMatrixAt(i,new T.Matrix4().makeRotationY(tau*i/count))
  owner.add(row);return row
 }
 turn(hull,graphite,[[0,.03],[.32,.06],[.72,.23],[1.26,.34],[1.98,.49],[2.46,.65],[2.46,.79],[1.4,.91],[1.1,1],[.7,1.32],[.36,1.41],[0,1.44]])
 turn(hull,iridium,[[.25,.04],[.36,.026],[.39,.12],[.5,.15],[.65,.24],[.79,.24],[.87,.31]],16,.033)
 turn(rotor,iridium,[[.84,.26],[.94,.21],[1.15,.22],[1.22,.28],[1.65,.33],[1.92,.41],[2.21,.43],[2.55,.61],[2.57,.65],[2.41,.7]],24,.018)
 turn(rotor,rim,[[1.31,.282],[1.54,.303],[1.55,.35]],48,.019)
 turn(hull,iridium,[[2.44,.72],[2.57,.79],[2.51,.85],[1.81,1.03],[1.39,1.08],[1.15,1.19],[.94,1.17]],12,.012)
 turn(hull,coils,[[.72,1.25],[.8,1.31],[.67,1.37]],24,.052)
 turn(rotor,coils,[[2.08,.41],[2.18,.414],[2.18,.47]],64,.048)
 turn(hull,ion,[[2.464,.66],[2.464,.745]],32,.036)
 turn(hull,ion,[[.57,.17],[.68,.22]],16,.051)
 turn(hull,ion,[[0,0],[.22,.01],[.23,.08]])
 const core=flare(hull,0x53ffdc,0,-.04,0,2.4)
 const light=put(hull,new T.PointLight(0x80e8ff,11,6),0,-.76,0)
 return {hull,fly(time:number,phase:number,still:boolean){
  const t=still?0:time
  hull.position.set(2.94*sin(t*.71),4.98+.14*sin(t*1.57),-4.6+.41*cos(t*.71))
  hull.rotation.z=-.064*cos(t*.71)
  rotor.rotation.y=t*.33
  const charge=ease(phase,.42,1)
  core.material.opacity=.48+.34*charge
  light.intensity=10+charge*9
 }}
}
// Four strips between the two independent players, batched by finish.
function clubMixer(rack:T.Group){
 const top=group(rack,0,.19,0),cap=pigment(0x899097,.55,.31)
 const graphite=pigment(0x121921,.33,.41),rubber=pigment(0x202830,.14,.56)
 const off=new T.Color(0x153439),on=new T.Color(0x63ffe4),hot=new T.Color(0xff9f54)
 const cursor=new T.Object3D()
 function bank(g:T.BufferGeometry,m:T.Material,n:number){
  const inst=new T.InstancedMesh(g,m,n);top.add(inst)
  let i=0
  function add(x:number,y:number,z:number,a:number,b:number,c:number,angle=0){
   cursor.position.set(x,y,z);cursor.scale.set(a,b,c);cursor.rotation.set(0,0,angle)
   cursor.updateMatrix();inst.setMatrixAt(i++,cursor.matrix)
  }
  return {inst,add}
 }
 const bar=bank(new T.BoxGeometry(),graphite,8)
 const knobs=bank(new T.CylinderGeometry(.8,1,1,12),rubber,20)
 const faders=bank(new T.BoxGeometry(),cap,5)
 const light=bank(new T.BoxGeometry(),neon(0xffffff),48)
 bar.add(0,0,0,.78,.14,1.52)
 for(let i=0;i<4;i++){
  const x=(i-1.5)*.168
  for(let k=0;k<5;k++)knobs.add(x,.132,-.617+k*.143,.047,.119,.047)
  bar.add(x,.078,.253,.023,.02,.428)
  faders.add(x,.114,.125+.076*(i%3),.109,.064,.061)
  for(let j=0;j<12;j++)light.add(x+.068,.081,.43-.036*j,.026,.014,.021)
 }
 bar.add(0,.084,.61,.58,.022,.021)
 faders.add(-.073,.122,.61,.058,.068,.134)
 for(const s of [-1,1])bar.add(.376*s,.073,0,.024,.044,1.52)
 return (t:number,beat:number)=>{
  for(let i=0;i<48;i++){
   const j=i%12,level=4.5+beat*19+2.2*sin(3*t+Math.floor(i/12)*1.76)
   light.inst.setColorAt(i,j>=level?off:j>8?hot:on)
  }
  light.inst.instanceColor!.needsUpdate=true
 }
}
export function assembly(parent:T.Group,high:boolean,model:Awaited<ReturnType<typeof visitors>>){
 const dj=model.actor(parent,0xbeb9ba,false,.86);dj.g.position.set(0,.06,-9.6)
 const dancers=model.dancers(parent,high)
 const rack=group(parent,0,1.22,-9.62),brass=pigment(0xb0753f,.62,.22),onyx=pigment(0x172327,.25,.32)
 const aqua=new T.Color(0x5bffe7),ice=new T.Color(0xc3ebee),rose=new T.Color(0xf96988)
 const tmp=new T.Object3D(),color=new T.Color()
 const meter=clubMixer(rack)
 const panels=dj.limbs.map(limb=>{
  const {s}=limb
  const deck=group(rack,s*1.04,0,0)
  shape(deck,onyx,0,0,0,2,.29,1.65,true)
  const disc=mesh(deck,new T.CylinderGeometry(.61,.65,.131,54),brass,0,.19,0)
  mesh(disc,new T.CylinderGeometry(.49,.51,.151,54),onyx)
  const lamps=new T.InstancedMesh(new T.BoxGeometry(),neon(0xffffff),49)
  lamps.instanceMatrix.setUsage(T.DynamicDrawUsage);deck.add(lamps)
  function led(i:number,c:T.Color,x:number,y:number,z:number,a:number,b:number,d:number,angle=0){
   tmp.position.set(x,y,z);tmp.rotation.set(0,angle,0);tmp.scale.set(a,b,d)
   tmp.updateMatrix();lamps.setMatrixAt(i,tmp.matrix);lamps.setColorAt(i,c)
  }
  for(let j=0;j<9;j++)led(16+j,aqua,s*.836,.18,-.642+.158*j,.122,.066,.094)
  // Braided, tapered sight line from the central harness into each platter.
  const cables=Array.from({length:7},(_,j)=>{
   const path=new T.CatmullRomCurve3([
    V(-s*.97,.34,.026*j),V(-s*.79,.09,.13+.033*j),V(-s*.65,-.31,.16+.043*j),
    V(-s*.24+.034*j,-.45,.4),V(-s*.18+.035*j,-.08,.22)
   ])
   return new T.TubeGeometry(path,high?13:8,.013,high?6:4,false)
  })
  mesh(deck,mergeGeometries(cables),brass)
  cables.forEach(g=>g.dispose())
  const reach=consoleReach(limb,deck)
  function play(t:number,k:number,beat:number,reduced:boolean){
   const gain=reduced?0:1,travel=t*gain
   deck.rotation.z=s*(1-k)*1.51;deck.rotation.x=.37
   deck.position.y=.065*beat*gain
   const cue=.5+.5*sin(travel*1.73+s*.78)
   const detent=ease(cue,.63,.94)
   const spin=travel*3*s-.74*s*detent
   disc.rotation.y=spin
   for(let j=0;j<16;j++){
    const a=j*tau/16-spin
    color.copy(j%4?rose:ice).multiplyScalar(j%4?.44:.81)
    led(j,color,.445*cos(a),.28,.445*sin(a),.066,.021,.037,-a)
   }
   for(let j=0;j<9;j++){
    const mix=1-ease(Math.abs(j-cue*8),0,1.35)
    lamps.setColorAt(16+j,color.copy(j%3?aqua:rose).multiplyScalar(.22+.64*mix))
   }
   // Two opposed banks show the actual beat supplied by the chapter mixer.
   for(let j=0;j<24;j++){
    const h=.025+.042*(.5+.5*cos(j*2.35+travel*4))+.126*beat*gain
    led(25+j,j<18?aqua:rose,(j-11.5)*.053,.168,.72,.036,.032,h)
   }
   lamps.instanceMatrix.needsUpdate=true;lamps.instanceColor!.needsUpdate=true
   reach(-s*(.237+cue*.206),.33+.045*beat*gain,.234-.263*detent,ease(k,.89,1))
  }
  return play
 })
 function dance(t:number,k:number,beat:number,reduced:boolean,face?:Expression){
  dj.animate(reduced?0:t,0,face);dj.g.scale.set(1+.12*k,1-.21*k,1)
  dj.g.position.y=.09+.13*k;dj.g.rotation.y=reduced?0:tau*k
  for(const {arm,elbow,hand,s} of dj.limbs){
   arm.rotation.z+=s*k*.94
   elbow.rotation.x-=.65*k
   hand.rotation.x-=.46*k
   hand.rotation.y+=s*.42*k
  }
  rack.visible=k>.01;rack.scale.set(Math.max(.02,k),Math.max(.02,k),Math.max(.02,k))
  if(rack.visible){
   meter(reduced?0:t,reduced?0:beat)
   for(const play of panels)play(t,k,beat,reduced)
  }
  dancers(t,reduced)
 }
 return dance
}
export function nebula(root:T.Group,high:boolean){
 const p=group(root),v:number[]=[],color:number[]=[],rand=random(844)
 for(let i=0;i<(high?11000:5400);i++){
  const u=rand(),a=u*18+tau*(i%3)/3,r=3+u*50,width=rand()*rand()*11
  v.push(cos(a)*r+width,sin(a)*r*.48+width*.91+sin(u*14)*6,rand()*13)
  color.push(.15+u*.74,.093+rand()*.36,1-u*.68)
 }
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(v,3));geo.setAttribute('color',new T.Float32BufferAttribute(color,3))
 const stars=put(p,new T.Points(geo,new T.PointsMaterial({vertexColors:true,transparent:true,opacity:.34,blending:T.AdditiveBlending,size:.35,depthWrite:false})))
 stars.rotation.z=.36
 const cloud=flare(p,0xb341ff,0,0,0,140,.67),nova=flare(p,0xffdb9c,0,0,15,14,.91)
 const blast=mesh(p,new T.TorusGeometry(1,.024,7,100),neon(0xffaa71))
 blast.rotation.x=1.21;blast.rotation.z=.63
 const ark=ship(root)
 return {p,tick:(t:number)=>{
  p.position.set(5,4,-72);stars.rotation.z=.36+t*.028
  const v=ease(t,1.36,5)
  nova.scale.set(5+69*v,6+31*v,1);blast.scale.setScalar(1+v*54)
  cloud.material.opacity=.57+v*.28;ark.position.set(20-20*ease(t,3,7),4,-26)
  ark.rotation.z=.92;ark.rotation.y=t*.74
 }}
}
