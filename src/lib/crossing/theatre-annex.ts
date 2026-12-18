import type {workshop} from './theatre-ornaments.ts'
import {annex,annexHeight} from './theatre-map.ts'

const gold=0xefbc68,bronze=0xad733c,bone=0xf5dfba
const {PI,sin,cos}=Math

// Dressing for two invented rooms. All solids use the auditorium's existing
// instance batches. Local +Z runs outwards, from the threshold to the desk.
export function annexes(set:ReturnType<typeof workshop>,high:boolean){
 const {local,box,place,shaft,bevel,ball,cube,plane,damask,relief,gilt,velvet,light,timber,sconce}=set
 const {door,landing,back,side}=annex,mid=(door+landing)*.5
 for(const sign of [-1,1]){
  const office=sign===1,h=annexHeight(sign*landing)
  const angle=Math.atan2(-h,landing-door),run=Math.hypot(h,landing-door)
  const wall=office?0x693223:0x18202d,lining=office?0x8a2540:0x12313e
  const p=office?gold:0x81d0db
  local.makeRotationY(sign*PI/2)
  // Architraves span the chord of the original side openings. The floor
  // extends 12 cm inside the curved wall so there is no seam or sky leak.
  box(wall,0,2.483,13.996,3.52,.597,.28)
  box(gold,0,2.205,13.871,3.39,.085,.081,gilt)
  place(plane,relief,0xffffff,0,2.473,13.848,3.17,.43)
  box(wall,0,-.055,13.93,3.18,.107,.166)
  place(cube,timber,office?0xdeb999:0x736866,0,h*.5-.065,mid,3.16,.116,run+.026,0,0,angle)
  place(cube,velvet,lining,0,h*.5-.009,mid,1.976,.021,run+.004,0,0,angle)
  place(cube,velvet,wall,0,h*.5+2.724,mid,3.215,.16,run+.24,0,0,angle)
  for(const s of [-1,1]){
   box(bone,s*1.573,1.121,13.968,.239,2.236,.298)
   box(bronze,s*1.537,1.096,13.788,.077,2.189,.081,gilt)
   box(lining,s*1.596,1.287+h*.5,mid,.194,2.834-h,landing-door+.017,velvet)
   for(const y of [.077,.958,2.138]){
    place(cube,gilt,y>.9?gold:bronze,s*1.477,y+h*.5,mid,.065,.057,run+.075,0,0,angle)
   }
   for(let j=0;j<4;j++){
    const z=door+(j+.53)*(landing-door)/4,y=annexHeight(sign*z)
    place(shaft,gilt,bronze,s*1.448,y+.49,z,.046,.954,.046)
    if(j%2===0)sconce(s*1.38,y+1.61,z)
   }
   place(cube,gilt,p,s*.934,h*.5+.002,mid,.034,.014,run,0,0,angle)
   // Portico, bookcases and flanking organ pipes stay outside the capsule.
   box(wall,s*(side+1.53)*.5,h+1.38,landing,side-1.42,3.08,.14)
   box(wall,s*side,h+1.38,(landing+back)*.5,.15,3.08,back-landing+.23)
   for(const y of [.13,2.565])box(bronze,s*(side-.105),h+y,(landing+back)*.5,.123,.092,back-landing,gilt)
  }
  box(wall,0,h+1.406,back,side*2,3.12,.166)
  box(office?0xcfa986:0x75616b,0,h-.065,(landing+back)*.5,side*2,.128,back-landing+.01,timber)
  box(office?bone:0x443545,0,h+2.856,(landing+back)*.5,side*2,.155,back-landing+.1)
  for(const s of [-1,1]){
   place(plane,damask,office?0xffffff:0x8097cb,1.922*s,h+1.365,back-.126,2.32,2.65)
   const z=(landing+back)*.5
   if(office){
    for(let i=0;i<6;i++)box(0x633122,s*2.99,.136+i*.445,z,.452,.057,3.037)
    for(let row=0;row<5;row++){
     for(let i=0;i<19;i++){
      const tall=.296+.078*cos(i*7.7+row+s)
      const colour=[0x752135,0x243f38,0x90442a,0x293449,0x93774f][(i+row*2+2+s)%5]
      const at=z+(i-9)*.157,y=.171+row*.445
      box(colour,s*2.972,y+tall*.5,at,.39,tall,.143)
      if(high||i%3===0)box(gold,s*2.769,y+tall-.082,at,.022,.021,.141,gilt)
     }
    }
   }else{
    for(let i=0;i<8;i++){
     const at=z+(i-3.5)*.367,tall=1.44+.684*(.5+.5*cos(i*.61))
     place(shaft,gilt,i%3?0xc58a55:0x87a5ab,s*2.98,h+.23+tall*.5,at,.257,tall,.257)
     for(const y of [.273,tall+.19])place(bevel,gilt,gold,s*2.98,h+y,at,.284,.114,.284)
     box(0x100b15,s*2.85,h+.556,at,.021,.103,.167)
    }
   }
  }
  if(office){
   // Bureau with a leather writing pad, open score and a shaded lamp.
   box(0x5d291d,0,.4,20.44,2.38,.8,.701)
   box(0x86412a,0,.822,20.39,2.6,.083,.941)
   box(0x234537,0,.871,20.306,1.263,.015,.59,velvet)
   for(const s of [-1,1]){
    box(0x8b5138,.844*s,.436,20.072,.624,.56,.052)
    for(const y of [.246,.442,.635]){
     box(0x653824,.844*s,y,20.037,.6,.158,.044)
     place(ball,gilt,gold,.844*s,y,19.987,.071,.071,.089)
    }
    place(cube,gilt,bone,s*.156,.901,20.283,.304,.019,.421,0,-s*.057)
    for(let row=0;row<6;row++)place(cube,gilt,0x493128,s*.156,.912,20.139+row*.058,.243,.002,.006,0,-s*.057)
   }
   place(shaft,gilt,gold,-.811,1.156,20.483,.039,.601,.039)
   place(bevel,gilt,bronze,-.811,.899,20.483,.279,.08,.279)
   place(ball,light,0xffe6af,-.811,1.388,20.483,.44,.139,.24)
   place(ball,gilt,0x1b584c,-.811,1.454,20.483,.51,.237,.316)
   for(let i=0;i<4;i++)place(cube,velvet,i%2?0x912737:0xd9b592,.853,.895+i*.059,20.4,.356,.057,.534,.097*i)
  }else{
   // A mechanical tuning fork in a recessed, blue-lit resonator.
   for(let i=0;i<26;i++){
    const a=PI*i/13,x=sin(a),y=cos(a)
    for(const r of [.631,.976]){
     place(cube,gilt,i%2?gold:bronze,x*r,h+1.402+y*r,20.567,.251*r,.038,.077,0,-a)
    }
    place(cube,light,p,x*.812,h+1.402+y*.812,20.533,.016,.081+.098*(1+i%2),.07,0,-a)
   }
   for(const s of [-1,1]){
    box(0xbde2de,s*.193,h+1.591,20.387,.083,.782,.083,gilt)
    place(ball,gilt,gold,s*.193,h+1.964,20.387,.101,.101,.101)
   }
   box(gold,0,h+1.199,20.387,.464,.084,.085,gilt)
   place(shaft,gilt,gold,0,h+.803,20.387,.105,.791,.105)
   place(bevel,gilt,bronze,0,h+.273,20.387,.763,.483,.763)
  }
 }
 local.identity()
}
