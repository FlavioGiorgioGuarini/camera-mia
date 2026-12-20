// A radius of one reaches the top of the screen. The front travels over
// the actual game canvas, using the same polar curve as the mercury rim.
// This avoids copying frames between two WebGL contexts on mobile.
export const liquidLayer=2
export function reach(t:number,aspect:number){
 return (t*t*(3-2*t)*1.17*Math.hypot(aspect,1))-.012
}
export function flank(a:number,t:number){
 return 1+.067*Math.sin(3*a+4*t)+.042*Math.cos(5*a-5*t)+.024*Math.sin(8*a+6*t)
}
export function opening(t:number,aspect:number){
 const r=Math.max(0,reach(t,aspect))
 const points=[]
 for(let i=0;i<112;i++){
  const a=i*Math.PI/56,d=r*flank(a,t)
  points.push((50+50*d*Math.cos(a)/aspect).toFixed(3)+'% '+(50-50*d*Math.sin(a)).toFixed(3)+'%')
 }
 return 'polygon('+points.join(',')+')'
}
export function rendezvous(aspect:number,fov:number){
 // The tilted frame has an opening of 612 x 1120 mm. Even under a
 // receding wave, no wall should be visible when the boat comes into view.
 return Math.min(.436,.245/aspect)/Math.tan(fov*Math.PI/360)
}
// Ignore an isolated loading stall. At a sustained low refresh rate let
// the camera keep pace, with at least ten samples per second of animation.
function visualStep(limit:number){
 let slow=0
 return (dt:number)=>{
  slow=dt>limit?slow+1:0
  return Math.min(slow>=3?.1:limit,Math.max(0,dt))
 }
}
export function gateClock(){
 let travel=0,unfold=0,bypassed=false
 const approach=visualStep(.045),reveal=visualStep(.052)
 let settle:()=>void
 const ready=new Promise<void>(ok=>{settle=ok})
 function finish(){
  travel=1;settle()
 }
 return {
  ready,
  advance(dt:number){
   travel=Math.min(1,travel+approach(dt)/1.18)
   return travel
  },
  painted(){if(travel===1)finish()},
  cancel(){bypassed=true;finish()},
  get canOpen(){return !bypassed&&travel===1},
  peel(dt:number,duration:number){
   unfold=Math.min(1,unfold+reveal(dt)/duration)
   return unfold
  }
 }
}
