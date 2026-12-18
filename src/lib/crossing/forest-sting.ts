import type {World} from './api'

type Sting='ladder'|'visitor'
const rate=24000,tau=2*Math.PI

function resonance(hz:number,width:number){
 const r=Math.exp(-Math.PI*width/rate),a=2*r*Math.cos(tau*hz/rate),b=r*r
 const slope=(1-r)*Math.sin(tau*hz/rate)
 let y=0,z=0
 return (sample:number)=>{
  const x=slope*sample+a*y-b*z
  z=y;y=x
  return x
 }
}

// The rung snaps before the scream breaks through. The visitor folds into
// a low electrical rumble so the following consonants stay intelligible.
// Only noise, oscillators and filters. No decoded samples or file requests.
function render(ctx:AudioContext,id:Sting){
 const ladder=id==='ladder'
 const buffer=ctx.createBuffer(1,ladder?19440:16560,rate),out=buffer.getChannelData(0)
 const mouth=resonance(ladder?1040:570,240),wire=resonance(ladder?2230:1850,350)
 const wash=resonance(3380,1570)
 let seed=out.length,phase=0,sub=0,spit=0,grain=0,peak=.001
 for(let i=0;i<out.length;i++){
  const t=i/rate,u=i/out.length
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const n=seed/2147483648-1
  grain+=.036*(n-grain)
  sub+=tau*(ladder?65+154*Math.exp(-32*t):49+86*Math.exp(-11*t))/rate
  const crack=(n*.48+grain)*Math.exp(-61*t)
  const blow=(Math.sin(sub)+.42*Math.sin(2.07*sub)+grain*1.6)*Math.exp(-(ladder?6:4.7)*t)
  const jitter=grain*.22+.032*Math.sin(t*84)+.023*Math.sin(t*29)
  const pitch=ladder?426+161*Math.sin(Math.min(1,t*1.94)*Math.PI)-178*u+33*Math.sin(27*t):141-53*u
  phase+=tau*pitch*(1+jitter)/rate
  spit+=tau*pitch*(1.46-jitter)/rate
  const reed=Math.tanh(2.4*Math.sin(phase+.62*Math.sin(spit))+.4*Math.sin(spit))
  const throat=mouth(reed+1.6*n)+wire(reed+n*1.45)*1.14+wash(n)*1.12
  const bite=ladder?Math.min(1,Math.max(0,(t-.083)*85))*(1-u**3):Math.exp(-6.2*t)
  const rasp=throat*bite*(ladder?1.37:1.55)*(.83+.17*Math.sin(98*t+3*Math.sin(17*t)))
  const hiss=ladder?0:(n-grain)*.27*Math.exp(-6*t)*(.69+.31*Math.sin(t*57))
  const mix=Math.tanh(blow*(ladder?.62:.87)+crack+rasp+hiss)
  const tail=(i>=991?out[i-991]*.15:0)+(i>=1591?out[i-1591]*.09:0)
  out[i]=(mix+tail)*Math.min(1,i/76,(out.length-1-i)/2360)
  peak=Math.max(peak,Math.abs(out[i]))
 }
 for(let i=0;i<out.length;i++)out[i]*=.74/peak
 return buffer
}

export function sting(w:World){
 const audio=w.audio
 if(!audio)return {play(_id:Sting){},silence(){}}
 const {ctx,fx}=audio
 const buffers={ladder:render(ctx,'ladder'),visitor:render(ctx,'visitor')}
 let active:{source:AudioBufferSourceNode;gain:GainNode}|undefined
 function silence(){
  if(!active)return
  const {source,gain}=active
  active=undefined
  source.onended=null
  source.stop();source.disconnect();gain.disconnect()
 }
 function play(id:Sting){
  if(ctx.state==='closed')return
  silence()
  const source=ctx.createBufferSource(),gain=ctx.createGain()
  source.buffer=buffers[id]
  gain.gain.value=(id==='ladder'?.61:.47)*(w.mild?.17:w.reduced?.46:1)
  source.connect(gain);gain.connect(fx)
  source.onended=()=>{
   source.disconnect();gain.disconnect()
   if(active?.source===source)active=undefined
  }
  active={source,gain}
  source.start()
 }
 return {play,silence}
}
