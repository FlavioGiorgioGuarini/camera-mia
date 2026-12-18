import {Euler,Quaternion,Vector3} from 'three'

type Reading=Pick<DeviceOrientationEvent,'alpha'|'beta'|'gamma'|'absolute'>
const rad=Math.PI/180
const z=new Vector3(0,0,1)
const shortest=(angle:number)=>Math.atan2(Math.sin(angle),Math.cos(angle))

export function phoneLook(){
 const euler=new Euler(),device=new Quaternion(),screenTurn=new Quaternion(),reference=new Quaternion()
 const forward=new Vector3(),delta={yaw:0,pitch:0}
 let screenAngle=NaN,source='',heading=0,elevation=0,relative=false
 let pendingX=0,pendingY=0
 function reset(){
  screenAngle=NaN
  pendingX=pendingY=0
 }
 function sample({alpha,beta,gamma,absolute}:Reading,angle:number){
  if(beta===null||gamma===null||!Number.isFinite(beta)||!Number.isFinite(gamma)||
     (alpha!==null&&!Number.isFinite(alpha)))return false
  const kind=alpha===null?'tilt':absolute?'earth':'device'
  // Some devices emit only when the pose changes. A long stationary
  // interval is not a request to discard the next movement.
  const first=angle!==screenAngle||kind!==source
  if(first){
   reset()
   screenAngle=angle;source=kind
   screenTurn.setFromAxisAngle(z,-angle*rad)
  }
  // W3C intrinsic Z-X'-Y''. Project the rear-facing optical axis, so
  // rolling the display or crossing an Euler seam cannot flip the view.
  device.setFromEuler(euler.set(beta*rad,gamma*rad,(alpha??0)*rad,'ZXY')).multiply(screenTurn)
  forward.set(0,0,-1).applyQuaternion(device)
  // With the phone nearly flat, compass heading of the lens is undefined.
  // Use the calibrated screen axes there, and for tilt-only sensors.
  if(first){
   relative=Math.abs(forward.z)>.9||alpha===null
   if(relative)reference.copy(device).invert()
  }
  if(relative)forward.applyQuaternion(reference)
  const x=forward.x,y=relative?-forward.z:forward.y,up=relative?forward.y:forward.z
  const horizontal=Math.hypot(x,y)
  const h=Math.atan2(x,y),v=Math.atan2(up,horizontal)
  if(!first){
   const dx=shortest(h-heading),dy=v-elevation
   // Reject a compass reset or a heading flip when pointing straight down.
   if(horizontal>.1&&Math.abs(dx)<2)pendingX+=dx
   if(Math.abs(dy)<Math.PI/2)pendingY+=dy
  }
  heading=h;elevation=v
  return true
 }
 function step(dt:number){
  // Filter on the frame clock, keeping tiny movements until they add up.
  // Return only this frame's contribution, preserving manual look offsets.
  const gain=-Math.expm1(-dt/.045)
  delta.yaw=Math.abs(pendingX)<.001?0:pendingX*gain
  delta.pitch=Math.abs(pendingY)<.001?0:pendingY*gain
  pendingX-=delta.yaw;pendingY-=delta.pitch
  return delta
 }
 return {sample,reset,step}
}
