import {switches} from './m96-layout.ts'
import {switchBus,keyboardNote} from './audio'

// Short deterministic contacts at the stem and stabilisers, cached by pitch
// family. Only playback enters the existing studio effects bus.
const sounds=new Map<number,AudioBuffer>()
function sample(ctx:AudioContext,kind:number){
 const rate=ctx.sampleRate,id=kind+rate*8,prior=sounds.get(id)
 if(prior)return prior
 const buffer=ctx.createBuffer(1,Math.floor(rate*.079),rate)
 const out=buffer.getChannelData(0),freq=[592,416,276,971,1202][kind]
 let seed=43654
 for(let n=0;n<out.length;n++){
  seed=Math.imul(seed,1664525)+1013904223>>>0
  const t=n/rate,p=t*freq*Math.PI*2
  const impact=.25*Math.sin(p)*Math.exp(-t*109)+.16*Math.sin(p*3.43)*Math.exp(-t*245)
  const click=(seed/2147483648-1)*(.35*Math.exp(-t*452)+.14*Math.exp(-Math.abs(t-.006)*1153))
  const wire=kind===2?.115*Math.sin(2.07*p)*Math.exp(-Math.abs(t-.009)*128):0
  out[n]=(impact+click+wire)*Math.min(1,t*6400)
 }
 sounds.set(id,buffer);return buffer
}
export function keyAudio(i:number,release=false,note=-1){
 if(document.hidden)return
 try{
  if(note>=0){keyboardNote(note);return}
  const link=switchBus()
  if(!link)return
  const {ctx,bus}=link,k=switches[i]
  const kind=!k?4:release?3:k.code==='Space'?2:k.w>1||k.d>1?1:0
  const tap=ctx.createBufferSource(),trim=ctx.createGain(),pan=ctx.createStereoPanner()
  tap.buffer=sample(ctx,kind);tap.playbackRate.value=.952+.098*((i*17)%19)/19
  trim.gain.value=release?.135:.41;pan.pan.value=(k?.x??.171)*2
  tap.connect(trim).connect(pan).connect(bus)
  tap.onended=()=>{tap.disconnect();trim.disconnect();pan.disconnect()}
  tap.start()
 }catch{/* Input also works when the browser has suspended audio. */}
}
