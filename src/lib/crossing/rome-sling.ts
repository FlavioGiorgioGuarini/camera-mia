import * as T from 'three'

// All stations, the trolley and the rider sample this same line in world metres.
export const span=46.9, anchor=-94.1, fall=11.04
export const cablePoint=(s:number)=>new T.Vector3(anchor-s*span,28.52-fall*s-4.44*s*(1-s),0)
export const slope=(s:number)=>Math.atan2(-fall-4.44*(1-2*s),span)
const {clamp,smoothstep}=T.MathUtils
export const landing=new T.Vector3(-141,16.64,0)
export const duration=(still:boolean)=>still?1.32:5.86
export function descent(elapsed:number,still:boolean,aspect:number){
 const time=clamp(elapsed/duration(still),0,1)
 const start=smoothstep(time,0,.148),end=smoothstep(time,.88,1)
 const u=clamp((time-.148)/.732,0,1)
 // Linear acceleration followed by a shorter brake section. Position and speed
 // stay continuous at the changeover, including on variable refresh displays.
 const k=.74,v=u<k?u/k:(1-u)/(1-k)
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
