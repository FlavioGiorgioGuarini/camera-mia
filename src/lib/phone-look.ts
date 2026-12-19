import {Euler,Quaternion,Vector3} from 'three'

type Reading=Pick<DeviceOrientationEvent,'alpha'|'beta'|'gamma'|'absolute'>
const rad=Math.PI/180
const z=new Vector3(0,0,1)
const shortest=(angle:number)=>Math.atan2(Math.sin(angle),Math.cos(angle))
function blend(t:number){
 const u=Math.min(1,Math.max(0,t))
 return u*u*(3-2*u)
}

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

function displayAngle(){
 const display=window.screen.orientation,legacy=window.orientation
 const angle=display?.angle??legacy??0
 // Some WebKit phones report portrait-primary with angle 90 and
 // window.orientation 0. Only break a quarter-turn disagreement when
 // the named orientation also supports the legacy phone axes.
 if(Number.isFinite(legacy)&&(angle-legacy)%180!==0&&
    display?.type?.startsWith(legacy%180===0?'portrait':'landscape'))return legacy
 return angle
}

export function phoneInput(accept:()=>boolean,missing:()=>void,ready?:()=>void){
 const look=phoneLook()
 let listener:AbortController|undefined,waiting=0,paint=0,received=false
 function clearWait(){
  cancelAnimationFrame(paint);clearTimeout(waiting);paint=waiting=0
 }
 function orient(e:DeviceOrientationEvent){
  if(document.hidden)return
  if(look.sample(e,displayAngle())&&!received){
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
 function step(dt:number,pitch=0,limit=Infinity){
  return look.step(dt,phoneSensitivity()/100,pitch,limit)
 }
 return {start,stop,reset:look.reset,active:()=>!!listener,step}
}

export function phoneLook(){
 const euler=new Euler(),device=new Quaternion(),screenTurn=new Quaternion(),reference=new Quaternion()
 const forward=new Vector3(),top=new Vector3(),neutral=new Vector3(),delta={yaw:0,pitch:0}
 let screenAngle=NaN,source='',heading=0,elevation=0,relative=false
 let flatStart=false
 let pendingX=0,pendingY=0,excess=0
 function reset(){
  screenAngle=NaN
  pendingX=pendingY=excess=0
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
   relative=alpha===null
   flatStart=!relative&&Math.abs(forward.z)>.9
   if(!flatStart)reference.copy(device).invert()
   if(relative||flatStart)neutral.set(0,1,0)
   else{
    // At rest use gravity to identify the upright edge. The same
    // calibration works on a tablet with landscape as its native pose.
    neutral.copy(z).applyQuaternion(reference)
    neutral.z=0
    neutral.normalize()
   }
  }
  if(relative)forward.applyQuaternion(reference)
  const x=forward.x,y=relative?-forward.z:forward.y,up=relative?forward.y:forward.z
  const horizontal=Math.hypot(x,y)
  let h=Math.atan2(x,y)
  let v=Math.atan2(up,horizontal)
  top.copy(neutral).applyQuaternion(device)
  if(relative)top.applyQuaternion(reference)
  const upright=relative?top.y:top.z
  if(horizontal<.64||upright<0){
   // Near the floor or ceiling, a small hand roll can turn the projected
   // lens by almost 180°. Here the calibrated edge has a stable
   // horizontal projection. Resolve each pose independently so that
   // lowering and raising the phone on different arcs leaves no drift.
   const sign=up>0?-1:1
   const edge=Math.atan2(sign*top.x,sign*(relative?-top.z:top.y))
   // After crossing straight down, the two projections can oppose
   // each other. Use the same lateral deflection on either side.
   const roll=shortest(h-edge)
   const lateral=Math.abs(roll)>Math.PI/2?Math.sign(roll)*Math.PI-roll:roll
   // Keep the folded branch even when leaving the cone backwards.
   if(flatStart&&horizontal<.64){
    // On a desk the screen's right and top edges give independent tilt
    // controls. Blend only the deflection from the top edge, never two
    // compass angles. A full pan thus crosses the 180° seam continuously.
    // right = forward × top. Both vertical components are safe near flat.
    const lean=Math.asin(sign*(x*top.y-y*top.x))
    const tilt=sign*(Math.asin(upright)-Math.PI/2)
    const t=blend((horizontal-.20)/.44)
    h=edge+lean+(lateral-lean)*t
    v=tilt+(v-tilt)*t
   }else h=edge+lateral*blend((horizontal-.14)/.5)
  }
  if(!first){
   const dx=shortest(h-heading)
   // Compass resets affect heading only. Elevation is bounded and may
   // cross 90° in a single sample when the browser coalesces events.
   // Dropping that change would leave the return sweep unbalanced.
   if(Math.abs(dx)<2)pendingX+=dx
   pendingY+=v-elevation
  }
  heading=h
  elevation=v
  return true
 }
 function step(dt:number,multiplier=1,pitch=0,limit=Infinity){
  // Filter on the frame clock, keeping tiny movements until they add up.
  // Return only this frame's contribution, preserving manual look offsets.
  const gain=-Math.expm1(-dt/.045)
  delta.yaw=Math.abs(pendingX)<.001?0:pendingX*gain
  delta.pitch=Math.abs(pendingY)<.001?0:pendingY*gain
  pendingX-=delta.yaw;pendingY-=delta.pitch
  delta.yaw*=multiplier
  // Keep the part of a tilt beyond the camera stop. Discarding it
  // permanently offsets the view when the handset returns to neutral.
  // A manual turn or a new anchor takes precedence over that remainder.
  if(excess&&Math.abs(pitch-Math.sign(excess)*limit)>1e-8)excess=0
  const wanted=pitch+excess+delta.pitch*multiplier
  const visible=Math.min(limit,Math.max(-limit,wanted))
  excess=wanted-visible
  delta.pitch=visible-pitch
  return delta
 }
 return {sample,reset,step}
}
