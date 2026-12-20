import * as T from 'three'

// All stations, the trolley and the rider sample this same line in world metres.
export const span=46.9, anchor=-94.1, fall=11.04
export const cablePoint=(s:number)=>new T.Vector3(anchor-s*span,28.52-fall*s-4.44*s*(1-s),0)
export const slope=(s:number)=>Math.atan2(-fall-4.44*(1-2*s),span)
const {clamp,smoothstep}=T.MathUtils
export const landing=new T.Vector3(-141,16.64,0)
export const duration=(still:boolean)=>still?1.32:5.86
const acceleration=.74,runStart=.148,runLength=.732
// Distance along the sagging wire, measured from the first wheel position.
// Integrate sqrt(span² + (dy/ds)²) instead of spinning for horizontal travel.
function arc(s:number){
 const dy=8.88*s-fall-4.44
 return (dy*Math.hypot(span,dy)+span*span*Math.asinh(dy/span))/17.76
}
const mount=arc(.008)
export const wheelAngle=(s:number)=>(mount-arc(s))/.059

// Keep the reverse angle on the same timeline as the trolley. For reduced
// motion cut between stationary views and hold the line during the reply.
export function rideTimeline(still:boolean){
 const cut=still?.24:1.42,back=cut+2.52,word=cut+.84
 const stretch=duration(still),end=stretch+(still?back-cut:0)
 const elapsed=(t:number)=>still?t-clamp(t-cut,0,back-cut):t
 const when=(u:number)=>{
  const t=(runStart+runLength*u)*stretch
  return t+(still&&t>cut?back-cut:0)
 }
 // Invert the two quadratics in descent to find the crossing of each joint.
 const joint=(d:number)=>when(d<acceleration?Math.sqrt(d*acceleration):1-Math.sqrt((1-d)*(1-acceleration)))
 const seams=Array.from({length:9},(_,i)=>joint((i+1)/10))
 return {still,cut,back,word,end,elapsed,seams,grip:stretch*runStart*2/3,
  start:when(0),peak:when(acceleration),stop:when(1),brake:joint(.975)}
}
export type RideTimeline=ReturnType<typeof rideTimeline>
export function descent(elapsed:number,still:boolean,aspect:number){
 const time=clamp(elapsed/duration(still),0,1)
 const start=smoothstep(time,0,runStart),end=smoothstep(time,runStart+runLength,1)
 const u=clamp((time-runStart)/runLength,0,1)
 // Linear acceleration followed by a shorter brake section. Position and speed
 // stay continuous at the changeover, including on variable refresh displays.
 const k=acceleration,v=u<k?u/k:(1-u)/(1-k)
 const at=u<k?u*u/k:1-(1-u)*(1-u)/(1-k)
 const s=.008+at*.971,foot=cablePoint(s),motion=still?0:start*(1-end)
 const narrow=1-smoothstep(aspect,.44,.98)
 const lean=motion*(.025*Math.sin(u*11)+.04*Math.sin(u*6))*v
 const pitch=motion*(-.128-.045*v+.064*Math.sin(u*6.28))
 const drop=motion*.045*Math.sin(u*10)*v
 const retreat=still?1:0
 const eye=foot.clone().add(new T.Vector3(.58+narrow*.102+retreat*.09,-.976+drop,-.012*v*motion))
 eye.lerp(landing,end)
 return {s,foot,eye,v,at,u,lean,pitch:pitch*(1-end),start,end,narrow,
  reach:still?0:smoothstep(time,.039,.135)*(1-smoothstep(time,.888,.966)),
  grip:still?0:smoothstep(time,.105,.148)*(1-smoothstep(time,.88,.929)),
  done:time>=1}
}
