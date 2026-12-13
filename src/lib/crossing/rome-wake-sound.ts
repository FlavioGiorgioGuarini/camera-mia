import type {World} from './api'

type Cue='step'|'breath'
export const wakeRate=24000

// The two feet share one descending ground mode. A second, much lighter
// layer is the sound of windows rattling after the impact reaches them.
export function wakePCM(key:Cue,mild=false):[Float32Array,Float32Array]{
 const step=key==='step',rate=wakeRate,k=2*Math.PI/rate
 const n=Math.round(rate*(step?1.92:1.62))
 const air=new Float32Array(n),dry=new Float32Array(n)
 let seed=step?317:1291
 const noise=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648)-1
 if(step){
  let pitch=99,phase=0,tail=1,strike=1,grit=0,lag=0
  const fall=Math.exp(-1/(rate*.071)),decay=Math.exp(-1/(rate*.38)),attack=Math.exp(-1/(rate*.037))
  for(let i=0;i<n;i++){
   phase+=k*(41+pitch)
   const hit=(1-strike)*tail
   dry[i]=hit*(.74*Math.sin(phase)+.28*Math.sin(2.07*phase)+.21*Math.sin(3.21*phase))
   if(i===2880||i===4940||i===8160)grit=tail
   lag+=.14*(grit-lag)
   air[i]=noise()*(.56*hit+lag*(mild?.35:.98))
   pitch*=fall;tail*=decay;strike*=attack;grit*=.9991
  }
 }else{
  // Turbulent intake through the ribs. The constriction opens in two
  // stages and stops before the view returns to the road.
  let phase=0
  for(let i=0;i<rate*1.23;i++){
   const t=i/rate
   phase+=k*(43+49*t)
   const arch=Math.sin(Math.PI*t/1.23)
   const pulse=1+.22*Math.sin(phase)+.14*Math.sin(phase*.47)
   const gate=1-.55*Math.max(0,1-Math.abs(t-.45)*8)
   air[i]=noise()*arch*arch*gate*pulse
  }
 }
 function mode(hz:number,seconds:number,volume:number){
  const r=Math.exp(-1/(rate*seconds)),a=2*r*Math.cos(k*hz),b=r*r
  const gain=volume*Math.sin(k*hz)*Math.sqrt(1-b)
  let last=0,older=0
  for(let i=0;i<n;i++){
   const x=a*last-b*older+gain*air[i]
   older=last;last=x;dry[i]+=x
  }
 }
 if(step){
  mode(82,.161,.46);mode(197,.071,.23)
  mode(364,.033,mild?.035:.14);mode(911,.016,mild?.015:.048)
 }else{
  mode(143,.013,.73);mode(382,.008,.42);mode(617,.006,.37)
  mode(1033,.004,mild?.15:.31);mode(1870,.002,mild?.06:.21)
 }
 // Unequal first reflections in the two facades, with a coherent low end.
 const l=new Float32Array(n),r=new Float32Array(n)
 let dc=0,peak=.001
 for(let i=0;i<n;i++){
  dc+=(dry[i]-dc)*.004
  dry[i]-=dc
  const direct=dry[i],end=Math.min(1,i/360,(n-1-i)/2400)
  l[i]=end*(direct+.41*(dry[i-1151]||0)+.26*(dry[i-3493]||0)+.14*(dry[i-8591]||0))
  r[i]=end*(direct+.45*(dry[i-1759]||0)+.23*(dry[i-4391]||0)+.16*(dry[i-7753]||0))
  peak=Math.max(peak,Math.abs(l[i]),Math.abs(r[i]))
 }
 const gain=(step?.179:.128)*(mild?.41:1)/peak
 for(let i=0;i<n;i++){l[i]*=gain;r[i]*=gain}
 return [l,r]
}

export function wakeSound(audio:World['audio']){
 const clips=new Map<string,AudioBuffer>()
 const active=new Set<(immediate:boolean)=>void>()
 let closed=false,looking=false,beat=-1,lastBreath=-Infinity
 function warm(key:Cue,mild:boolean){
  if(!audio||closed||audio.ctx.state==='closed')return
  const {ctx}=audio,id=key+(mild?'-low':'')
  let buffer=clips.get(id)
  if(!buffer){
   const pcm=wakePCM(key,mild)
   buffer=ctx.createBuffer(2,pcm[0].length,wakeRate)
   for(let ch=0;ch<2;ch++)buffer.getChannelData(ch).set(pcm[ch])
   clips.set(id,buffer)
  }
  return buffer
 }
 function play(key:Cue,pan:number,level:number,mild:boolean,pitch:number){
  if(!audio||audio.ctx.state!=='running')return
  const {ctx,fx}=audio,buffer=warm(key,mild)
  if(!buffer)return
  const src=ctx.createBufferSource(),stereo=ctx.createStereoPanner(),gain=ctx.createGain()
  src.buffer=buffer;src.playbackRate.value=pitch
  stereo.pan.value=Math.min(.76,Math.max(-.76,pan))
  gain.gain.value=level
  src.connect(stereo).connect(gain).connect(fx)
  const clear=()=>{
   src.onended=null
   src.disconnect();stereo.disconnect();gain.disconnect();active.delete(stop)
  }
  let fading=false
  function stop(immediate:boolean){
   if(immediate||ctx.state!=='running'){src.stop();clear();return}
   if(fading)return
   fading=true
   const now=ctx.currentTime
   gain.gain.setValueAtTime(level,now)
   gain.gain.linearRampToValueAtTime(0,now+.03)
   src.stop(now+.035)
  }
  active.add(stop);src.onended=clear;src.start()
 }
 function tick(t:number,speed:number,rear:boolean,pan:number,mild:boolean){
  if(closed||!audio||t<0||!Number.isFinite(t))return
  const v=Number.isFinite(speed)?Math.min(1,Math.max(0,speed)):0
  const side=Number.isFinite(pan)?pan:0
  if(rear&&!looking&&t-lastBreath>1.8){
   play('breath',side,.93,mild,t<2?1:.93)
   lastBreath=t
  }
  looking=rear
  // Contact follows the hip reversal at sin(1.53 * t) = +/-1.
  // Never replay missed strides after a frame hitch or a tab suspension.
  const half=Math.PI/1.53,next=Math.floor((t+.067)/half-.5)
  if(next>beat&&t-(next+.5)*half<.16){
   const foot=next%2?1:-1
   play('step',side+foot*.12,rear?.9:.30+.23*v,mild,1+.033*foot+.028*v)
  }
  beat=next
 }
 function pause(){active.forEach(stop=>stop(false))}
 function dispose(){closed=true;active.forEach(stop=>stop(true));clips.clear()}
 return {tick,pause,dispose,warm}
}
