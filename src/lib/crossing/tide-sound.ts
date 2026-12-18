import type {World} from './api'

// Generated on the existing context. No media elements, external samples,
// background timers or independent master volume.
const scores=[
 [38,45,57,52,55,43,50,62,57,59],
 [35,47,38,42,37,44,47,54,38,50,42,44],
 [41,48,53,60,58,50,62,57,53]
]
export function soundscape(w:World,part:0|1|2){
 const active=new Set<{stop:()=>void}>()
 let beat=0,due=0,paused=false,dead=false
 function tone(note:number,seconds:number,pan=0,vel=.068,music=false){
  if(paused||dead||!w.audio)return
  const {ctx,musicBus,fx}=w.audio,now=ctx.currentTime
  const gain=ctx.createGain(),p=ctx.createStereoPanner()
  gain.connect(p);p.connect(music?musicBus:fx)
  p.pan.value=Math.min(1,Math.max(-1,pan))
  const start=music?.13:.011
  gain.gain.setValueAtTime(.00001,now)
  gain.gain.linearRampToValueAtTime(vel*(w.mild?.68:1),now+start)
  gain.gain.exponentialRampToValueAtTime(.00001,now+seconds)
  const voices=[1,music?1.004:part===1?2.484:2.012].map((ratio,i)=>{
   const o=ctx.createOscillator(),form=ctx.createGain()
   form.gain.value=i?(music?.5:.23):.83;o.type=i||part!==1?'sine':'triangle'
   o.connect(form);form.connect(gain);o.frequency.value=440*2**((note-69)/12)*ratio
   o.start(now);o.stop(now+seconds+.04)
   return {o,form}
  })
  const live={stop(){
   if(!active.delete(live))return
   gain.disconnect();p.disconnect()
   for(const {o,form} of voices){o.onended=null;o.stop();o.disconnect();form.disconnect()}
  }}
  active.add(live)
  voices[0].o.onended=live.stop
 }
 function wind(seconds:number,pan=0,hz=650){
  if(paused||dead||!w.audio)return
  const {ctx,noise,fx}=w.audio,now=ctx.currentTime
  const n=ctx.createBufferSource(),g=ctx.createGain(),filter=ctx.createBiquadFilter(),p=ctx.createStereoPanner()
  n.buffer=noise;n.loop=true;filter.type='bandpass'
  filter.frequency.setValueAtTime(hz,now);filter.frequency.exponentialRampToValueAtTime(hz*.35,now+seconds)
  p.pan.value=pan;n.connect(filter);filter.connect(g);g.connect(p);p.connect(fx)
  g.gain.setValueAtTime(0,now);g.gain.linearRampToValueAtTime(w.mild?.031:.06,now+.03)
  g.gain.exponentialRampToValueAtTime(.0001,now+seconds)
  const live={stop(){
   if(!active.delete(live))return
   n.onended=null;n.stop();n.disconnect();filter.disconnect();g.disconnect();p.disconnect()
  }}
  active.add(live);n.onended=live.stop
  n.start(now);n.stop(now+seconds)
 }
 function tick(dt:number,progress:number){
  if(dead||paused||!w.audio)return
  due-=dt
  if(due>0)return
  const song=scores[part],index=beat%song.length,side=Math.sin(beat*1.68)*.48
  due+=[.86,.52,1.16][part]
  tone(song[index]+(progress>=3?5:0),part===1?1.56:3.74,side,.047,true)
  if(index%3===0)tone(song[0]-5,4.2,-side,.052,true)
  if(progress)tone(song[(index+3)%song.length]+12,1.5,-side,.018,true)
  beat++
 }
 function pause(){paused=true;for(const live of active)live.stop()}
 return {tone,wind,tick,pause,resume(){paused=false;due=0},dispose(){dead=true;pause()}}
}
