import * as T from 'three'
import {group,mesh,pigment,neon,shape,flare,line,ease,limit,V,random,tau,put,ship} from './orbit'
const {cos,sin}=Math
import type {visitors} from './visitors'
import type {Expression} from './performance'
export function assembly(parent:T.Group,high:boolean,model:Awaited<ReturnType<typeof visitors>>){
 const dj=model.actor(parent,0xbeb9ba,false,.86);dj.g.position.set(0,.06,-9.6)
 const dancers=model.dancers(parent,high)
 const rack=group(parent,0,1.22,-9.62),brass=pigment(0xb0753f,.62,.22),onyx=pigment(0x172327,.25,.32)
 const aqua=neon(0x5bffe7),fire=neon(0xff782f)
 const panels=[-1,1].map(s=>{
  const deck=group(rack,s*1.04,0,0)
  shape(deck,onyx,0,0,0,2,.29,1.65,true)
  const disc=mesh(deck,new T.CylinderGeometry(.61,.65,.131,54),brass,0,.19,0)
  mesh(disc,new T.CylinderGeometry(.49,.51,.151,54),onyx)
  for(let j=0;j<16;j++)shape(disc,j%4?fire:aqua,.445*cos(j*tau/16),.087,.445*sin(j*tau/16),.066,.022,.037,true).rotation.y=-j*tau/16
  for(let j=0;j<9;j++)shape(deck,j%3?fire:aqua,s*.836,.18,-.642+.158*j,.122,.066,.094,true)
  for(let j=0;j<7;j++)line(deck,j%2?aqua:brass,.019,[[0,0,.26],[s*.86,-.65,.43],[s*.63,-1.16,j*.07]],8)
  return {deck,disc,s}
 })
 function dance(t:number,k:number,beat:number,reduced:boolean,face?:Expression){
  dj.animate(t,0,face);dj.g.scale.set(1+.12*k,1-.21*k,1)
  dj.g.position.y=.09+.13*k;dj.g.rotation.y=tau*k
  for(const {arm,elbow,hand,s} of dj.limbs){
   arm.rotation.z+=s*k*.94
   elbow.rotation.x-=.65*k
   hand.rotation.x-=.46*k
   hand.rotation.y+=s*.42*k
  }
  rack.visible=k>.01;rack.scale.set(Math.max(.02,k),Math.max(.02,k),Math.max(.02,k))
  for(const {deck,disc,s} of panels){
   deck.rotation.z=s*(1-k)*1.51;deck.rotation.x=.37;disc.rotation.y=t*3*s
   deck.position.y=.17*beat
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
