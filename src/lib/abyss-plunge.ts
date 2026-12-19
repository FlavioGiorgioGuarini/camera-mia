import * as T from 'three'
import {floatSite,tide} from './horizon.ts'

// Keep the original cue time and landing point in front of the rail.
export const splashAt=1.48
const takeoff=.22,flight=splashAt-takeoff,gravity=9.81
const reach=6.6*T.MathUtils.smoothstep(splashAt,takeoff,1.79)
const stride=.42,speed=reach/(splashAt-stride*.5)

export function plunge(eye:T.PerspectiveCamera,home:T.Vector3,frame?:T.Group){
 const start=eye.position.clone(),forward=eye.getWorldDirection(new T.Vector3())
 const pitch=Math.asin(T.MathUtils.clamp(forward.y,-1,1))
 forward.y=0
 forward.normalize()
 // The room advances the wave clock immediately after the camera. Sample
 // the landing triangle once, at the exact phase of the splash cue.
 const x=start.x-home.x+reach*forward.x,z=start.z-home.z+reach*forward.z
 const wave=frame?floatSite(frame,x,z)((Number(frame.userData.seaTime)||0)+splashAt,new T.Vector2()):0
 const rise=(home.y+tide+wave-start.y+.5*gravity*flight*flight)/flight
 return (time:number,aim:T.Vector3)=>{
  const air=T.MathUtils.clamp(time-takeoff,0,flight)
  const wet=-Math.expm1(-6*Math.max(0,time-splashAt))/6
  const u=Math.min(time/stride,1),v=Math.min(time/takeoff,1)
  // Ease into the push-off, then fall under gravity. Both velocity
  // components enter the water continuously and decay under drag.
  const run=stride*u*u*u*(1-.5*u)+Math.max(0,Math.min(time,splashAt)-stride)
  const lift=takeoff*rise*v*v*(v-1)+air*(rise-.5*gravity*air)
  eye.position.copy(start).addScaledVector(forward,speed*(run+wet))
  eye.position.y+=lift+(rise-gravity*flight)*wet
  const angle=T.MathUtils.lerp(pitch,-1.14,T.MathUtils.smoothstep(time,.12,splashAt+.08))
  aim.copy(eye.position).addScaledVector(forward,Math.cos(angle))
  aim.y+=Math.sin(angle)
 }
}
