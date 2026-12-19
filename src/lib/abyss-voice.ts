// A pair of vibrating folds excites three resonant cavities. A second
// exhalation answers the first one; the longer final call sinks in pitch.
// Cook both at fishing time, independently from the stereo soundtrack.
const rate=24000
export function leviathanCall(ctx:BaseAudioContext,dying:boolean){
 const duration=dying?2.4:1.68
 const buffer=ctx.createBuffer(1,Math.round(duration*rate),rate)
 const out=buffer.getChannelData(0)
 const tau=2*Math.PI
 const bell=(x:number)=>1/(1+x*x)
 const damp=(x:number)=>Math.max(0,Math.min(x,1))
 let phase=0,rough=0,seed=dying?12728924:68120161
 let pressure=0,old=0,drift=0,peak=0
 const throat=resonator(.989),mouth=resonator(.979),jaw=resonator(.959)
 function resonator(r:number){
  let a=0,b=0,c=0
  return (x:number,i:number,f:number)=>{
   if(!(i%32))c=2*r*Math.cos(tau*f/rate)
   const next=x*(1-r)+c*a-r*r*b
   b=a;a=next
   return next
  }
 }
 for(let i=0;i<out.length;i++){
  const t=i/rate,p=t/duration
  seed=(Math.imul(seed,1664525)+1013904223)>>>0
  const hiss=seed/2147483648-1
  drift+=.013*(hiss-drift)
  const open=bell((p-.26)*7.8)+.82*bell((p-.563)*9.4)
  const strain=dying?.63+.37*Math.cos(23*p):.82+.18*Math.cos(26*p+.7)
  const frequency=(dying?87-59*p:63-28*p)+open*(dying?16:47)+8*drift+3*Math.sin(p*29)
  phase+=frequency/rate
  if(phase>=1)phase--
  rough+=frequency*(.485+.014*strain)/rate
  if(rough>=1)rough--
  const rasp=Math.sin(tau*rough)
  const pulse=bell((phase-.28)*11)-bell((phase-.57)*6)*.57
  const drive=pulse*(1+.45*rasp)+(.052+.172*open)*hiss+.19*drift
  const cavity=throat(drive,i,157+155*open-65*p)
  const cry=mouth(drive,i,382+309*open-167*p)
  const scrape=jaw(drive,i,1090+583*open-429*p)
  const voice=Math.tanh(1.7*cavity+1.55*cry+2.6*scrape+.38*rasp+.68*pulse)
  // Remove the DC component before the delayed returns from the sea bed.
  pressure=.994*pressure+voice-old;old=voice
  const fade=damp(t/.075)*damp((duration-t)/.33)
  const echo=(i>1949?out[i-1949]*.29:0)+(i>4423?out[i-4423]*.16:0)
  out[i]=(pressure*strain*(.17+.77*open)*(1-p*p)+echo)*fade
  peak=Math.max(peak,Math.abs(out[i]))
 }
 const gain=(dying?.47:.56)/Math.max(.01,peak)
 for(let i=0;i<out.length;i++)out[i]*=gain
 return buffer
}
