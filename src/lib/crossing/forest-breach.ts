import {airborne} from './forest-flight.ts'
import {landing} from './forest-ambush.ts'
import {bodyGap,type Ground} from './forest-space.ts'

type Spot={x:number;z:number}
type Input={
 dt:number;ground:Ground;player:Spot;origin:Spot;yaw:number;pages:number;height:number
 road:boolean;mild:boolean;reduced:boolean;blocked:boolean;busy:boolean;excluded:(x:number,z:number)=>boolean
}
export type Breach={
 mark?:Spot;warn:number;launch:number;fall:number;slam:number;rise:number;dissolve:number
 cue?:'launch'|'blink'|'impact';move?:Spot;hit:boolean;ghost:boolean
}
const ramp=(t:number)=>Math.min(1,Math.max(0,t))
const smooth=(t:number)=>ramp(t)**2*(3-2*ramp(t))
const dist=(a:Spot,b:Spot)=>Math.hypot(a.x-b.x,a.z-b.z)
const strikeAt=3.83,lockAt=3
function target(f:Input,side:number){
 return landing(f.ground,{x:f.player.x,z:f.player.z,yaw:f.yaw,distance:0,angle:0,pages:f.pages,
  height:f.height,blocked:false},side,f.excluded)
}

// Drive the real actor with a single timeline. Stop chasing while above the
// canopy. Commit to one patch of ground before descending, never retarget
// during the dodge window, and never strike a player through a solid wall.
export function skyfall(){
 let age=-1,delay=3.2,side=1,blink=false,cycles=0,pressure=0,roadReady=true
 let mark:Spot|undefined
 function reset(){
  age=-1;mark=undefined;pressure=0
  delay=Math.max(2.2,delay)
 }
 function update(f:Input):Breach|undefined{
  const {dt,player,origin,height,ground,road,mild,blocked}=f
  if(mild||blocked||!f.pages){if(age>=0)reset();return}
  pressure=Math.max(0,pressure-dt)
  const event:Breach={launch:0,fall:0,slam:0,rise:0,dissolve:0,warn:0,hit:false,ghost:false}
  if(age<0){
   delay=Math.max(0,delay-dt)
   if(road&&roadReady){
    // Begins in mid-air at the end of the chase, even from a checkpoint.
    roadReady=false;blink=false;age=lockAt
   }else{
    if(delay>0||f.busy||dist(origin,player)<bodyGap(height)+1.4)return
    if(!target(f,side)){delay=.65;return}
    age=0
    event.cue=blink?'blink':'launch'
   }
  }
  const prev=age
  age+=dt
  const stop=blink?.52:strikeAt,lock=blink?0:lockAt
  if(!mark&&age>=lock){
   mark=target(f,side)
   if(!mark){
    // The visitor reached cover while the attacker was out of view.
    // Leave the actor above its original footprint and land there instead.
    if(blink){reset();return}
    mark={x:origin.x,z:origin.z}
   }
  }
  event.mark=mark
  if(mark&&age<stop)event.warn=ramp((age-lock)/(stop-lock))
  if(blink){
   event.dissolve=smooth(age/.29)*(1-smooth((age-stop)/.18))
   event.ghost=event.dissolve>.75
  }else{
   event.launch=smooth(age/.4)*(1-smooth((age-.5)/.37))
   event.fall=smooth((age-3.12)/.28)*(1-smooth((age-3.7)/.16))
   event.slam=smooth((age-3.7)/.13)*(1-smooth((age-stop-.13)/.59))
   event.rise=airborne(age-.42)
   event.dissolve=smooth((age-.79)/.18)*(1-smooth((age-3.13)/.22))
   if(f.reduced){
    event.rise=0
    event.dissolve=smooth((age-.42)/.46)*(1-smooth((age-3.35)/.48))
   }
   event.ghost=age>.5&&age<stop
  }
  // The change of footprint happens only while the whole mesh is hidden.
  if(mark&&prev<(blink?stop:3.1)&&age>=(blink?stop:3.1)){
   if(blink&&(dist(mark,player)<bodyGap(height)+1||!ground.clear(player.x,player.z,mark.x,mark.z,.17))){
    reset();return
   }
   event.dissolve=1;event.move=mark
  }
  if(mark&&prev<stop&&age>=stop&&!blink){
   event.cue='impact'
   event.hit=dist(player,mark)<1.9+.067*height&&ground.clear(mark.x,mark.z,player.x,player.z,.12)
  }
  if(age>stop+(blink?.26:.83)){
   cycles++
   age=-1;mark=undefined;side*=-1;blink=!blink
   // Vary the interval without a frame-rate dependent dice roll.
   delay=6.9-.39*f.pages+1.5*Math.sin(5.3*cycles+.86*f.pages)
   pressure=3.4
  }
  return event
 }
 return {update,reset,aggressive:()=>pressure>0}
}
