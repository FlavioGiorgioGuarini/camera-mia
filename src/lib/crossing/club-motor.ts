import type {World} from './api'

// A short metal click for each slat entering the roll, with a deeper
// resonance for the end stop. Trigger by travel, never by wall clock.
export function drumSound(w:World){
 const audio=w.audio
 if(!audio||w.reduced)return {lift(_rise:number){},dispose(){}}
 const {ctx,noise,fx}=audio
 const sources=new Set<AudioBufferSourceNode>()
 const clips=new Map<number,AudioBuffer>()
 let tooth=0
 function lift(rise:number){
  const n=Math.floor(rise*32)
  if(n<=tooth)return
  tooth=n
  if(ctx.state!=='running')return
  const stop=n===32,key=stop?4:n%4
  let buffer=clips.get(key)
  if(!buffer){
   const rate=Math.min(ctx.sampleRate,24000),length=stop?.264:.046
   buffer=ctx.createBuffer(1,Math.round(length*rate),rate)
   clips.set(key,buffer)
   const samples=buffer.getChannelData(0),grain=noise.getChannelData(0)
   const freq=stop?76:393+key*19,peak=stop?.098:.032
   for(let i=1;i<samples.length-1;i++){
    const t=i/rate,phase=t*2*Math.PI*freq
    const a=peak*Math.min(1,t*1200)*Math.exp(-t*7/length)
    const metal=.61*Math.sin(phase)+.27*Math.sin(phase*2.39)+.12*grain[(i+317*key)%grain.length]
    samples[i]=a*metal
   }
  }
  const src=ctx.createBufferSource()
  src.buffer=buffer;src.connect(fx);sources.add(src)
  src.onended=()=>{sources.delete(src);src.disconnect()}
  src.start()
 }
 function dispose(){
  for(const src of sources){src.onended=null;src.stop();src.disconnect()}
  sources.clear();clips.clear()
 }
 return {lift,dispose}
}
