export const formFor=(pages:number,final=false)=>final?4:Math.min(3,Math.floor(pages/2))

// Based on active game time only. A held brake and a skip are not a fresh
// use press. Start measuring after the first frame showing the escape cue.
export function lastBite(){
 let age=0,window=0,open=false,released=-1,lost=false,remaining=0
 return function tick(dt:number,pressed:boolean,mild:boolean,touch:boolean){
  if(lost)return {age,open:false,remaining:0,released,lost:true}
  age+=dt
  if(released>=0)released+=dt
  else if(open){
   if(pressed){released=0;open=false}
   else{
    remaining=Math.max(0,remaining-dt/window)
    if(!remaining){lost=true;open=false}
   }
  }else if(age>=1.64){
   window=mild?3.6:touch?1.95:1.55
   open=true;remaining=1
  }
  return {age,open,remaining,released,lost}
 }
}

// Phase II sends a second shock out after a landing. Phase III can also
// erupt under a marked footprint. Both tests happen once, against current
// position and sight lines, so leaving the zone or finding cover works.
type Spot={x:number;z:number}
export function echoes(){
 let delay=3.2,age=-1,duration=0,reach=0
 let mark:Spot={x:0,z:0},roots=false
 function reset(){age=-1;delay=3.2}
 function start(at:Spot,spikes:boolean){
  mark={x:at.x,z:at.z};age=0;roots=spikes
  duration=roots?1.12:.94;reach=roots?2.16:4.7
 }
 function step(dt:number,phase:number,player:Spot,impact:Spot|undefined,canCast:boolean,
    clear:(a:Spot,b:Spot)=>boolean){
  if(phase<2){reset();return}
  if(impact)start(impact,false)
  else if(age<0&&phase>=3&&canCast){
   delay-=dt
   if(delay<=0)start(player,true)
  }
  if(age<0)return
  const begin=age===0,prev=age
  age+=dt
  const strike=prev<duration&&age>=duration
  const hit=strike&&Math.hypot(player.x-mark.x,player.z-mark.z)<reach&&clear(mark,player)
  const t=age/duration
  if(age>=duration+.54){age=-1;delay=roots?4.6:1.75;return}
  return {mark,roots,reach,begin,strike,hit,t}
 }
 return {step,reset}
}
