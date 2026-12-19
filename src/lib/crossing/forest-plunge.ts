import type {Breach} from './forest-breach'
type Point={x:number;z:number}
const ramp=(t:number)=>Math.min(1,Math.max(0,t))
const smooth=(t:number)=>ramp(t)**2*(3-2*ramp(t))

// One actor. The upward jump starts from the actual pursuer, and the
// descent is locked to the roof, even if the player leaves immediately.
export function plunge(index:number,site:Point&{y:number},from:Point){
 const origin={x:from.x,z:from.z}
 let elapsed=0
 function step(dt:number,player:Point,reduced:boolean,clear:boolean){
  const before=elapsed
  elapsed+=dt
  const t=elapsed,landing=1.94
  const touch=before<landing&&t>=landing
  const d=Math.hypot(site.x-player.x,site.z-player.z)
  const lift=18*smooth((t-.18)/.69)
  const drop=18*(1-ramp((t-.96)/.98)**2)
  const broken=t>=.96&&drop<=site.y
  const rise=t<.94?lift:drop
  // Keep the flight clock for the roof strike, but in reduced motion
  // finish fading before liftoff and reveal only after ground contact.
  const flight=reduced?smooth(t/.18)*(1-smooth((t-landing)/.25)):
    smooth((t-.5)/.33)*(1-smooth((t-1.06)/.22))
  const fade=flight+smooth((t-2.85)/.31)*(1-smooth((t-3.23)/.33))
  const shot:Breach={
   mark:site,move:t<.94||t>3.19?origin:site,
   cue:before===0?'launch':touch?'impact':before<3.19&&t>=3.19?'blink':undefined,
   hit:touch&&clear&&d<2.61,ghost:t<landing||t>2.91,
   rise,launch:reduced?0:1-smooth((t-.19)/.39),fall:reduced?0:smooth((t-1.16)/.41)*(1-smooth((t-1.79)/.16)),
   warn:t<landing?Math.max(.01,t/landing):0,slam:smooth((t-1.78)/.16)*(1-smooth((t-2.1)/.55)),
   dissolve:fade
  }
  return {shot,broken,finished:t>=3.57}
 }
 return {index,site,origin,step}
}
