// Fixed metres along Salt Road. The final straight gives time to see the
// washout and set the brakes even when the previous gate took a hit.
export const detour=[69,41,13,-15,-43,-71,-99]
export const lanes=[1,-1,1,-1,-1,1,-1]
export const roadEnd=-132
const clamp=(v:number,lo:number,hi:number)=>Math.max(lo,Math.min(v,hi))
export function gearbox(){
 let x=0,z=94,steer=0,brake=0,rolling=8,next=0,stopping=false
 return function advance(dt:number,right:number,forward:number,handbrake:boolean,mild:boolean){
  const entering=next===lanes.length
  // At the washout a single press latches the brake. The assistance profile
  // does this automatically. A missed stop costs health, never a skip ahead.
  const remaining=z-roadEnd
  const stopSpeed=Math.sqrt(Math.max(1.7,remaining*8.6))
  const cruise=(mild?10.7:14.1)+(forward>.4?1.64:0)
  const demand=stopping?Math.min(cruise,stopSpeed):cruise
  const steering=entering?clamp(-x*.46,-1,1):clamp(right,-1,1)
  steer+=(steering-steer)*(1-Math.exp(-11*dt))
  x=clamp(x+steer*dt*6.66,-3.39,3.39)
  brake=Math.max(0,brake-dt)
  const target=brake>0?demand*.57:demand
  const v=rolling
  rolling+=clamp(target-rolling,-dt*(brake>0?35:7.7),dt*8.4)
  z=Math.max(roadEnd,z-dt*(v+rolling)*.5)
  let hit=-1,pass=-1,damage=0
  if(!entering&&z-detour[next]<=2.18){
   if(x*lanes[next]<1.24){hit=next;damage=mild?114:263;brake=.83}
   else pass=next
   next++
  }
  // Latch on the crossing frame too. A single tap at the last board
  // must not be lost or flash a brake prompt while assistance is on.
  if(next===lanes.length&&(forward<-.35||handbrake||mild))stopping=true
  const done=z===roadEnd
  if(done&&!mild&&rolling>6)damage=Math.round(260*clamp((rolling-6)/7,0,1))
  return {x,z,steer,brake,rolling,next,hit,pass,damage,done,stopping}
 }
}
