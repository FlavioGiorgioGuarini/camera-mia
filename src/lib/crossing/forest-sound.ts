import type {World} from './api'
import type {Phase} from './forest-hunt'

// All three beds are derived from the game's local noise buffer and two detuned
// partials. The shared effects bus handles pause, master volume and limiting.
export function forestSound(audio:World['audio']){
 if(!audio)return
 const {ctx,fx,noise}=audio
 const sources:AudioScheduledSourceNode[]=[]
 const nodes:AudioNode[]=[]
 const store=<T extends AudioNode>(n:T)=>{nodes.push(n);return n}
 const filter=(type:BiquadFilterType,hz:number,q:number)=>{
  const n=store(ctx.createBiquadFilter())
  n.type=type;n.frequency.value=hz;n.Q.value=q
  return n
 }
 const loop=(output:AudioNode,speed:number)=>{
  const n=store(ctx.createBufferSource());n.buffer=noise;n.playbackRate.value=speed;n.loop=true
  n.connect(output);n.start();sources.push(n);return n
 }
 const output=store(ctx.createGain());output.connect(fx);output.gain.value=.62
 const pan=store(ctx.createStereoPanner());pan.connect(output)
 const canopy=filter('lowpass',2200,.19),under=store(ctx.createGain())
 canopy.connect(under);under.connect(output);under.gain.value=.026
 loop(canopy,.87)
 const distance=filter('lowpass',620,.3);distance.connect(pan)
 const rasp=filter('bandpass',403,3.8);rasp.connect(distance)
 const air=store(ctx.createGain());air.gain.value=0;air.connect(rasp)
 const cable=loop(air,.5)
 const core=store(ctx.createGain());core.gain.value=0;core.connect(distance)
 function tone(hz:number){
  const n=store(ctx.createOscillator());n.type='triangle';n.frequency.value=hz;n.connect(core);n.start();sources.push(n);return n
 }
 const base=tone(45),upper=tone(92)
 const plink=filter('bandpass',2300,7);plink.connect(pan)
 const shell=store(ctx.createGain());shell.connect(plink);shell.gain.value=0
 loop(shell,.69)
 const slide=(p:AudioParam,v:number,d=.08)=>p.setTargetAtTime(v,ctx.currentTime,d)
 // Tension in the illuminated fibres rises in pitch just before they adapt.
 // The release falls away on the same side as the creature.
 const whine=store(ctx.createOscillator()),ring=store(ctx.createGain())
 whine.type='sine';whine.frequency.value=245;ring.gain.value=0
 whine.connect(ring);ring.connect(pan);whine.start();sources.push(whine)
 let last=-1,previous:Phase='still',on=true,wasSpent=false,wasLit=false
 function silence(){
  if(!on)return
  on=false;slide(output.gain,0,.085)
 }
 function update(t:number,phase:Phase,angle:number,near:number,clear:boolean,tension:number,mild:boolean,lit:boolean,spent:boolean,charge:number,hush=0){
  if(lit===wasLit&&spent===wasSpent&&phase===previous&&t-last<.035&&t>=last&&on)return
  on=true;last=t
  const side=-Math.sin(angle),behind=Math.max(0,-Math.cos(angle))
  const strain=phase==='coil'||phase==='surge'||phase==='strike'
  const effort=(.5+.5*Math.sin(t*2.7+.3*Math.sin(t*3)))**3
  const rasping=phase==='listen'?.1:phase==='search'?.28:strain?1:.54
  const vol=(.18+.82*near**1.5)*(clear?1:.39)
  const loss=spent&&!wasSpent&&wasLit
  if(loss){
   const start=ctx.currentTime
   whine.frequency.cancelScheduledValues(start);whine.frequency.setValueAtTime(887,start)
   whine.frequency.exponentialRampToValueAtTime(84,start+.34)
   ring.gain.cancelScheduledValues(start);ring.gain.setTargetAtTime(0,start,.113)
  }
  if(lit){
   if(!wasLit)whine.frequency.cancelScheduledValues(ctx.currentTime)
   slide(whine.frequency,245+635*charge*charge+.9*Math.sin(37*t),.038)
   slide(ring.gain,(.014+.019*charge)*vol)
  }else if(!spent&&wasLit)slide(ring.gain,0,.048)
  wasSpent=spent;wasLit=lit
  slide(output.gain,(mild?.36:.68)*(1-hush));slide(pan.pan,side*.89,.042)
  slide(under.gain,.026+.007*Math.cos(t*.98)-.021*tension)
  slide(distance.frequency,(clear?2630:388)*(1-.52*behind)+330*near)
  slide(base.frequency,46+14*effort+22*tension+3*Math.cos(.83*t))
  slide(upper.frequency,94+22*effort+56*tension+6*Math.sin(.71*t))
  slide(core.gain,(.038+.072*near)*vol*rasping)
  slide(cable.playbackRate,.47+.26*effort+.42*tension)
  slide(rasp.frequency,365+390*effort+930*tension)
  slide(air.gain,(.16+.38*effort)*vol*rasping)
  if(phase!==previous){
   if(['listen','coil','surge','strike','recoil'].includes(phase)){
    const start=ctx.currentTime
    plink.frequency.setValueAtTime(strain?1540:2460,start)
    plink.frequency.exponentialRampToValueAtTime(strain?3740:760,start+.38)
    const p=shell.gain;p.cancelScheduledValues(start);p.setValueAtTime(.0001,start)
    for(let i=0;i<3;i++){
     p.linearRampToValueAtTime((.36-i*.064)*vol,start+i*.087+.018)
     p.exponentialRampToValueAtTime(.0001,start+i*.087+.075)
    }
   }
   previous=phase
  }
 }
 function dispose(){for(const n of sources)n.stop();for(const n of nodes)n.disconnect()}
 return {update,silence,dispose}
}
