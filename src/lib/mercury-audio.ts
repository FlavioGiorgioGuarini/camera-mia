// The first two beads return to the film at these offsets in the sample.
export const returns=[.234,.298] as const
export const dropPitch=(height:number)=>.87+.37*height

// One small mono sample shared by all impacts on the film. The first
// partial bends upwards like a trapped bubble. The film rings out longer.
export function drop(){
 const rate=24000,pcm=new Float32Array(9600),tau=Math.PI*2
 for(let i=0;i<pcm.length;i++){
  const t=i/rate
  const body=Math.sin(tau*(162*t+.97*(1-Math.exp(-54*t))))
  const bubble=Math.sin(tau*(612*t+930*t*t))
  const ring=Math.sin(tau*439*t)+.57*Math.sin(tau*714*t)+.21*Math.sin(tau*1281*t)
  const envelope=Math.min(1,t*245,(pcm.length-1-i)/480)
  pcm[i]=envelope*(.124*body*Math.exp(-21*t)+.052*bubble*Math.exp(-38*t)+.038*ring*Math.exp(-12*t))
  for(let n=0;n<returns.length;n++){
   const u=t-returns[n]
   if(u<0)continue
   const kiss=Math.sin(tau*((864-256*n)*u-790*u*u))+.42*Math.sin(tau*1482*u)
   pcm[i]+=envelope*kiss*(.019-.008*n)*Math.min(1,u*700)*Math.exp(-60*u)
  }
 }
 return {pcm,rate}
}

type Output={ctx:AudioContext,bus:AudioNode}
export function rippleSound(output:()=>Output|undefined){
 let buffer:AudioBuffer|undefined,clock:AudioContext|undefined,next=0
 const active=new Map<AudioBufferSourceNode,StereoPannerNode>()
 function silence(){
  for(const [source,pan] of active){
   source.onended=null
   source.stop();source.disconnect();pan.disconnect()
  }
  active.clear();next=0
 }
 return {
  play(horizontal:number,height:number){
   const out=output()
   if(!out)return
   const {ctx,bus}=out
   if(clock!==ctx){
    silence();clock=ctx
    const {pcm,rate}=drop()
    buffer=ctx.createBuffer(1,pcm.length,rate)
    buffer.copyToChannel(pcm,0)
   }
   if(ctx.currentTime<next||active.size>=4)return
   const source=ctx.createBufferSource(),pan=ctx.createStereoPanner()
   source.buffer=buffer!
   source.playbackRate.value=dropPitch(height)
   pan.pan.value=Math.max(-.72,Math.min(.72,horizontal*.82))
   source.connect(pan).connect(bus)
   active.set(source,pan)
   source.onended=()=>{active.delete(source);source.disconnect();pan.disconnect()}
   next=ctx.currentTime+.12
   source.start()
  },
  silence
 }
}
