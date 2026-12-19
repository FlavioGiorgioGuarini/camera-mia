import type {World} from './api'

type Cue=Parameters<World['sound']>[0]
const span={chime:1.35,click:.088,growl:1.85,impact:1.3,pulse:.48,rush:2.7,step:.24}
const {sin,exp,PI,min,max}=Math
const rate=22050,tau=2*PI

// Camera right in the horizontal plane for a YXZ camera. Keep the opposite
// ear audible and converge towards the centre when standing over the clue.
export function bearing(dx:number,dz:number,yaw:number){
 return .88*(dx*Math.cos(yaw)-dz*sin(yaw))/max(.8,Math.hypot(dx,dz))
}

// Render one short mono take on first use. Material transients and tonal
// tails use separate envelopes. The shared mix handles level and ducking.
function take(ctx:BaseAudioContext,kind:Cue){
 const buffer=ctx.createBuffer(1,Math.ceil(rate*span[kind]),rate)
 const out=buffer.getChannelData(0)
 let seed=1873,low=0,mid=0,air=0,phase=0
 for(let i=0;i<out.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const t=i/rate,n=seed/2147483648-1
  low+=.032*(n-low);mid+=.162*(n-mid);air+=.64*(n-air)
  const grit=air-mid,wind=mid-low
  let v=0
  switch(kind){
   case 'chime':{
    // Tuned metal with a slightly detuned companion mode.
    const a=tau*522*t
    v=.097*exp(-3.9*t)*(sin(a)+.32*sin(a*1.006))+
      .044*exp(-5.3*t)*sin(a*1.499)+.03*exp(-8.1*t)*sin(a*2.71)+.041*grit*exp(-198*t)
    break
   }
   case 'click':{
    const catchAt=max(0,t-.021)
    v=(.17*grit+.099*sin(tau*1180*t))*exp(-174*t)+
      .062*sin(tau*592*catchAt)*exp(-103*catchAt)
    break
   }
   case 'step':{
    const toe=max(0,t-.068)
    v=(.22*wind+.125*sin(tau*(128-115*t)*t))*exp(-32*t)
      +(.068*sin(tau*82*toe)+.061*grit*min(1,toe*260))*exp(-28*toe)
    break
   }
   case 'pulse':{
    const echo=max(0,t-.147)
    v=.28*sin(tau*65*t)*exp(-21*t)+.145*sin(tau*76*echo)*exp(-19*echo)
    break
   }
   case 'impact':
    phase+=tau*(41+108*exp(-29*t))/rate
    v=.281*sin(phase)*exp(-6*t)+.062*sin(phase*2.12)*exp(-10*t)+
      .39*wind*exp(-17*t)+.167*grit*exp(-75*t)
    break
   case 'growl':{
    phase+=tau*(51+34*exp(-1.9*t)+3.7*sin(28*t)+1.4*sin(73*t))/rate
    const chest=.094*sin(phase)+.055*sin(phase*2.02)+.032*sin(phase*3)
    v=(chest+.15*wind+.018*grit)*(.81+.19*sin(39*t))*(1-exp(-40*t))*exp(-2.31*t)
    break
   }
   case 'rush':{
    const u=t-.79,pass=1/(1+u*u*7.9)
    phase+=tau*(41+34/(1+exp(u*12)))/rate
    v=(.46*low+.13*wind+.035*pass*grit+.085*sin(phase))*pass*min(1,t*3)
   }
  }
  out[i]=v*min(1,i/41,(out.length-1-i)/180)
 }
 return buffer
}

export function effects(ctx:BaseAudioContext,bus:AudioNode){
 const library=new Map<Cue,AudioBuffer>()
 const active=new Map<AudioBufferSourceNode,GainNode>()
 let serial=0
 function play(kind:Cue,pan=0){
  let buffer=library.get(kind)
  if(!buffer){buffer=take(ctx,kind);library.set(kind,buffer)}
  const sample=ctx.createBufferSource(),stereo=ctx.createStereoPanner()
  sample.buffer=buffer
  if(kind==='step'||kind==='impact'||kind==='growl')
   sample.playbackRate.value=.969+.021*((++serial)%4)
  stereo.pan.value=Number.isFinite(pan)?max(-1,min(1,pan)):0
  const gate=ctx.createGain()
  sample.connect(stereo).connect(gate).connect(bus)
  active.set(sample,gate)
  sample.onended=()=>{
   sample.disconnect();stereo.disconnect();gate.disconnect();active.delete(sample)
  }
  sample.start()
 }
 function stop(){
  // Short fade before stopping also covers a rapid pause/resume. Do not
  // reconnect a pending effect to the bus on a new chapter.
  const now=ctx.currentTime
  for(const [sample,gate] of active){
   gate.gain.setValueAtTime(1,now)
   gate.gain.linearRampToValueAtTime(0,now+.012)
   sample.stop(now+.012)
  }
  active.clear()
 }
 return {play,stop}
}
