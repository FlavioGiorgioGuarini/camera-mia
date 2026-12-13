import type {World} from './api'

// Numbers are the eight versos. Render each gesture on first use, including
// the little sounds inside the fold, so no delayed note can outlive a turn.
type Gesture='lift'|'front'|'put'|number
function render(ctx:AudioContext,noise:AudioBuffer,key:Gesture){
 const rate=Math.min(24000,ctx.sampleRate)
 const seconds=key==='put'?.28:key==='lift'?.4:key==='front'?.37:.89
 const buffer=ctx.createBuffer(1,Math.ceil(rate*seconds),rate)
 const out=buffer.getChannelData(0),grain=noise.getChannelData(0)
 let offset=0
 function layer(at:number,duration:number,amp:number,decay:number,sample:(u:number)=>number){
  const start=Math.round(at*rate),length=Math.min(out.length-start,Math.round(duration*rate))
  const ramp=Math.max(1,Math.min(length*.14,rate*.0035)),fall=Math.exp(-decay/length)
  let envelope=amp
  for(let n=0;n<length;n++){
   const edge=Math.min(1,n/ramp,(length-1-n)/ramp)
   out[start+n]+=sample(n/length)*envelope*edge
   envelope*=fall
  }
 }
 function tone(at:number,d:number,hz:number,end:number,amp:number,decay=6){
  let phase=0
  layer(at,d,amp,decay,u=>Math.sin(phase+=Math.PI*2*(hz+(end-hz)*u)/rate))
 }
 // Subtract a slow low-pass from a fast one to isolate dry paper fibres.
 function rub(at:number,d:number,hz:number,end:number,amp:number,decay=4){
  let fast=0,slow=0
  const cutoff=(f:number)=>1-Math.exp(-Math.PI*2*f/rate)
  const a=cutoff(hz),b=cutoff(end)
  layer(at,d,amp,decay,u=>{
   const white=grain[offset++%grain.length],k=a+(b-a)*u
   fast+=k*(white-fast);slow+=k*.24*(white-slow)
   return fast-slow
  })
 }
 if(key==='put'){
  rub(0,.19,2850,530,.086)
  tone(.052,.126,147,72,.032)
  rub(.086,.155,900,2450,.048)
 }else{
  const lift=key==='lift'
  rub(0,.13,3600,1050,.083)
  rub(.032,.19,780,4800,.062,2.4)
  rub(.104,.243,3150,660,.087)
  // Fibres snap at irregular intervals as the sheet rolls past the hand.
  for(const [j,t] of [.018,.067,.082,.134,.168,.218].entries()){
   rub(t,lift?.026:.014,4800-j*290,1250,.069-j*.005)
  }
  if(lift)rub(.19,.185,1850,440,.052)
 }
 switch(key){
  case 0: // Two gold contacts and a brief, settling cable hum.
   for(const t of [.181,.215]){
    rub(t,.031,4650,1250,.123)
    tone(t,.042,740,490,.037)
   }
   tone(.218,.39,103,100,.045)
   tone(.222,.26,202,200,.018)
   break
  case 1: // VISIONOIR, an opening fifth with a distant reflection.
   tone(.141,.67,162,165,.035,3.8)
   tone(.204,.61,246,247.5,.029,3.6)
   tone(.353,.49,498,493,.014)
   break
  case 2: // A narrow silver band rolls on wood.
   for(const [j,t] of [.187,.301,.38,.43].entries()){
    tone(t,.26,1518,1513,.041/(j+1))
    tone(t,.14,2653,2676,.019/(j+1))
    rub(t,.034,1500,650,.076/(j+1))
   }
   break
  case 3: // Cassette transport, tape hiss and an invented seismic pulse.
   rub(.16,.049,1960,440,.119)
   rub(.19,.61,4700,2100,.023,2.7)
   tone(.227,.59,95,43,.058,4)
   tone(.341,.38,134,86,.029)
   rub(.557,.092,1070,525,.067)
   break
  case 4: // Two distant bells with inharmonic partials.
   for(const [t,hz] of [[.147,392],[.363,523]]){
    tone(t,.88-t,hz,hz,.034,4.7)
    tone(t,.49,hz*2.39,hz*2.39,.013)
    tone(t,.29,hz*3.13,hz*3.13,.009)
   }
   break
  case 5: // Two beats of a 170 BPM pattern, four subdivisions per beat.
   for(let i=0;i<8;i++){
    const t=.145+i*60/(170*4)
    if(i%4===0)tone(t,.161,138,52,.055)
    if(i%2)rub(t,.048,5580,2610,i===3?.058:.036)
    if(i===2||i===5)tone(t,.103,i===2?330:495,294,.028)
   }
   break
  case 6: // Latch, hinge under load, then the wooden stop.
   rub(.152,.054,2470,910,.112)
   tone(.188,.39,273,158,.028,2.9)
   tone(.243,.28,516,325,.012)
   rub(.51,.21,1160,280,.092)
   tone(.512,.235,119,82,.046)
   break
  case 7: // A falling droplet closes the eye, air escapes in two bubbles.
   rub(.153,.32,1310,395,.084)
   tone(.167,.185,284,159,.037)
   tone(.229,.134,426,903,.037)
   tone(.384,.098,734,1207,.023)
   rub(.399,.384,840,316,.051)
   break
 }
 // Bound the mixed mono transient before panning and the game's own limiter.
 for(let i=0;i<out.length;i++)out[i]=.15*Math.tanh(out[i]/.15)
 return buffer
}

