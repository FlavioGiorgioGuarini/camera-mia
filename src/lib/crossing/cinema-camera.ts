// Distances are in metres, angles in radians. All shots stop on the exact
// first-person pose that will take over on the next game tick.
const {atan2,cos,sin,PI,tan}=Math
function step(t:number){
 const a=Math.max(0,Math.min(1,t))
 return a*a*(3-2*a)
}
export const thresholdZ=2
export const gateZ=-19
export const hallShift=gateZ-4.52
export const lobbyExit=-91.38

export function entrance(t:number,eye:number){
 const u=step(t)
 const open=step((t-.109)/.226)
 // Let the shutter clear the sightline before the dolly looks left.
 // Ease into a long view over the rail, then pick up the red cinema gate.
 const glance=step((t-.264)/.25)*(1-step((t-.694)/.306))
 const lean=step((t-.243)/.283)*(1-step((t-.645)/.335))
 const dolly=.61*step((t-.074)/.428)+.39*u
 return {open,x:.96*u-1.62*lean,y:eye+.53*lean,z:4.52-5.54*dolly,
  yaw:.11*u+glance*(.98-.31*u),pitch:.042-.222*u-.59*glance}
}

export function approach(t:number,x:number,z:number,yaw:number,pitch:number,final=false){
 // The doors retract into the jambs. Even a player standing next to the
 // jamb must have cleared it laterally before the camera advances.
 const center=step(t/(final?.57:.6)),forward=step((t-.19)/.81)
 const end=final?lobbyExit-.1:hallShift+.1
 const look=1-step(t/(final?.31:.46))
 return {open:step(t/(final?.435:.509)),x:x*(1-center),z:z+(end-z)*forward,
  yaw:atan2(sin(yaw),cos(yaw))*look,pitch:pitch*look}
}

// The curved screen is nearest at its bottom corners. Keep a margin for
// perspective and the upward pitch, including after landscape → portrait.
export function screenSeat(aspect:number,fov:number,eye:number){
 const tangent=tan(fov*PI/360),width=tangent*aspect
 const distance=Math.min(15,Math.max(7.5,.87+4.59/width))
 // A wider handset's native FOV otherwise leaves the film very small
 // after rotation. Reserve headroom and the strip below for subtitles.
 return {distance,pitch:atan2(3.19-eye,distance),zoom:Math.min(1.81*tangent,width*(distance-.87)/4.59)}
}

// Project the screen's centre with the *current* pose, before the engine
// copies it into Three's camera. Keep the angular guard for very wide FOVs.
export function watchingScreen(x:number,z:number,eye:number,yaw:number,pitch:number,
 camera:{aspect:number,fov:number,zoom:number}){
 const dz=5.11+z,dy=3.19-eye
 const forward=cos(yaw)*dz+sin(yaw)*x,right=sin(yaw)*dz-cos(yaw)*x
 const up=cos(pitch)*dy-sin(pitch)*forward
 const depth=cos(pitch)*forward+sin(pitch)*dy
 const half=depth*tan(camera.fov*PI/360)/camera.zoom
 return depth>0 && Math.abs(right)<half*camera.aspect*.8 && Math.abs(up)<half*.8
   && forward>.89*Math.hypot(x,dz) && Math.abs(pitch-atan2(dy,Math.hypot(x,dz)))<.49
}

// An auditorium is placed behind the selected opening. Its screen faces the
// viewer on both sides of the foyer. Only one auditorium is resident at a time.
export const doorZ=(id:number)=>-4-id*5
export const side=(id:number)=>id%2?1:-1
export const hinge=1.02,wallX=2.89,backZ=11.86
export function spans(s:number){
 const result:{middle:number,length:number}[]=[]
 let edge=4.5
 for(let i=0;i<17;i++)if(side(i)===s){
  const next=doorZ(i)+hinge
  result.push({middle:(edge+next)/2,length:edge-next})
  edge=doorZ(i)-hinge
 }
 result.push({middle:(edge-92.5)/2,length:edge+92.5})
 return result
}
export function theatreMount(id:number){
 const s=side(id)
 return {x:s*(wallX+backZ),z:doorZ(id),yaw:-s*PI/2}
}
export type Start={x:number,z:number,yaw:number,pitch:number}
export function walkIn(id:number,t:number,from:Start,eye:number,aspect:number,fov:number){
 const s=side(id),theatre=theatreMount(id),seat=screenSeat(aspect,fov,eye)
 const face=step(t/.397),align=step(t/.448)
 const yaw=theatre.yaw+atan2(sin(from.yaw-theatre.yaw),cos(from.yaw-theatre.yaw))*(1-face)
 const glide=step((t-.377)/.623)
 const push=step((t-.335)/.41)
 // Allow a viewer beside a hinge to step back into the sightline first.
 // The camera is on the centreline well before it can touch either leaf.
 const x=from.x*(1-align)+s*align*(1.12+(wallX-1.12)*push+(backZ+5.11-seat.distance)*glide)
 const z=from.z+(theatre.z-from.z)*align
 const pitch=from.pitch*(1-face)+seat.pitch*step((t-.45)/.55)
 const open=step((t-.232)/.396)
 const bob=.024*sin(4*PI*t)*sin(t*PI)**2
 return {x,y:eye+bob,z,yaw,pitch,open,zoom:1+(seat.zoom-1)*glide}
}
export function walkOut(id:number,t:number,eye:number){
 const s=side(id),pan=step((t-.29)/.71)
 return {x:s*(1.12*(1-pan)),y:eye,z:doorZ(id),yaw:-s*PI/2*(1-pan),
  pitch:0,open:1-step(t/.536),zoom:1}
}
