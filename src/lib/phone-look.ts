import {Euler,Quaternion,Vector3} from 'three'

type Reading=Pick<DeviceOrientationEvent,'alpha'|'beta'|'gamma'|'absolute'>
const rad=Math.PI/180
const z=new Vector3(0,0,1)
const shortest=(angle:number)=>Math.atan2(Math.sin(angle),Math.cos(angle))

// Persist only the sensitivity. A fresh visit never enables a sensor.
const sensitivityKey='cm.phoneSensitivity.1'
let gain:number|undefined
export function phoneSensitivity(value?:number){
 if(value!==undefined&&Number.isFinite(value)){
  gain=Math.min(200,Math.max(25,Math.round(value)))
  try{localStorage.setItem(sensitivityKey,String(gain))}catch{/* In-session setting only. */}
 }
 if(gain===undefined){
  gain=100
  try{
   const saved=Number(localStorage.getItem(sensitivityKey))
   if(Number.isInteger(saved)&&saved>=25&&saved<=200)gain=saved
  }catch{/* Storage is optional. */}
 }
 return gain
}

// Call directly from the user gesture, before any asynchronous loading.
export async function allowPhone(){
 try{
  if(!isSecureContext||!window.DeviceOrientationEvent)return false
  const api=DeviceOrientationEvent as unknown as {requestPermission?:()=>Promise<string>}
  return !api.requestPermission||await api.requestPermission()==='granted'
 }catch{return false}
}

export function phoneInput(accept:()=>boolean,missing:()=>void,ready?:()=>void){
 const look=phoneLook()
 let listener:AbortController|undefined,waiting=0,paint=0,received=false
 function clearWait(){
  cancelAnimationFrame(paint);clearTimeout(waiting);paint=waiting=0
 }
 function orient(e:DeviceOrientationEvent){
  if(document.hidden)return
  const angle=window.screen.orientation?.angle??window.orientation??0
  if(look.sample(e,angle)&&!received){
   received=true
   clearWait()
   ready?.()
  }
  if(!accept())look.reset()
 }
 function stop(){
  listener?.abort();listener=undefined
  clearWait();look.reset()
 }
 function start(){
  if(listener)return
  listener=new AbortController()
  received=false
  const options={signal:listener.signal}
  window.addEventListener('deviceorientation',orient,options)
  window.addEventListener('orientationchange',look.reset,options)
  window.screen.orientation?.addEventListener?.('change',look.reset,options)
  document.addEventListener('visibilitychange',visibility,options)
  visibility()
 }
 function visibility(){
  clearWait();look.reset()
  // Do not charge a backgrounded permission prompt or app switch
  // against the first reading. A stationary device need not send twice.
  if(document.hidden||received)return
  // Accept samples immediately. The first WebGL frame can take seconds
  // to present, so start the missing-sensor clock after the first paint.
  paint=requestAnimationFrame(()=>{
   paint=requestAnimationFrame(()=>{
    paint=0
    waiting=window.setTimeout(()=>{
     if(document.hidden)return
     stop();missing()
    },3500)
   })
  })
 }
 function step(dt:number){
  const delta=look.step(dt)
  const multiplier=phoneSensitivity()/100
  delta.yaw*=multiplier;delta.pitch*=multiplier
  return delta
 }
 return {start,stop,reset:look.reset,active:()=>!!listener,step}
}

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
  const h=Math.atan2(x,y),v=Math.atan2(up,horizontal),stable=horizontal>.1
  if(!first){
   const dx=shortest(h-heading),dy=v-elevation
   // Reject a compass reset or a heading flip when pointing straight down.
   if(stable&&Math.abs(dx)<2)pendingX+=dx
   if(Math.abs(dy)<Math.PI/2)pendingY+=dy
  }
  // Keep the last reliable heading. A near-vertical lens can change
  // azimuth by 90° on a tiny wobble, even on the way back out.
  if(stable)heading=h
  elevation=v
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
