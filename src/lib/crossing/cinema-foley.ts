import type {World} from './api'

// Entirely synthetic. Two formants share the same noise as the tin rattles.
// Every short voice is downstream of the game's mute, pause and limiter.
export function foley(audio:World['audio']){
 if(!audio)return
 const {ctx,noise,fx}=audio
 const playing=new Set<AudioScheduledSourceNode>()
 function note(chest:boolean,at:number,duration:number,peak:number,hz:number,to:number,q:number,pan:number,metal=false){
  const filter=ctx.createBiquadFilter(),env=ctx.createGain(),panner=ctx.createStereoPanner()
  filter.type='bandpass'
  filter.frequency.setValueAtTime(hz,at);filter.frequency.exponentialRampToValueAtTime(to,at+duration)
  filter.Q.value=q
  panner.pan.value=Math.min(.96,Math.max(-.96,pan))
  env.gain.setValueAtTime(.00001,at)
  env.gain.exponentialRampToValueAtTime(peak,at+(chest?.24:.042)*duration)
  env.gain.exponentialRampToValueAtTime(.00001,at+duration)
  filter.connect(env);env.connect(panner);panner.connect(fx)
  let src:AudioScheduledSourceNode
  if(metal){
   const o=ctx.createOscillator();o.type='triangle'
   o.frequency.setValueAtTime(hz,at);o.frequency.exponentialRampToValueAtTime(to,at+duration)
   o.connect(filter);o.start(at);src=o
  }else{
   const n=ctx.createBufferSource();n.buffer=noise;n.connect(filter);n.start(at,(hz%150)/100);src=n
  }
  playing.add(src)
  src.onended=()=>{playing.delete(src);src.disconnect();filter.disconnect();env.disconnect();panner.disconnect()}
  src.stop(at+duration)
 }
 let last=-1,side=1
 function sound(event:'step'|'gulp'|'rattle'|'snap',distance:number,bearing:number,soft:boolean){
  const now=ctx.currentTime
  const loud=Math.min(1,3/Math.max(1,distance))*(soft?.46:.87)
  if(event==='step'){
   if(now-last<.15)return
   last=now;side=-side
   const dir=bearing+side*.12
   note(false,now,.28,.66*loud,154,56,1.17,dir)
   note(false,now+.017,.17,.21*loud,612,258,1.7,dir)
   for(let i=0;i<3;i++)note(false,now+.019*i,.07,loud*.082,1700+104*i,790,1.67,dir)
  }else if(event==='gulp'){
   note(true,now,.83,.64*loud,335,116,1.64,bearing)
   note(true,now,.66,.42*loud,847,381,2.1,bearing)
   note(true,now+.08,.71,.084*loud,88,49,.92,bearing,true)
  }else if(event==='rattle'){
   for(let i=0;i<6;i++){
    const at=now+.074*i+.032*Math.sin(i*1.73)
    note(false,at,.105,.17*loud,2851-i*283,653,1.41,bearing)
    note(false,at,.156,.037*loud,1220-i*65,1183-i*71,2.13,bearing,true)
   }
  }else{
   note(false,now,.14,.47*loud,1347,124,1.83,bearing)
   note(false,now+.047,.22,.62*loud,343,94,1.46,bearing)
  }
 }
 // The latch, two unequal hinges and the padded stop all have separate
 // transients. Schedule from the animation so a skipped shot cannot ring later.
 function door(event:'bolt'|'swing'|'close',pan:number,soft:boolean){
  const at=ctx.currentTime,gain=soft?.5:.84
  if(event==='bolt'){
   note(false,at,.102,.41*gain,2200,910,3,pan)
   note(false,at+.049,.19,.39*gain,506,126,1.54,pan)
   note(false,at+.053,.144,.075*gain,944,742,4.7,pan,true)
  }else if(event==='swing'){
   for(const s of [-1,1]){
    const t=at+(s+1)*.025,hz=s<0?283:331
    note(true,t,.534,.043*gain,hz,hz*.57,6.8,s*.58,true)
    note(true,t,.43,.183*gain,hz*2,hz*1.19,7,s*.52)
    note(false,t,.24,.093*gain,hz*5,hz*2,8,s*.58)
   }
  }else{
   note(false,at,.291,.505*gain,228,70,1.3,-.25)
   note(false,at+.037,.15,.29*gain,994,283,2,.28)
   note(false,at+.041,.31,.095*gain,112,63,1.33,.25,true)
   note(false,at+.084,.142,.126*gain,1740,1180,5.1,pan)
  }
 }
 function silence(){for(const src of playing)src.stop();playing.clear()}
 return {sound,door,silence}
}
