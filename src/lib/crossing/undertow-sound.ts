// One short stereo cue on the same timeline as the dive. All sound is
// synthesised here. The highest partial is below 2 kHz.
const length=6.55,rate=12000,tau=Math.PI*2
function* render(ctx:AudioContext,rescued:boolean):Generator<void,AudioBuffer>{
 const buffer=ctx.createBuffer(2,Math.ceil(rate*length),rate)
 const left=buffer.getChannelData(0),right=buffer.getChannelData(1)
 let seed=12617
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 let remaining=4800
 function* mix(start:number,duration:number,pan:number,amp:number,wave:(t:number)=>number){
  const first=Math.round(start*rate),end=Math.min(left.length,first+Math.round(duration*rate))
  const l=amp*Math.sqrt((1-pan)*.5),r=amp*Math.sqrt((1+pan)*.5)
  for(let i=first;i<end;i++){
   const y=wave((i-first)/rate)
   left[i]+=y*l;right[i]+=y*r
   if(!--remaining){remaining=4800;yield}
  }
 }
 // Two independently filtered streams of trapped air. A narrow, dark
 // band wells up beneath the wave and retreats as the wreck rolls over.
 for(const side of [-1,1]){
  let low=0,mid=0
  yield* mix(0,4.7,side*.77,.201,t=>{
   mid+=(2*rand()-1-mid)*.148;low+=(mid-low)*.046
   return (mid-low)*Math.min(t*4,1)*Math.exp(-t*.92)*(.83+.17*Math.sin(6*t+side))
  })
 }
 // Larger bubbles speak lower and for longer. Each contracts as it
 // escapes, so the resonance climbs just after the initial release.
 for(const [onset,count,side] of [[.06,22,-.58],[.59,14,.62],[1.84,8,-.4],[4.12,6,.45]]){
  for(let i=0;i<count;i++){
   const size=rand(),hz=318+1020*size*size,life=.18-.109*size
   yield* mix(onset+rand()*.83,life,side+(rand()-.5)*.64,.019+rand()*.048,t=>{
    const u=t/life
    return Math.sin(tau*hz*t*(.83+.28*u))*Math.min(1,t*620)*Math.exp(-6.8*u)
   })
  }
 }
 // A stressed rib of the hull bends through the A in the score.
 yield* mix(.74,2.52,-.27,.086,t=>{
  const phase=tau*(92*t-5.3*t*t)+.21*Math.sin(19*t)
  const strain=Math.sin(Math.PI*t/2.52)**2*(.73+.27*Math.sin(16*t+.7*Math.sin(3*t)))
  return strain*(Math.sin(phase)+.47*Math.sin(2.033*phase)+.31*Math.sin(3.13*phase))
 })
 // The cage rings as it passes. A returned signal adds the upper fifth.
 for(const [delay,hz,gain,pan] of [[0,220,.061,-.27],[.028,442,.044,.03],[.16,659.26,rescued?.052:0,.38],[.32,886,rescued?.022:.004,.55]]){
  yield* mix(3.24+delay,1.58,pan,gain,t=>{
   const curve=tau*hz*(1.021*t-.019*t*t)
   return Math.sin(curve)*Math.min(t*18,1)*Math.exp(-3.9*t)
  })
 }
 for(const onset of [2.77,3.98,5.04,5.99]){
  for(const [delay,hz,amp] of [[0,83,.145],[.171,114,.076]]){
   yield* mix(onset+delay,.35,0,amp,t=>{
    const phase=tau*hz*(t-.95*t*t)
    return (Math.sin(phase)+.35*Math.sin(2*phase))*Math.min(1,t*62)*Math.exp(-17*t)
   })
  }
 }
 for(let i=Math.ceil(left.length-1-.48*rate);i<left.length;i++){
  const fade=(left.length-1-i)/(.48*rate)
  left[i]*=fade;right[i]*=fade
 }
 return buffer
}

