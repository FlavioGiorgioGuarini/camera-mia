import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from '../base'
import {consoleReach} from './night-reach'
import {group,mesh,pigment,neon,flare,ease,V,random,tau,put,ship} from './orbit'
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
  hull.position.set(2.75*sin(t*.71),3.62+.14*sin(t*1.57),-2.83+.31*cos(t*.71))
  hull.rotation.x=-.24
  hull.rotation.z=-.064*cos(t*.71)
  rotor.rotation.y=t*.33
  const charge=ease(phase,.42,1)
  core.material.opacity=.48+.34*charge
  light.intensity=10+charge*9
 }}
}
// Private study from the supplied model. Keep this variant outside the public tree.
function grip(limb:Parameters<typeof consoleReach>[0],desk:T.Group){
 const {hand,s}=limb,reach=consoleReach(limb,desk)
 const basis=new T.Matrix4(),rotation=new T.Quaternion(),x=V(),y=V(),z=V()
 return (cue:number,k:number)=>{
  const weight=ease(k,.89,1)
  if(weight<=0)return
  const vinyl=s<0
  reach(s*(vinyl?.59+.052*cue:.635+.048*cue),vinyl?1.526:1.442,
   vinyl?-.302+.108*cue:-.275+.062*cue,weight)
  hand.parent!.updateWorldMatrix(true,false)
  basis.copy(hand.parent!.matrixWorld).invert().multiply(desk.matrixWorld)
  y.set(-s*.76,.052,-.65).transformDirection(basis)
  x.set(0,s,0).transformDirection(basis)
  z.crossVectors(x,y).normalize();x.crossVectors(y,z)
  rotation.setFromRotationMatrix(basis.makeBasis(x,y,z))
  hand.quaternion.slerp(rotation,weight)
 }
}

function signals(desk:T.Group){
 const lights=new T.InstancedMesh(new T.BoxGeometry(),neon(0xffffff),72)
 const marker=new T.Object3D(),idle=new T.Color(0x102529),live=new T.Color(0x6fffba),hot=new T.Color(0xff904d)
 desk.add(lights)
 for(let channel=0;channel<4;channel++){
  for(let i=0;i<18;i++){
   const j=channel*18+i
   if(channel<2){
    marker.position.set((i-8.5)*.0113,1.411,.392+channel*.014)
    marker.scale.set(.008,.003,.009)
   }else{
    const x=(channel-2.5)*.057,z=(i-8.5)*.0106
    marker.position.set(.995+.97*x+.241*z,1.376,.188-.241*x+.97*z)
    marker.scale.set(.022,.003,.008)
    marker.rotation.y=.244
   }
   marker.updateMatrix();lights.setMatrixAt(j,marker.matrix)
  }
 }
 return (t:number,beat:number)=>{
  for(let i=0;i<72;i++){
   const j=i%18,level=7+22*beat+3*sin(3*t+1.4*Math.floor(i/18))
   lights.setColorAt(i,j>=level?idle:j>13?hot:live)
  }
  lights.instanceColor!.needsUpdate=true
 }
}

export async function assembly(parent:T.Group,high:boolean,model:Awaited<ReturnType<typeof visitors>>){
 const booth=await new GLTFLoader().loadAsync(base+'orbit/booth106.glb').then(g=>g.scene).catch(()=>undefined)
 if(!booth){
  const crowd=model.dancers(parent,high)
  return (t:number,_k:number,_beat:number,reduced:boolean)=>crowd(t,reduced)
 }
 const rack=booth
 const spindle=rack.getObjectByName('Spindle')!
 const dj=model.actor(parent,0xbeb9ba,false,.86);dj.g.position.set(0,.06,-9.6)
 const dancers=model.dancers(parent,high)
 rack.position.set(0,0,-8.97);parent.add(rack)
 const meter=signals(rack),hands=dj.limbs.map(limb=>grip(limb,rack))
 function dance(t:number,k:number,beat:number,reduced:boolean,face?:Expression){
  const time=reduced?0:t
  dj.animate(time,0,face);dj.g.scale.set(1+.12*k,1-.21*k,1)
  dj.g.position.y=.09+.13*k;dj.g.rotation.y=reduced?0:tau*k
  for(const {arm,elbow,hand,s} of dj.limbs){
   arm.rotation.z+=s*k*.94
   elbow.rotation.x-=.65*k
   hand.rotation.x-=.46*k
   hand.rotation.y+=s*.42*k
  }
  rack.visible=k>.01;rack.scale.setScalar(Math.max(.02,k))
  if(rack.visible){
   const cue=.5+.5*sin(time*1.73-.78)
   spindle.rotation.y=-time*tau*33.333/60+1.45*ease(cue,.63,.94)
   meter(time,reduced?0:beat)
   hands[0](cue,k)
   hands[1](.5+.5*sin(time*2.7+.61),k)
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
