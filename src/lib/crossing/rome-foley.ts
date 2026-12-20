import type {World} from './api'
import type {RideTimeline} from './rome-sling'
type Cue=(at:number,hz:number,end:number,duration:number,level:number,pan:number,noise?:boolean)=>void

// Dedicated effects bus. Gain follows the game's effects volume and pause ramp.
export function vaultAudio(audio:World['audio']){
 const sources=new Set<AudioScheduledSourceNode>()
 function stop(node:AudioScheduledSourceNode,end?:number){
  sources.add(node)
  node.onended=()=>{sources.delete(node);node.disconnect()}
  if(end!==undefined)node.stop(end)
 }
 function knock(hz:number,end:number,duration:number,level:number,pan:number,delay=0,noise=false,origin?:number){
  if(!audio)return
  const {ctx,fx}=audio,t=(origin??ctx.currentTime)+delay
  const g=ctx.createGain(),p=ctx.createStereoPanner()
  p.pan.value=pan;g.connect(p).connect(fx)
  g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(level,t+.006)
  g.gain.exponentialRampToValueAtTime(.00001,t+duration)
  if(noise){
   const b=ctx.createBiquadFilter(),n=ctx.createBufferSource()
   n.buffer=audio.noise;b.type='bandpass';b.frequency.setValueAtTime(hz,t);b.Q.value=1.2
   b.frequency.exponentialRampToValueAtTime(end,t+duration)
   n.connect(b).connect(g);n.start(t,.19);stop(n,t+duration)
   return n
  }else{
   const o=ctx.createOscillator();o.frequency.setValueAtTime(hz,t);o.frequency.exponentialRampToValueAtTime(end,t+duration)
   o.connect(g);o.start(t);stop(o,t+duration)
   return o
  }
 }
 const live:Cue=(at,hz,end,duration,level,pan,noise)=>knock(hz,end,duration,level,pan,at,noise)
 function latch(pan:number,low=false,at=0,cue=live){
  cue(at,1930,311,.18,.1,pan,true)
  cue(at+.009,low?193:342,111,.154,.086,pan)
  cue(at+.024,919,762,.24,.032,pan)
  cue(at+.043,3300,534,.22,.11,pan,true)
 }
 function collect(index:number){
  const hz=146.83*2**([0,7,10,3,7,12,10,17,15,7,12,19][index]/12),pan=index%2?-.5:.5
  knock(680,131,.14,.12,pan,0,true)
  knock(hz,hz*.995,1.42,.09,pan)
  knock(hz*2.013,hz*2,1.21,.042,-pan*.5,.038)
  knock(hz*1.49,hz*1.5,1.67,.028,-pan,.097)
 }
 // Friction from a looped noise source, plus the metal wheel and its bearing.
 function travel(plan:RideTimeline,offset:number){
  if(!audio||audio.ctx.state!=='running'||offset>=plan.end)return
  const {start,peak,stop:brakeEnd,cut,back,still}=plan
  const velocity=(at:number)=>{
   const t=plan.elapsed(at)
   return Math.max(0,Math.min((t-start)/(plan.elapsed(peak)-start),(brakeEnd-at)/(brakeEnd-peak)))
  }
  const cancel=sequence(offset,cue=>{
   latch(-.21,false,plan.grip,cue)
   for(const at of plan.seams)cue(at,780,172,.081,.036*velocity(at),0,true)
   latch(.31,true,plan.brake,cue)
  })
  if(offset>=brakeEnd)return cancel
  const {ctx,fx}=audio,output=ctx.createGain(),wind=ctx.createGain(),rim=ctx.createGain()
  const b=ctx.createBiquadFilter(),n=ctx.createBufferSource(),motor=ctx.createOscillator()
  const tooth=ctx.createOscillator(),mix=ctx.createGain()
  output.gain.value=0;output.connect(fx);n.buffer=audio.noise;n.loop=true
  b.type='lowpass';b.Q.value=1.6;n.connect(b).connect(wind).connect(output)
  motor.type='triangle';motor.connect(rim).connect(output)
  tooth.type='sine';tooth.connect(mix).connect(output)
  wind.gain.value=.19;rim.gain.value=.043;mix.gain.value=.016
  // Schedule the speed curve and the wheel joints on the same clock.
  // At low frame rates no bearing impacts are lost or bunched together.
  const now=ctx.currentTime,origin=now-offset
  const points=still?[start,cut,back,peak,brakeEnd]:[start,peak,brakeEnd]
  function automate(param:AudioParam,base:number,range:number){
   param.setValueAtTime(base+range*velocity(offset),now)
   for(const at of points)if(at>offset)
    param.linearRampToValueAtTime(base+range*velocity(at),origin+at)
  }
  automate(output.gain,0,1)
  automate(b.frequency,190,1070)
  automate(motor.frequency,58,207)
  automate(tooth.frequency,352,642)
  const playing=[n,motor,tooth]
  for(const src of playing){src.start(now);stop(src,origin+brakeEnd+.06)}
  return ()=>{
   cancel?.()
   for(const src of playing)if(sources.has(src))src.stop()
  }
 }
 // Schedule the whole shot on the audio thread. On resume only queue
 // future transients, even if the pause cut through a multi-part sound.
 function sequence(offset:number,write:(cue:Cue)=>void){
  if(!audio||audio.ctx.state!=='running')return
  const start=audio.ctx.currentTime-offset
  const scheduled:AudioScheduledSourceNode[]=[]
  function cue(at:number,hz:number,end:number,duration:number,level:number,pan:number,noise=false){
   if(at<=offset)return
   const source=knock(hz,end,duration,level,pan,at,noise,start)
   if(source)scheduled.push(source)
  }
  write(cue)
  return ()=>{
   for(const node of scheduled)if(sources.has(node))node.stop()
  }
 }
 function wake(offset:number,mild:boolean){
  return sequence(offset,cue=>{
   const k=mild?.47:1
   cue(.45,112,29,1.63,.127*k,-.24)
   cue(.473,288,87,1.23,.16*k,.21,true)
   cue(.49,2350,190,1.07,.043*k,-.32,true)
   cue(1.36,285,128,.78,.062*k,-.32)
   cue(1.396,651,637,1.18,.026*k,.22)
   cue(1.36,920,3180,.6,.07*k,.14,true)
   cue(2.87,58,38,1.27,.138*k,0)
   cue(2.891,207,53,.71,.118*k,-.21)
   cue(2.882,965,113,.94,.18*k,.19,true)
   cue(2.998,203,114,1.84,.041*k,.02,true)
  })
 }
 function tread(left:boolean,range:number,bearing:number,mild:boolean){
  const v=(mild?.57:1)*Math.min(1,6/Math.max(1,range))
  const pan=Math.max(-.93,Math.min(.93,bearing+(left?-.13:.13)))
  knock(left?92:111,34,.39,.118*v,pan)
  knock(437,84,.34,.138*v,pan,0,true)
  knock(left?515:658,492,.43,.021*v,pan,.05)
  knock(221,76,.47,.057*v,-.68*pan,.151,true)
 }
 function threshold(offset:number){
  return sequence(offset,cue=>{
   for(const pan of [-.7,.7]){
    const later=pan>0?.14:0
    latch(pan,false,1.29+later,cue)
    cue(1.596+later,127,48,.84,.062,pan)
    cue(1.596+later,523,162,1.08,.104,pan,true)
    cue(1.686+later,287,248,.82,.014,pan)
    latch(pan,true,2.866+later,cue)
    cue(2.866+later,93,39,.63,.057,pan)
    cue(2.958+later,278,71,.52,.094,-pan,true)
   }
   for(const [i,t] of [.37,.86,1.36,3.27,3.74,4.2,4.67].entries()){
    cue(t,206,65,.19,.037,i%2?.13:-.13)
    cue(t+.016,860,104,.28,.044,i%2?.15:-.15,true)
   }
  })
 }
 function fireDoors(offset:number){
  return sequence(offset,cue=>{
   // Push bars, two differently loaded closers and a bass leak from the club.
   for(const side of [-1,1]){
    const at=side<0?.16:.255,pan=side*.57
    latch(pan,true,at,cue)
    cue(at+.17,620,114,.63,.048,pan,true)
    cue(at+.23,side<0?237:284,153,.48,.012,pan)
    cue(at+.98,176,81,.24,.046,pan)
    cue(at+.987,1630,400,.14,.046,pan,true)
   }
   for(let i=0;i<4;i++){
    const at=.417+i*60/161,level=.041+i*.012
    cue(at,111,46,.24,level,0)
    cue(at+.044,118,69,.31,level*.29,-.15,true)
   }
  })
 }
 return {threshold,latch,collect,travel,wake,tread,fireDoors,dispose(){for(const src of sources)src.stop();sources.clear()}}
}
