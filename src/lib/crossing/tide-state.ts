// Deterministic encounter rules in metres and seconds. Only milestones survive a retry.
export const clamp=(n:number,min:number,max:number)=>Math.max(min,Math.min(max,n))
export const smooth=(x:number)=>{const u=clamp(x,0,1);return u*u*(3-2*u)}
export const mark=(chapter:number,index:number)=>({v:1,chapter,index})
export function readMark(raw:unknown,n:number,total:number){
 const r=raw as ReturnType<typeof mark>|null
 return r?.v===1&&r.chapter===n&&Number.isInteger(r.index)&&r.index>=0&&r.index<=total?r.index:0
}

export const gateDistance=(i:number)=>24+i*29
export const lanes=[-6.4,0,6.4]
// First four replies are reflections. The last comes straight from a house.
export const calls=[
 [0,1,2,1,0],[0,2,0,1,2],[2,1,2,0,1],[1,0,2,2,0],[2,1,0,0,2]
]
export function crossing(raw:unknown){
 const count=readMark(raw,10,5)
 const s={count,x:count?lanes[calls[count-1][4]]:0,z:count?gateDistance(count-1)+4:0,
  vx:0,vz:0,pulse:-1,age:0,opened:0,blocked:false}
 const gate=()=>gateDistance(s.count)
 function step(dt:number,x:number,forward:number,ring:boolean,assist:boolean){
  if(s.count===5)return
  const gap=gate()-s.z
  const channel=calls[s.count][4]
  const rhythm=assist?.85:.68
  let reply=-1
  if(ring&&s.pulse<0){s.age=0;s.pulse=0}
  if(s.pulse>=0&&s.pulse<5){
   s.age+=dt
   if(s.age>=rhythm){
    s.age-=rhythm;reply=calls[s.count][s.pulse++]
   }
  }
  if(s.pulse===5)s.opened=Math.min(1,s.opened+dt*1.6)
  s.vx+=(clamp(x,-1,1)*5.75-s.vx)*(1-Math.exp(-dt*5.4))
  s.vz+=(clamp(forward,-.52,1)*8.35-s.vz)*(1-Math.exp(-dt*3.2))
  const across=Math.abs(s.x-lanes[channel])<1.78&&s.opened>.94
  s.x=clamp(s.x+dt*s.vx,-7.91,7.91)
  if(gap<2.1&&across)s.x=clamp(s.x,lanes[channel]-1.77,lanes[channel]+1.77)
  const before=s.z
  const limit=gate()-2.06,canPass=s.opened>.94&&Math.abs(s.x-lanes[channel])<=1.78
  s.z=clamp(s.z+dt*s.vz,s.count?gateDistance(s.count-1)+2.32:0,canPass?gate()+3:limit)
  const stuck=!canPass&&s.z>=limit-.001&&forward>.1
  const bump=stuck&&!s.blocked&&before<limit-.02
  s.blocked=stuck
  if(stuck)s.vz=0
  if(s.z>=gate()+2.45){
   s.count++;s.pulse=-1;s.age=s.opened=0
   return {passed:true}
  }
  return {passed:false,reply,bump}
 }
 return {s,step,gate}
}

export const station=(i:number)=>({x:i%2?1.9:-1.9,z:-3-i*6})
export const instant=(i:number)=>[0,1,1,0][i]
export function printShift(raw:unknown){
 const s={count:readMark(raw,11,4),clock:0,phase:.16,cool:0}
 function step(dt:number,inside:boolean,press:boolean,assist:boolean){
  s.cool=Math.max(0,s.cool-dt)
  const duration=(assist?5.4:4.7)-s.count*.32
  s.phase=(s.phase+dt/duration)%1
  const half=assist?.226:.144-s.count*.012
  const match=s.clock===instant(s.count)
  const aligned=Math.abs(s.phase-.5)<=half
  let outcome=''
  if(press&&s.cool===0&&s.count<4){
   s.cool=.24;s.clock=1-s.clock
   if(inside&&match){
    if(aligned){s.count++;s.phase=.08;outcome='stamp'}
    else outcome='miss'
   }else outcome='switch'
  }
  return {half,match:s.clock===instant(s.count),aligned:Math.abs(s.phase-.5)<=half,outcome}
 }
 return {s,step}
}

// Alphabetical buttons rotate per question. Each landing needs the correct
// gesture AND its tool. A mismatch never locks a player out of the landing.
export const choices=[[1,2,0],[2,0,1],[1,0,2],[1,2,0],[0,2,1],[2,1,0]]
export function bindery(raw:unknown){
 const s={count:readMark(raw,12,3),tool:false}
 function choose(index:number){
  if(s.count===3||!Number.isInteger(index)||index<0||index>=3)return 'none'
  if(choices[2*s.count+Number(s.tool)][index]!==s.count)return 'miss'
  if(!s.tool){s.tool=true;return 'tool'}
  s.tool=false;s.count++
  return 'lift'
 }
 return {s,choose}
}
