import {trunkRadius,type Ground} from './forest-space.ts'

type Sight={x:number;z:number;yaw:number;distance:number;angle:number;pages:number;height:number;blocked:boolean}
type Spot={x:number;z:number;side:number}
type Point={x:number;z:number}
type Excluded=(x:number,z:number)=>boolean

// Check the runner's current position, not where the warning started.
// Each candidate either increases separation or moves across the attack.
function escape(field:Ground,runner:Point,spot:Point){
 const length=Math.hypot(runner.x-spot.x,runner.z-spot.z)
 if(length<.01)return false
 const x=(runner.x-spot.x)*3/length,z=(runner.z-spot.z)*3/length
 const clear=(dx:number,dz:number)=>field.clear(runner.x,runner.z,runner.x+dx,runner.z+dz,.33)
 const k=Math.SQRT1_2
 return clear(x,z)||clear(-z,x)||clear(z,-x)||clear((x-z)*k,(z+x)*k)||clear((x+z)*k,(z-x)*k)
}

// The hunter crosses a blind spot, never a wall or a roof. Reject dead ends
// and keep at least one full stride open to the side or behind the player.
export function landing(field:Ground,s:Sight,side:number,excluded?:Excluded){
 const r=trunkRadius(s.height)+.1
 for(const a of [.18,-.21,.06,.36,-.36])for(const extra of [0,1.3,2.4]){
  const angle=s.yaw+a*side,d=3.12+s.height*.39+extra
  const x=s.x-d*Math.sin(angle),z=s.z-d*Math.cos(angle)
  if(field.open(x,z,r,true)&&field.clear(s.x,s.z,x,z,.49,true)&&!excluded?.(x,z)&&escape(field,s,{x,z}))
   return {x,z,side:Math.sign(a)*side}
 }
}

export function ambush(){
 let wait=4.8,warning=0,side=1
 let marked:Spot|undefined
 return function tick(dt:number,s:Sight,field:Ground,excluded:Excluded){
  if(s.blocked||!s.pages){marked=undefined;warning=0;return}
  wait=Math.max(0,wait-dt)
  if(wait>0)return
  if(s.distance<13||Math.abs(s.angle)<1.17){marked=undefined;warning=0;wait=1.5;return}
  if(!marked){
   side*=-1
   marked=landing(field,s,side,excluded)
   if(!marked){wait=1.6;return}
   warning=.83
   return {signal:marked.side,target:marked}
  }
  warning=Math.max(0,warning-dt)
  if(warning)return {target:marked}
  // Never substitute a different spot after the player heard the cue.
  const spot=marked
  marked=undefined;wait=2
  if(excluded(spot.x,spot.z)||!escape(field,s,spot)||
     !field.open(spot.x,spot.z,trunkRadius(s.height)+.1,true)||
     !field.clear(s.x,s.z,spot.x,spot.z,.49,true))return
  wait=31-1.6*s.pages
  return {arrive:spot}
 }
}
