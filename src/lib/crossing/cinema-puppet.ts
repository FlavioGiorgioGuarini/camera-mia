import * as T from 'three'
import type {Batch} from './cinema-sets'
import {spool} from './cinema-spool'
import {mask} from './cinema-masks'

const {sin,cos,PI}=Math
const black=0x140e20,ink=0x26142a,cream=0xffefcd,gold=0xfebc5f,teal=0x45fff2
const TAU=2*PI
// Stage space. The film winder is on the outside, the signalling hand on
// the screen side. All gears and steps close on the eight second cut.
export function puppet(b:Batch,high:boolean){
 const head=new T.Object3D(),coat=new T.Object3D()
 const upper=new T.Vector3(),lower=new T.Vector3(),joint=new T.Vector3()
 const direction=new T.Vector3(),bend=new T.Vector3()
 function arm(x:number,y:number,z:number,X:number,Y:number,Z:number,d:number,t:number,trim:number){
  upper.set(x,y,z);lower.set(X,Y,Z)
  direction.subVectors(lower,upper)
  const length=direction.length()
  direction.normalize()
  // Elbow slides around the shoulder-to-hand axis. Keep the elbow below
  // the crank even when the wrist comes past twelve o'clock.
  bend.set(d*.61,-1,-.38)
  bend.addScaledVector(direction,-bend.dot(direction)).normalize()
  joint.lerpVectors(upper,lower,.5).addScaledVector(bend,Math.sqrt(Math.max(.004,.34**2-length*length*.25)))
  const {x:a,y:c,z:e}=joint
  b.bar(ink,.079,x,y,z,a,c,e)
  b.put(2,black,a,c,e,.082,.085,.082)
  b.put(3,trim,a,c,e+.074,.031,.031,.011)
  b.bar(black,.063,a,c,e,X,Y,Z)
  const f=.24
  b.bar(cream,.084,X+(a-X)*f,Y+(c-Y)*f,Z+(e-Z)*f,X,Y,Z)
  b.put(2,cream,X,Y,Z,.093,.092,.084)
  b.put(2,cream,X-d*.076,Y+.034,Z+.036,.049,.052,.059)
  if(high)for(let i=-1;i<=1;i++)b.put(2,cream,X+i*.045,Y+.012,Z+.059,.035,.063,.044,0,0,t*.16)
 }
 function pose(id:number,s:number,seconds:number,signal:number,col:number,trim:number,reduced:boolean,bow=0){
  const time=reduced?0:seconds*TAU/8,tempo=time*(6+id%4)
  const dance=time*(4+id%3)+id*1.382
  const cue=Math.max(0,signal),rock=sin(dance)*(1-bow),pulse=cos(2*dance)*(1-bow)
  const sway=rock*(.117+.011*(id%4)),hip=.726+.065*pulse
  const stride=cos(dance)*(1-bow)
  const height=1.558+.049*(id%4)+.036*pulse+.044*cue-.101*bow
  b.begin()
  spool(b,s,tempo,col,trim,high)
  // Two tap shoes alternate heel and toe. The free heel lifts during the
  // passing step, while the other toe is planted on the boards.
  for(const d of [-1,1]){
   const weight=Math.max(0,d*stride),lift=.138*weight**3
   const x=d*(.191+.052*weight),z=.045+.12*weight*rock
   const knee=d*.175+sway*.52+.061*stride,y=.386+lift*.52
   b.bar(black,.077,sway+d*.12,hip,0,knee,y,z+.158)
   b.put(2,ink,knee,y,z+.158,.079,.081,.081)
   b.bar(black,.06,knee,y,z+.158,x,.137+lift,z)
   b.bar(cream,.067,x,.15+lift,z,x,.19+lift,z+.018)
   b.put(2,black,x,.075+lift,z+.06,.117,.069,.183,d*.19,.22*weight)
   b.put(2,trim,x,.042+lift,z+.07,.122,.028,.185,d*.19,.22*weight)
   b.put(2,cream,x,.116+lift,z+.148,.105,.043,.095,d*.19,.22*weight)
  }
  const neck=-sway*.56
  b.put(2,ink,sway,hip,0,.26,.187,.17)
  b.put(4,black,neck,height-.305,0,.069,.26,.069)
  // An enamel waistcoat, turned lapels and brass double-breasted buttons.
  coat.position.set(sway*.16,(hip+height-.31)*.5,.064*bow)
  coat.rotation.set(.078+.299*bow,-s*.06+.16*stride,.225*rock,'YXZ')
  coat.updateMatrix();b.space=coat.matrix
  const half=(height-.31-hip)*.5
  b.put(2,col,0,0,0,.259,half+.071,.178)
  b.put(2,cream,0,half-.1,.098,.147,.181,.074)
  for(const d of [-1,1]){
   b.put(0,black,d*.132,half-.13,.129,.072,.272,.048,0,0,-d*.47)
   b.put(2,trim,d*.071,half-.048,.178,.068,.053,.031,0,0,d*.27)
   b.put(2,col,d*.194,half-.076,0,.115,.126,.131)
   for(let j=0;j<2;j++)b.put(3,gold,d*.054,-.02-j*.086,.174-j*.012,.016,.018,.01)
   b.put(5,ink,d*.194,-half-.027,-.139,.11,.44,.081,0,PI+.28,d*.2)
  }
  b.put(3,gold,0,half-.048,.19,.042,.042,.033)
  b.space=undefined
  // The outside glove follows the actual eccentric pin, not a free swing.
  arm(neck+s*.212,height-.416,0,s*(.64+.144*cos(tempo)),1.09+.144*sin(tempo),.312,s,stride,trim)
  const handX=-s*(.576+.072*rock-.098*cue-.49*bow)
  const handY=height-.355+.19*stride+cue*(.79-.19*stride)+.138*bow,handZ=.239+.081*bow
  arm(neck-s*.212,height-.416,0,handX,handY,handZ,-s,rock,trim)
  for(let i=-1;i<=1;i++)b.put(2,cream,handX+i*.047,handY+.085,handZ,.029,.064,.043,0,0,-i*.17)
  if(signal>=0){
   b.put(7,cue>=.85?teal:gold,handX,handY+.015,handZ+.052,.191,.191,.076)
   if(cue>=.85)b.put(7,teal,handX,handY+.015,handZ+.054,.256,.256,.035)
  }
  head.position.set(neck,height,.014+.149*bow)
  head.rotation.set(.074*stride-.12*cue+.49*bow,.22*rock+s*.09,-.16*stride*(1-cue),'YXZ')
  head.updateMatrix();b.space=head.matrix
  mask(b,id,time,signal,col,trim,high)
  b.space=undefined;b.end()
 }
 return pose
}
