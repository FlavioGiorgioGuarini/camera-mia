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
 const width=tan(fov*PI/360)*aspect
 const distance=Math.min(15,Math.max(7.5,.87+4.59/width))
 return {distance,pitch:atan2(3.19-eye,distance),zoom:Math.min(1,width*(distance-.87)/4.59)}
}
