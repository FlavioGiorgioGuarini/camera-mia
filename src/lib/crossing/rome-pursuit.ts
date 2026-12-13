// Passage distances are metres along the centreline. Use a continuous pursuit,
// including the recovery after a failed grab, instead of teleporting the runner.
export const riseDuration=4.2
const sat=(u:number)=>Math.min(1,Math.max(0,u))
export function ease(t:number,lo:number,hi:number){
 const u=sat((t-lo)/(hi-lo));return u*u*(3-2*u)
}
export function emergence(time:number){
 const arise=ease(time,.56,2.38),pounce=ease(time,2.74,3.38)
 return {arise,pounce,reach:pounce*(1-ease(time,3.67,riseDuration)),at:7.6+1.12*pounce,
  close:ease(time,2.43,3.59)}
}
export function chase(start:number){
 let at=Math.max(0,start),stride=0,cool=0,wind=0
 function step(dt:number,player:number,count:number,scale:number,mild:boolean){
  cool=Math.max(0,cool-dt)
  const gap=Math.abs(player-at)
  // The legionary gains on a distant runner and telegraphs the last lunge.
  // At close range a sprint can still break contact, even without shop items.
  const pace=(mild?2.83:4.51+count*.085)+(mild?5.77:5.09)*ease(gap,9,21)
  const recovery=ease(cool,0,.62),was=stride
  const forward=Math.min(Math.max(0,gap-2.27),dt*pace*(1-recovery))
  at=Math.max(0,at+Math.sign(player-at)*forward)
  stride+=forward/scale
  const armed=!cool&&gap<4.92
  wind=sat(wind+(armed?dt*2.85:-dt*4.4))
  const strike=wind>=1&&Math.abs(player-at)<3.19
  if(strike)cool=mild?3.7:2.6
  const beat=Math.floor(stride/2.8)
  return {at,stride,contact:beat>Math.floor(was/2.8),left:!!(beat%2),reach:wind,strike}
 }
 return {step}
}
