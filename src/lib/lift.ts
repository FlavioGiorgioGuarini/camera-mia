// Position a souvenir relative to its resting point. The first and last
// parts of a turn lift and set it back down, with no yaw while in contact.
export type MemoryObject='ring'|'tape'
export const stride=(id:MemoryObject)=>Math.PI/(id==='ring'?3:1)
function ease(t:number){
 const u=Math.min(1,Math.max(0,t))
 return u*u*(3-2*u)
}
export function pickup(id:MemoryObject,from:number,to:number,seconds:number){
 const lift=ease(seconds/.248)*(1-ease((seconds-.542)/.214))
 const step=ease((seconds-.16)/.503)
 const roll=Math.sin(Math.PI*step)
 const tape=id==='tape'
 return {
  yaw:from+(to-from)*step,
  y:lift*(tape?.047:.018),z:lift*(tape?.029:.011),
  x:lift*(tape?-.119:.18),tilt:roll*(tape?.108:-.21),
  opacity:1-.77*lift
 }
}
// Integrate the transport's acceleration and coast to a stop. A side B play
// runs the same wheels backwards when viewed from the A side.
export function wind(side:0|1,t:number){
 const u=Math.max(0,Math.min(5.67,t-.12)),r=.245
 const run=(x:number)=>x<r?r*((x/r)**3-.5*(x/r)**4):x-r/2
 return (side?1:-1)*(u<2.835?run(u):5.67-r-run(5.67-u))
}