export function paperSound(w:World){
 const audio=w.audio,cache=new Map<Gesture,AudioBuffer>()
 type Voice={src:AudioBufferSourceNode;gain:GainNode;pan:StereoPannerNode;start:number}
 let current:Voice|undefined,tail:Voice|undefined,closed=false
 function release(v:Voice,stop=false){
  v.src.onended=null
  if(stop)v.src.stop()
  v.src.disconnect();v.gain.disconnect();v.pan.disconnect()
  if(current===v)current=undefined
  if(tail===v)tail=undefined
 }
 function play(key:Gesture,side:number,end:number,pitch:number){
  if(closed||!audio||audio.ctx.state!=='running')return
  const {ctx,noise,fx}=audio
  let clip=cache.get(key)
  if(!clip){clip=render(ctx,noise,key);cache.set(key,clip)}
  const now=ctx.currentTime
  let start=now
  if(current){
   if(current.start>now){
    // Replace a queued gesture without restarting the outgoing fade.
    start=current.start;release(current,true)
   }else{
    if(tail)release(tail,true)
    tail=current;start=now+.009
    tail.gain.gain.setValueAtTime(tail.gain.gain.value,now)
    tail.gain.gain.linearRampToValueAtTime(0,start)
    tail.src.stop(start)
   }
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createStereoPanner()
  src.buffer=clip;src.playbackRate.value=pitch
  gain.gain.value=w.mild?.66:.84
  const width=w.reduced?.45:1
  pan.pan.setValueAtTime(width*side,start)
  pan.pan.linearRampToValueAtTime(width*end,start+.167)
  pan.pan.linearRampToValueAtTime(width*end*.22,start+.259)
  src.connect(gain).connect(pan).connect(fx)
  const voice=current={src,gain,pan,start}
  src.onended=()=>release(voice)
  src.start(start)
 }
 function lift(i:number){
  if(Number.isInteger(i)&&i>=0&&i<8)play('lift',i%2?.28:-.28,.04,.964+i*.011)
 }
 function turn(i:number,verso:boolean){
  if(!Number.isInteger(i)||i<0||i>7)return
  if(verso)play(i,.31,-.34,1)
  else play('front',-.31,.34,1.04)
 }
 function put(){play('put',-.04,.25,.96)}
 function dispose(){
  closed=true
  if(current)release(current,true)
  if(tail)release(tail,true)
  cache.clear()
 }
 return {lift,turn,put,dispose}
}
