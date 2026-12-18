import {switchBus} from './audio'

// Sounds start at phase boundaries from the same clock as the geometry.
// Fast reversal, closing the card or hitting Reset cancels every tail.
export function assemblySound(){
 const active=new Set<AudioBufferSourceNode>()
 const clips=new Map<number,AudioBuffer>()
 let last=0
 function cue(i:number,opening:boolean){
  if(document.hidden)return
  try{
   const link=switchBus()
   if(!link)return
   const {ctx,bus}=link,rate=ctx.sampleRate
   const id=(opening?1:-1)*(i+1)
   let buffer=clips.get(id)
   if(!buffer||rate!==buffer.sampleRate){
    const len=i===0?.68:i===4?.52:.29
    buffer=ctx.createBuffer(1,Math.floor(rate*len),rate)
    const out=buffer.getChannelData(0),f=[106,416,622,832,1245][i]
    let seed=21701,lp=0
    for(let n=0;n<out.length;n++){
     seed=(Math.imul(seed,1664525)+1013904223)>>>0
     const t=n/rate,u=t/len,k=opening?1:-1
     const noise=seed/2147483648-1
     lp+=.15*(noise-lp)
     const whirr=Math.sin(Math.PI*2*f*t*(1+.29*u*k))*.063+lp*.23
     const latch=Math.sin(6.283*f*t*.5)*.24*Math.exp(-32*t)
     const chime=Math.sin(6.283*f*t*1.505)*.087*Math.exp(-9*t)
     const click=noise*(.21*Math.exp(-280*t)+.088*Math.exp(-Math.abs(t-.034)*260))
     out[n]=(whirr*Math.sin(u*Math.PI)+latch+chime+click)*Math.min(1,t*1200,(len-t)*90)
    }
    clips.set(id,buffer)
   }
   const source=ctx.createBufferSource(),pan=ctx.createStereoPanner()
   pan.pan.value=[0,-.34,.4,-.23,0][i]
   source.buffer=buffer;source.playbackRate.value=opening?1:.75
   source.connect(pan).connect(bus);active.add(source)
   source.onended=()=>{active.delete(source);source.disconnect();pan.disconnect()}
   source.start()
  }catch{/* Inspection remains available with a suspended audio device. */}
 }
 function stop(){
  for(const tap of active){tap.stop();tap.disconnect()}
  active.clear()
 }
 return {stop,tick(value:number,muted=false){
  if(value!==last&&!muted){
   const opening=value>last
   const a=[.002,.225,.45,.69,.978]
   const n=a.findIndex(v=>opening?last<v&&value>=v:last>=v&&value<v)
   if(n!==-1)cue(n,opening)
  }
  last=value
 }}
}