// The whitecap travels from port to starboard. Sum two bands of turbulent
// air, a common low surge and the short compression of the water hitting
// the gunwale. The high band closes first as the listener goes under.
function* breaker(ctx:AudioContext):Generator<void,AudioBuffer>{
 const hz=24000,count=Math.ceil(7.31*hz)
 const buffer=ctx.createBuffer(2,count,hz)
 let seed=9103
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 const gate=(x:number)=>{const u=Math.max(0,Math.min(1,x));return u*u*(3-2*u)}
 const left=buffer.getChannelData(0),right=buffer.getChannelData(1)
 const slow=[0,0],mid=[0,0],air=[0,0]
 let rumble=0,sub=0
 for(let i=0;i<count;i++){
  const t=i/hz
  rumble+=.028*(rand()-rumble)
  sub+=.007*(rumble-sub)
  for(let ear=0;ear<2;ear++){
   const h=t-ear*.14,white=rand()
   slow[ear]+=.039*(white-slow[ear])
   mid[ear]+=.18*(white-mid[ear])
   air[ear]+=.78*(white-air[ear])
   const distance=gate(h/5.6)
   const chop=.74+.17*Math.sin(h*3.93+ear*.94)+.09*Math.sin(13.13*h)
   const comb=.21*gate((h-1.6)/1.3)+.79*gate((h-4.1)/2.54)
   const foam=(air[ear]-mid[ear])*(.054+.16*comb)*chop*(1-gate((t-6.57)/.37))
   const body=(mid[ear]-slow[ear])*(.145+.37*comb)*(1-gate((t-6.55)/.52))
   const crest=(rumble-sub)*1.62+slow[ear]*.48
   const x=h-6.47
   const slam=x>0?.25*Math.sin(tau*(90*x-59*x*x))*Math.min(x*32,1)*Math.exp(-5*x):0
   const env=gate(t/1.49)*(.15+.85*distance)*(1-gate((t-6.59)/.71))
   ;(ear?right:left)[i]=.69*Math.tanh((crest+foam+body+slam)*env*1.52)
  }
  if(i%3600===3599)yield
 }
 return buffer
}

export function breakerSound(ctx:AudioContext,fx:GainNode){
 return player(ctx,fx,breaker,7.31)
}
export function undertowSound(ctx:AudioContext,fx:GainNode){
 return player(ctx,fx,render,length)
}

function player(ctx:AudioContext,fx:GainNode,make:typeof render,duration:number){
 let cue:AudioBuffer|undefined,bright=false,disposed=false
 let preparing:ReturnType<typeof render>|undefined
 let active:{node:AudioBufferSourceNode,gain:GainNode,start:number}|undefined
 function pause(){
  if(!active)return
  const {node,gain}=active,now=ctx.currentTime
  active=undefined
  gain.gain.cancelScheduledValues(now)
  gain.gain.setTargetAtTime(0,now,.002)
  node.stop(now+.012)
 }
 function tick(t:number,rescued:boolean){
  if(disposed)return
  if(!Number.isFinite(t)||t>=duration||t< -8){pause();return}
  // The last possible reply is already in by this point. Prepare before
  // impact so the wave's busiest frame need not also synthesise the cue.
  if(bright!==rescued){
   pause();bright=rescued;cue=preparing=undefined
  }
  // Amortise the synthesis over several frames. A direct seek into
  // the shot requires the whole buffer, but still starts at the seek time.
  while(!cue){
   preparing??=make(ctx,bright)
   const step=preparing.next()
   if(step.done){cue=step.value;preparing=undefined}
   else if(t<0)return
  }
  if(t<0){pause();return}
  const now=ctx.currentTime
  if(active&&Math.abs(now-active.start-t)<.12)return
  pause()
  const gain=ctx.createGain(),node=ctx.createBufferSource()
  node.buffer=cue
  node.connect(gain);gain.connect(fx)
  gain.gain.value=0;gain.gain.setTargetAtTime(1,now,.002)
  node.onended=()=>{node.disconnect();gain.disconnect()}
  active={node,gain,start:now-t}
  node.start(now,t)
 }
 return {tick,pause,dispose(){disposed=true;pause();cue=preparing=undefined}}
}
