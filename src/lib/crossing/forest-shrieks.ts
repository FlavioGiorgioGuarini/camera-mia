import type {World} from './api'

type Cue='blink'|'launch'|'impact'|'rush'|'hurt'
const hz=24000,tau=2*Math.PI
const lengths={blink:.55,launch:1.04,impact:1.32,rush:1.57,hurt:.75}
// Parallel vocal tract resonators. The second glottis slips a partial out of
// register as the jaw opens. No recordings, requests or per-frame synthesis.
function throat(mid:number,width:number){
 const r=Math.exp(-Math.PI*width/hz),a=2*r*Math.cos(tau*mid/hz),b=r*r
 let x=0,y=0
 return (sample:number)=>{
  const v=(1-r)*sample+a*x-b*y
  y=x;x=v;return v
 }
}
export function attackPCM(cue:Cue){
 const data=new Float32Array(Math.round(hz*lengths[cue]))
 let seed=119+data.length,phase=0,other=0,low=0,rumble=0,peak=.001
 const human=cue==='hurt',slam=cue==='impact',fold=cue==='blink',up=cue==='launch'
 const jaw=throat(human?715:1000,120),lip=throat(human?1260:1580,160)
 const teeth=throat(human?2480:3230,340),chest=throat(176,82),torn=throat(1860,550)
 for(let i=0;i<data.length;i++){
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const n=seed/2147483648-1,t=i/hz,u=i/data.length
  low+=.032*(n-low)
  const jitter=low*.16+.043*Math.sin(t*46)+.026*Math.sin(t*112)
  const fall=Math.exp(-t*8),clench=Math.exp(-((u-.34)**2)/.0026)
  const f=human?135+91*fall+105*Math.sin(Math.min(1,u*1.6)*Math.PI)-44*u:
   fold?170+510*u*u:up?178+530*u**1.5:493+287*Math.sin(Math.min(1,u*1.6)*Math.PI)-246*clench-192*u
  phase+=tau*f*(1+jitter)/hz
  other+=tau*f*(.498+jitter*.33+.047*Math.sin(13*t))/hz
  const rasp=(.55+.45*Math.sin(131*t+4*Math.sin(45*t)))*low
  const glottis=Math.sin(phase)+.47*Math.sin(2*phase-.7)+.33*Math.sin(3*phase-1.6)
  const pulse=Math.tanh(1.38*glottis+(human?.11:.43)*Math.sin(other)+rasp*1.8)
  const breath=(human?.76:.43)+.47*clench+1.1*u*u
  const line=pulse+n*breath
  const scream=(jaw(line)*.68+lip(line)*1.13+teeth(line)*1.23+torn(n)*breath*1.85+chest(pulse)*(human?.15:.04))
  const wind=fold?u**2:up?Math.sin(u*Math.PI)**.8:1-clench*(human?.6:.36)
  const cry=Math.tanh(scream*1.56)*(1+rasp)*wind*Math.min(1,t*(human?72:22))*(1-u**1.7)
  rumble+=tau*(36+121*Math.exp(-t*21))/hz
  const blow=(Math.sin(rumble)+low*4)*Math.exp(-t*4.4)
  const debris=(n*.66+low*3)*Math.max(0,Math.sin(t*38)*Math.sin(t*57))*(1-u)**3
  const mix=slam?blow*1.2+debris+cry*.18:fold?cry*.47+blow*.51:cry+blow*(up?.66:human?.38:.11)
  const tap=(i>1841?data[i-1841]*.22:0)+(i>3271?data[i-3271]*.1:0)
  const v=(mix+tap)*Math.min(1,i/85,(data.length-1-i)/1800)
  peak=Math.max(peak,Math.abs(v));data[i]=v
 }
 const scale=(human?.78:slam?.8:fold?.55:.68)/peak
 for(let i=0;i<data.length;i++)data[i]*=scale
 return data
}
export function forestShrieks(w:World){
 const audio=w.audio
 if(!audio)return {play(_cue:Cue){},silence(){},dispose(){}}
 const {ctx,fx}=audio
 const buffers=new Map<Cue,AudioBuffer>(),last=new Map<Cue,number>()
 const active=new Set<AudioBufferSourceNode>()
 let off=false,index=0
 // Prepare outside the attack frame. About 475 KiB for the whole chapter.
 for(const k of Object.keys(lengths) as Cue[]){
  const pcm=attackPCM(k),buf=ctx.createBuffer(1,pcm.length,hz)
  buf.getChannelData(0).set(pcm);buffers.set(k,buf)
 }
 function play(cue:Cue){
  if(off||ctx.currentTime-(last.get(cue)??-10)<(cue==='hurt'?.65:1.45))return
  if(w.mild&&cue==='rush')return
  last.set(cue,ctx.currentTime)
  const src=ctx.createBufferSource(),gain=ctx.createGain()
  src.buffer=buffers.get(cue)!
  src.playbackRate.value=[1,.94,1.04,.89,1.015][index++%5]
  gain.gain.value=(w.mild?.17:1)*(cue==='hurt'?.84:cue==='impact'?.95:cue==='rush'?.59:.5)
  src.connect(gain);gain.connect(fx);active.add(src)
  src.onended=()=>{active.delete(src);src.disconnect();gain.disconnect()}
  src.start()
 }
 function silence(){
  for(const s of active){s.stop();s.disconnect()}
  active.clear()
 }
 function dispose(){
  off=true;silence();buffers.clear()
 }
 return {play,silence,dispose}
}
