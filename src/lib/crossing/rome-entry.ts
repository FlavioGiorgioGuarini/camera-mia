import {MathUtils, PerspectiveCamera, Quaternion, Vector3} from 'three'

const {smoothstep,lerp}=MathUtils
const target=new Vector3()
const onFoot=new Quaternion().setFromAxisAngle(new Vector3(0,1,0),Math.PI/2)
// Lift over the saddle before settling into the same pose used by the
// walking camera. The last four metres of the approach run along -X.
export function stepOff(cam:PerspectiveCamera,p:Vector3,left:number){
 if(left>=7.5)return
 const move=1-MathUtils.smootherstep(left,0,7.5)
 const settle=1-MathUtils.smootherstep(left,0,4)
 cam.position.x=lerp(cam.position.x,p.x,move)
 cam.position.z=lerp(cam.position.z,p.z,move)
 cam.position.y=lerp(cam.position.y,1.64,settle)
 cam.quaternion.slerp(onFoot,move)
}
/** Metres to go, on the clear stretch after the last threat. Bank across the
 * square, descend over the lamps, match the chase camera at the kerb. */
export const revealAt=82
export function piazzaCamera(cam:PerspectiveCamera,p:Vector3,left:number){
 const rise=smoothstep(left,1,69)
 const portrait=smoothstep(cam.aspect,.47,1.42)
 const side=lerp(1,13,portrait)
 const x=p.x+5.31+16*rise+Math.sin(rise*Math.PI)*5.8
 const y=2.283+rise*4.12+Math.sin(rise*Math.PI)*1.61
 const z=p.z-side*rise
 const arc=smoothstep(left,0,49)
 const away=Math.min(5.23,left)
 target.set(p.x-away-arc*(left*.63),1.03+arc*(11.7+2.55*portrait),p.z-1.42*rise)
 cam.position.set(x,y,z)
 cam.lookAt(target)
 cam.rotateZ(.025*Math.sin(Math.PI*rise))
}

// Enter through the moving leaves, then ease onto the ramp before the first relic.
export const releaseAt=10
export const thresholdTime=5.2
export const sealTime=1.65
export const rampPitch=-.13
export const unlock=(seconds:number)=>MathUtils.clamp((seconds-1.11)/2.31,0,1)
export function crossingAt(seconds:number){
 return 3.86*smoothstep(seconds,0,1.84)+(releaseAt-3.86)*smoothstep(seconds,2.77,thresholdTime)
}

export function throughXII(cam:PerspectiveCamera,initial:Quaternion,t:number,d:number,floor:number){
 const sway=Math.sin(Math.PI*d/releaseAt)
 cam.position.set(97.5-d,floor+1.64-.13*sway+.023*Math.sin(d*3.4)*sway,.27*sway*Math.cos(d*.55))
 const look=smoothstep(t,1.91,3.98)
 const lastY=floor+1.64+(97.5-releaseAt-82.64)*Math.tan(rampPitch)
 target.set(92-9.36*look,1.62+.42*Math.cos(t*2.7)*(1-look)-1.12*look+(lastY-.5)*smoothstep(t,4.24,thresholdTime),0)
 cam.lookAt(target)
 cam.quaternion.slerp(initial,1-smoothstep(t,0,.93))
}
