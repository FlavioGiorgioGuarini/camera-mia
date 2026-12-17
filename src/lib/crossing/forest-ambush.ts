import {trunkRadius,type Ground} from './forest-space.ts'

type Sight={x:number;z:number;yaw:number;distance:number;angle:number;pages:number;height:number;blocked:boolean}
type Spot={x:number;z:number;side:number}

// The hunter crosses a blind spot, never a wall or a roof. Reject dead ends
// and keep at least one full stride open to the side or behind the player.
export function landing(field:Ground,s:Sight,side:number){
 const r=trunkRadius(s.height)+.1,c=Math.cos(s.yaw),v=Math.sin(s.yaw)
 if(!field.clear(s.x,s.z,s.x+3*v,s.z+3*c,.33)&&
    !field.clear(s.x,s.z,s.x-3*c,s.z+3*v,.33)&&
    !field.clear(s.x,s.z,s.x+3*c,s.z-3*v,.33))return
 for(const a of [.18,-.21,.06,.36,-.36])for(const extra of [0,1.3,2.4]){
  const angle=s.yaw+a*side,d=3.12+s.height*.39+extra
  const x=s.x-d*Math.sin(angle),z=s.z-d*Math.cos(angle)
  if(field.open(x,z,r,true)&&field.clear(s.x,s.z,x,z,.49,true))
   return {x,z,side:Math.sign(a)*side}
 }
}

export function ambush(){
 let wait=4.8,warning=0,side=1
 return function tick(dt:number,s:Sight,field:Ground,excluded:(x:number,z:number)=>boolean){
  if(s.blocked||!s.pages){warning=0;return}
  wait=Math.max(0,wait-dt)
  if(wait>0)return
  if(s.distance<13||Math.abs(s.angle)<1.17){warning=0;wait=1.5;return}
  let arrive:Spot|undefined
  if(!warning){
   side*=-1
   const spot=landing(field,s,side)
   if(!spot||excluded(spot.x,spot.z)){wait=1.6;return}
   warning=.83
   return {signal:spot.side}
  }
  warning=Math.max(0,warning-dt)
  if(!warning){
   const spot=landing(field,s,side)
   wait=2
   if(spot&&!excluded(spot.x,spot.z)){
    wait=31-1.6*s.pages;arrive=spot
   }
  }
  return {arrive}
 }
}
