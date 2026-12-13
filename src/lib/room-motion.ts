import {MathUtils,Vector3} from 'three'

const {lerp}=MathUtils
const clearance=new Vector3(.58,.68,0)

// The swivel rolls as the visitor moves behind it. Use the swept footprint
// of the upholstered back, not a single frame of its animation. Heights
// include the near clipping plane, in room coordinates (metres).
export function headroom(x:number,z:number){
 if(x>=-.02&&x<=.57&&z>=.52&&z<=1.4)return .485
 if(x<=-.04&&Math.abs(z)<.91)return x< -1.32?.292:.165
 return -Infinity
}
function arch(start:Vector3,end:Vector3){
 // Fit one continuous parabola to the necessary clearances. There is no
 // per-frame terrain snap or frame-rate-dependent change in the trajectory.
 const n=Math.max(2,Math.ceil(start.distanceTo(end)/.025))
 let lift=0
 for(let i=1;i<n;i++){
  const t=i/n
  const y=headroom(lerp(start.x,end.x,t),lerp(start.z,end.z,t))
  lift=Math.max(lift,(y-lerp(start.y,end.y,t))/(4*t*(1-t)))
 }
 return Math.min(lift,.55)
}
function ease(t:number){return t*t*t*(10+t*(6*t-15))}
function arc(p:Vector3,a:Vector3,b:Vector3,t:number,h:number){
 p.lerpVectors(a,b,t)
 p.y+=4*t*(1-t)*h
}
function yaw(v:Vector3){return Math.atan2(v.z,v.x)}
function tilt(v:Vector3){return Math.atan2(v.y,Math.hypot(v.x,v.z))}
function shortest(n:number){return Math.atan2(Math.sin(n),Math.cos(n))}

export function roomMotion(){
 const start=new Vector3(),direction=new Vector3()
 let elapsed=0,duration=0,via=false,lift=0,finalLift=0,angle=0,pitch=0
 function begin(eye:Vector3,aim:Vector3,destination:Vector3,look:Vector3,detour:boolean){
  start.copy(eye)
  direction.subVectors(aim,eye)
  angle=yaw(direction);pitch=tilt(direction)
  via=detour
  lift=arch(start,via?clearance:destination)
  finalLift=via?arch(clearance,destination):0
  direction.subVectors(look,destination)
  const turn=Math.hypot(shortest(yaw(direction)-angle),tilt(direction)-pitch)
  elapsed=0
  duration=via?1.06:Math.min(.96,.44+start.distanceTo(destination)*.146+turn*.056)
 }
 function update(dt:number,eye:Vector3,aim:Vector3,destination:Vector3,look:Vector3){
  elapsed+=dt
  if(elapsed>=duration){eye.copy(destination);aim.copy(look);return}
  const t=elapsed/duration,f=ease(t)
  if(!via)arc(eye,start,destination,f,lift)
  else if(t<.5)arc(eye,start,clearance,ease(t*2),lift)
  else arc(eye,clearance,destination,ease(t*2-1),finalLift)
  // Interpolate the shortest angle, never two opposing target points.
  // This keeps the horizon level even in a 180 degree turn.
  direction.subVectors(look,destination)
  const y=angle+f*shortest(yaw(direction)-angle),p=lerp(pitch,tilt(direction),f)
  aim.set(Math.cos(y)*Math.cos(p),Math.sin(p),Math.sin(y)*Math.cos(p)).add(eye)
 }
 return {begin,update}
}
