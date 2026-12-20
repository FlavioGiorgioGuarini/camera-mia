import type {World} from './api'
import {annex,fragments,shotMs} from './theatre-map.ts'

// La ventitreesima battuta · five measures, four beats each. The keyboard and
// the camera read the same transport as the orchestra, even with sound off.
export const quarter=60/80
export const lidCue=13.2
const motif=[38,45,52,53],answer=[65,64,50,57,62]
export const pianoNote=(beat:number)=>beat<20?motif[Math.floor(beat)%4]+(beat>=4?12:0):answer[Math.min(4,Math.floor(beat)-20)]
export const codaStart=8
export const sections=['piano','cello','winds','strings','brass','timpani'] as const
type Section=typeof sections[number]
type Note={part:Section;at:number;end:number;midi:number;level:number;reverse:boolean}
const note=(part:Section,at:number,duration:number,midi:number,level:number,reverse=false):Note=>
 ({part,at,end:at+duration,midi,level,reverse})

function overture(){
 const score:Note[]=[]
 function phrase(part:Section,beat:number,length:number,level:number,...pitches:number[]){
  for(const pitch of pitches)score.push(note(part,beat*quarter,Math.min(20-beat,length)*quarter,pitch,level))
 }
 for(let beat=0;beat<20;beat++){
  const accent=[1,.72,.84,.62][beat%4]
  phrase('piano',beat,beat<4?3.5:2.2,accent*(beat<4?.27:.185),pianoNote(beat))
 }
 // Answer in the tenor register, then contrary motion over the chromatic bass.
 phrase('cello',4,1.66,.141,57)
 phrase('cello',5.5,.65,.112,55)
 phrase('cello',6,1.25,.134,53)
 phrase('cello',7,1.07,.116,52)
 phrase('cello',8,2.1,.145,50)
 phrase('cello',10,1.1,.125,49)
 phrase('cello',11,1.2,.106,48)
 phrase('cello',12,1.9,.14,46)
 phrase('cello',13.75,.56,.11,48)
 phrase('cello',14,2.3,.14,50)
 phrase('cello',16,4,.132,45)
 phrase('winds',8,1.2,.091,65,69)
 phrase('winds',9,1.76,.102,72)
 phrase('winds',10.5,.65,.082,70)
 phrase('winds',11,1.34,.089,69)
 phrase('winds',12,2.14,.079,65,74)
 phrase('winds',14,2.14,.081,67,76)
 phrase('winds',16,2.6,.086,70,76)
 phrase('winds',18.5,1.5,.073,73)
 phrase('strings',12,2.3,.103,62,69,77)
 phrase('strings',14,1.12,.096,65,72,76)
 phrase('strings',15,1.16,.098,67,70,74)
 phrase('strings',16,2.12,.106,64,69,73)
 phrase('strings',18,2,.099,62,70,76)
 phrase('brass',16,4,.101,33,52)
 phrase('brass',18,2,.062,55)
 phrase('timpani',16,2.76,.232,33)
 phrase('timpani',18.5,1.15,.135,40)
 return score.sort((a,b)=>a.at-b.at)
}
const concert=overture()
const coda:Note[]=[
 note('strings',0,2.75,76,.045),note('cello',.04,3.8,45,.073),
 note('winds',2.24,2.19,73,.056),note('strings',4.37,3.6,62,.058),
 note('piano',codaStart,1.7,answer[0],.164),note('cello',codaStart,1.6,45,.153),
 note('winds',codaStart,1.6,73,.082),note('brass',codaStart,1.5,33,.089),
 note('piano',codaStart+quarter,1.4,answer[1],.18),
 note('piano',codaStart+1.5,2.9,answer[2],.239),note('cello',codaStart+1.5,2.9,38,.148),
 note('strings',codaStart+1.5,2.87,69,.101),note('strings',codaStart+1.5,2.87,66,.102),
 note('winds',codaStart+1.5,2.59,74,.089),note('brass',codaStart+1.5,2.82,50,.091),
 note('timpani',codaStart+1.5,2.2,38,.169),note('piano',codaStart+2.25,2.14,answer[3],.117),
 note('piano',codaStart+3,1.39,answer[4],.133)
]
// Reversing the envelope and the intervals of the interrupted measure makes
// the hammers breathe in. The silence before the rewind belongs to the crowd.
const scores:Record<string,Note[]>={
 arrival:[note('cello',0,4.1,38,.057),note('piano',1.14,2.72,45,.074)],
 prologue:[note('strings',0,4.28,50,.069,true),note('winds',1,3.24,61,.067,true),note('timpani',4.18,1.04,35,.122)],
 foyer:[note('winds',0,3.13,69,.043),note('piano',2.04,2.7,50,.059)],
 concert,
 hold:[note('brass',0,6,33,.042),note('strings',0,8,70,.055),note('cello',0,3600,45,.059)],
 alarm:[note('brass',0,.72,33,.057),note('winds',0,1.07,73,.042),note('strings',0,1.78,70,.052),note('cello',0,2.83,45,.069)],
 incident:concert.filter(n=>n.at>=12).map(n=>note(n.part,16+15-n.end,n.end-n.at,n.midi,n.level*.62,true)).sort((a,b)=>a.at-b.at),
 montage:fragments.map((_,i)=>note(sections[i%5],i*shotMs/1000,.63,motif[i%4]+12*(i%3),.059)),
 resolve:coda,
 lost:[note('timpani',0,.82,35,.184,true),note('brass',0,.92,32,.136,true)]
}

// New voicings over the entire 600-bar search, with increasingly short gaps.
function search(bar:number,found:number){
 const pressure=bar/600,density=found/23
 const root=[38,34,41,33,36,37,43][Math.floor(bar/5)%7]
 const pitch=root+motif[(bar+found)%4]-38
 const result:Note[]=[]
 if(bar%4===0||pressure>.8)result.push(note('cello',0,2.22,root,.044+.035*pressure))
 if(bar%3!==1||found>=9)result.push(note('piano',.375*(bar%5),1.49,pitch+12,.053+.032*density))
 if(found>3&&bar%2===0)result.push(note('winds',.75,2.12,pitch+24,.041))
 if(found>8||pressure>.75)result.push(note('strings',.18,2.75,root+19+(bar%3)*3,.042))
 if(pressure>.86||found>=17)result.push(note('timpani',1.5,1.4,root,.061+.052*pressure))
 if(pressure>.96)result.push(note('brass',2.25,.71,root+7,.056))
 return result.sort((a,b)=>a.at-b.at)
}

// Distinct harmonic spectra, seating positions, onset and damping times.
const colour:Record<Section,[number,number,number,number[]]>={
 piano:[-.36,.004,.57,[1,.68,.39,.2,.17,.12,.08,.04,.05,.024,.021,.027,.014,.011]],
 cello:[.32,.081,.217,[.71,1,.44,.28,.52,.24,.14,.196,.079,.045,.089,.056,.031]],
 winds:[-.123,.069,.17,[1,.168,.34,.026,.097,.012,.043]],
 strings:[-.46,.123,.23,[.9,.37,.53,.42,.19,.207,.15,.09,.13,.09,.071,.06,.053,.041,.046,.023]],
 brass:[.39,.14,.23,[1,.84,.66,.29,.12,.11,.08,.023]],
 timpani:[.12,.007,.41,[1,.066,.029]]
}

// Centres of the six sections in theatre-players. Positions are transformed
// into camera space below, leaving the shared Web Audio listener untouched.
const stations:Record<Section,[number,number,number]>={
 piano:[-3.74,2.18,-14.63],cello:[2.38,2.12,-14.87],winds:[-.92,2.75,-18.91],
 strings:[-2.27,2.32,-16.14],brass:[3.69,2.82,-19.49],timpani:[.56,2.73,-19.8]
}
type Listener=Pick<World,'camera'|'high'|'touch'|'reduced'|'mild'>
function positioner(ctx:BaseAudioContext,part:Section,detailed:boolean){
 // Only two direct sources use a head model. The other four are wider
 // ensembles, each with a single stereo panner shared by all its notes.
 if(detailed&&(part==='cello'||part==='piano')&&typeof ctx.createPanner==='function'){
  let head:PannerNode|undefined
  try{
   head=ctx.createPanner()
   head.rolloffFactor=0
   head.panningModel='HRTF'
   if(head.positionX&&head.positionY&&head.positionZ&&head.panningModel==='HRTF')return head
  }catch{/* Some mobile WebViews only implement equal-power panning. */}
  head?.disconnect()
 }
 return ctx.createStereoPanner()
}
function band(ctx:BaseAudioContext,out:AudioNode,listener?:Listener){
 const detailed=!listener||listener.high&&!listener.touch&&!listener.mild&&!listener.reduced
 const send=ctx.createGain(),wet=ctx.createGain()
 const active=new Map<AudioScheduledSourceNode,()=>void>(),waves=new Map<Section,PeriodicWave>()
 let seed=230923
 const air=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 // One shared stereo impulse. Side walls, balcony fronts and dome give
 // different arrival times. High frequencies decay before the warm tail.
 const decay=detailed?1.52:.79
 // Preserve wall absorption and reflection widths at the device rate.
 const scale=48000/ctx.sampleRate,fast=1-.67**scale,slow=1-.921**scale
 const impulse=ctx.createBuffer(2,Math.round(ctx.sampleRate*decay),ctx.sampleRate)
 for(let c=0;c<2;c++){
  const data=impulse.getChannelData(c)
  let low=0,velvet=0
  for(let i=0;i<data.length;i++){
   const t=i/ctx.sampleRate
   const hiss=air()
   low+=fast*(hiss-low)
   velvet+=slow*(low-velvet)
   if(t>.031)data[i]=(velvet+.47*low*Math.exp(-5*t))*Math.exp(-6.5*t/decay)
  }
  for(const [ms,energy] of [[17+c*4,.94],[36-c*6,-.76],[59+c*5,.64],[91-c*5,-.51],[128+c*3,.27]]){
   const at=Math.round(ctx.sampleRate*ms/1000)
   for(let j=0;j<20/scale;j++)data[at+j]+=energy*Math.exp(-j*.32*scale)
  }
 }
 // The direct sound follows the player. A mono feed before panning lets
 // both walls answer even a hard-left piano, without a second convolution.
 function hall(){
  const room=ctx.createConvolver()
  room.buffer=impulse
  send.connect(room).connect(wet)
  return room
 }
 let room=hall(),pausedAt=-Infinity
 wet.gain.value=(detailed?.235:.145)*Math.SQRT1_2
 wet.connect(out)
 const lanes=new Map<Section,{air:BiquadFilterNode;seat:PannerNode|StereoPannerNode;gain:GainNode;until:number;fresh:boolean}>()
 for(const part of sections){
  const air=ctx.createBiquadFilter(),gain=ctx.createGain()
  const seat=positioner(ctx,part,!!listener&&detailed)
  air.type='lowpass';air.frequency.value=Math.min(17000,ctx.sampleRate*.46)
  if(air.Q)air.Q.value=-2
  if('pan' in seat)seat.pan.value=colour[part][0]
  air.connect(gain)
  gain.connect(seat).connect(out)
  gain.connect(send)
  lanes.set(part,{air,seat,gain,until:-1,fresh:true})
 }
 const local=listener?.camera.position.clone(),inverse=listener?.camera.quaternion.clone()
 const previous=local?.clone(),orientation=inverse?.clone()
 const unit=(x:number)=>Math.max(0,Math.min(1,x))
 let lastPosition=-1,lastComfort=false,dirty=false,until=-1
 function spatial(now:number){
  if(!listener||!local||!inverse||!previous||!orientation||now>=until)return
  if(!dirty&&now-lastPosition<(detailed?.032:.063))return
  const {camera,mild,reduced}=listener
  const {x,y,z}=camera.position,comfort=mild||reduced
  const moved=lastPosition<0||comfort!==lastComfort||previous.distanceToSquared(camera.position)>.000016||
   1-Math.abs(orientation.dot(camera.quaternion))>.00000038
  if(!dirty&&!moved)return
  inverse.copy(camera.quaternion).invert()
  // The door is the apparent source from the foyer or a side room.
  // Attenuation still uses the distance to the actual section, so crossing
  // a threshold never pulls the orchestra up to full volume.
  const arch=unit((Math.abs(x)-.85)/1.35),lobby=unit((z-13.25)/1.6)
  const wing=y<3?unit((Math.abs(x)-annex.door+.32)/(annex.landing-annex.door)):0
  const gallery=y>3?.34*unit((Math.hypot(x,Math.max(0,z))-12.29)/.61):0
  const wall=z>31.95||z< -26||Math.abs(x)>annex.back?.94:
   Math.max(lobby*(.5+.43*arch),gallery,wing*(.71+.16*unit(1.5-y)),.55*unit(-z-21.1))
  const aperture=Math.max(lobby,wing)
  const target=(p:AudioParam,v:number,fresh:boolean)=>{
   if(fresh)p.setValueAtTime(v,now)
   else p.setTargetAtTime(v,now,comfort?.11:.044)
  }
  for(const [part,lane] of lanes){
   const {air,seat,gain,fresh}=lane
   if(lane.until<=now||!moved&&!fresh)continue
   const [sx,sy,sz]=stations[part]
   const distance=local.set(sx,sy,sz).distanceTo(camera.position)
   if(aperture>0)local.set(sx*(1-aperture)+Math.sign(x)*annex.door*wing,sy+(1.65-sy)*aperture,sz*(1-aperture)+13.25*lobby)
   local.sub(camera.position).applyQuaternion(inverse)
   const d=Math.max(.45,local.length()),behind=Math.max(0,local.z/d)
   const width=comfort?.55:.94
   if('pan' in seat)target(seat.pan,width*local.x/d,fresh)
   else{
    target(seat.positionX,width*local.x/d,fresh)
    target(seat.positionY,width*local.y/d,fresh)
    target(seat.positionZ,comfort?-.88:local.z/d,fresh)
   }
   const presence=1/(1+.022*Math.max(0,distance-3))
   const cutoff=(2600+13900*presence**2)*(1-.83*wall)*(1-.42*behind)
   target(air.frequency,Math.min(ctx.sampleRate*.46,cutoff),fresh)
   target(gain.gain,(.52+.53*presence)*(1-.48*wall)*(1-.12*behind),fresh)
   lane.fresh=false
  }
  if(moved){
   const depth=unit((Math.hypot(x,y-2.4,z+16.9)-3)/26)
   const reflected=(comfort?.104:detailed?.194:.144)*(.67+.53*depth)+.074*wall
   target(wet.gain,reflected*Math.SQRT1_2,lastPosition<0)
   previous.copy(camera.position);orientation.copy(camera.quaternion)
   lastComfort=comfort
   lastPosition=now
  }
  dirty=false
 }
 // The felt, bow attack and breath use short coloured transients. Synthesise
 // them once per scene so no sample request can delay the first downbeat.
 const attackNoise=new Map<Section,AudioBuffer>()
 for(const part of sections){
  const [length,cut]=part==='piano'?[.093,.24]:part==='timpani'?[.21,.087]:[.325,.61]
  const buffer=ctx.createBuffer(1,Math.ceil(length*ctx.sampleRate),ctx.sampleRate)
  const data=buffer.getChannelData(0)
  let low=0
  for(let i=0;i<data.length;i++){
   low+=cut*(air()-low)
   data[i]=low*(1-i/data.length)**3*(part==='winds'?.124:part==='piano'?.47:.19)
  }
  attackNoise.set(part,buffer)
 }
 function voice(n:Note,origin:number){
  const {part,at,end,midi,level,reverse}=n
  const [,attack,fade,harmonics]=colour[part]
  const now=ctx.currentTime,start=Math.max(now,origin+at),finish=origin+end
  if(finish-start<.009)return
  // A suspended context also freezes the impulse response. On a quick
  // resume, discard that old tail before it can leak into the next cue.
  if(pausedAt>-Infinity){
   if(now-pausedAt<decay){
    send.disconnect();room.disconnect()
    room=hall()
   }
   pausedAt=-Infinity
  }
  const lane=lanes.get(part)!
  if(lane.until<=now){lane.fresh=true;dirty=true}
  lane.until=Math.max(lane.until,finish)
  until=Math.max(until,finish)
  const pitch=440*2**((midi-69)/12),duration=end-at
  const struck=part==='piano'||part==='timpani',hold=duration>100
  const shape=ctx.createGain()
  shape.connect(lane.air)
  const lowpass=ctx.createBiquadFilter()
  lowpass.connect(shape)
  const seek=Math.max(0,start-origin-at)
  // Resume a hammer in its decay instead of replaying the initial pitch
  // bend and opening the felt filter on an already sustained note.
  function sweep(param:AudioParam,from:number,to:number,length:number){
   const span=Math.min(duration,length)
   param.setValueAtTime(seek>=span?to:from*(to/from)**(seek/span),start)
   if(seek<span)param.exponentialRampToValueAtTime(to,origin+at+span)
  }
  if(struck)sweep(lowpass.frequency,pitch*(reverse?2.3:19),pitch*(reverse?19:2.3),.71)
  else lowpass.frequency.setValueAtTime(pitch*14,start)
  let sources=0
  function watch(source:AudioScheduledSourceNode,extra?:GainNode){
   sources++
   const release=()=>{
    if(!active.delete(source))return
    source.onended=null
    source.disconnect();extra?.disconnect()
    if(--sources===0){lowpass.disconnect();shape.disconnect()}
   }
   active.set(source,release)
   source.onended=release
  }
  const amp=shape.gain,peak=level*(hold?.61:1)
  const up=Math.min(attack,duration*.3),tail=Math.min(fade,duration*.46)
  const points=[[0,0],[up,1],[duration-tail,struck?.15:hold?.21:.765],[duration,0]]
  if(hold)points.splice(2,0,[4,.34])
  if(reverse)points.reverse().forEach(p=>p[0]=duration-p[0])
  amp.setValueAtTime(0,start)
  if(!reverse&&seek<.041){
   const noise=ctx.createBufferSource()
   noise.buffer=attackNoise.get(part)!
   noise.connect(shape);watch(noise)
   noise.start(start,Math.max(0,seek));noise.stop(finish)
  }
  for(let i=1;i<points.length;i++){
   const [t,value]=points[i], [before,prev]=points[i-1]
   if(seek>=t)continue
   // A seek exactly on a breakpoint must restore that breakpoint too.
   // Missing the four-second hold would fade up from zero over an hour.
   if(seek>.001&&seek>=before)amp.linearRampToValueAtTime(peak*(prev+(value-prev)*(seek-before)/(t-before)),Math.min(start+.01,origin+at+t))
   amp.linearRampToValueAtTime(peak*value,origin+at+t)
  }
  if(!waves.has(part))waves.set(part,ctx.createPeriodicWave(new Float32Array(harmonics.length+1),Float32Array.of(0,...harmonics)))
  const layers=part==='winds'?1:2
  for(let i=0;i<layers;i++){
   const osc=ctx.createOscillator(),gain=ctx.createGain()
   osc.setPeriodicWave(waves.get(part)!)
   const offset=i===0?1:part==='timpani'?1.506:part==='piano'?1.00177:1.0058
   gain.gain.value=i===0?(layers===1?1:.73):.42
   osc.frequency.value=pitch*offset
   if(part==='timpani'||part==='piano'){
    sweep(osc.detune,part==='timpani'?114:7,.1,.094)
   }else if(!hold){
    const bends=new Float32Array(84)
    for(let k=0;k<bends.length;k++){
     const t=seek+(finish-start)*k/(bends.length-1)
     bends[k]=Math.sin(t*(30+i*1.85)+midi)*Math.min(t*27,part==='brass'?3:9)-11*Math.exp(-28*t)
    }
    osc.detune.setValueCurveAtTime(bends,start,finish-start)
   }
   osc.connect(gain).connect(lowpass)
   watch(osc,gain)
   osc.start(start);osc.stop(finish)
  }
 }
 function silence(){
  for(const [source,release] of active){source.stop();release()}
  for(const lane of lanes.values())lane.until=-1
  until=-1;dirty=false
 }
 function pause(){
  const now=ctx.currentTime
  if(listener&&until+decay>now&&until>=0)pausedAt=now
  silence()
  if(listener){
   wet.gain.cancelScheduledValues(now)
   wet.gain.setValueAtTime(0,now)
   lastPosition=-1
  }
 }
 return {voice,silence,spatial,pause,dispose(){
  silence()
  for(const {air,seat,gain} of lanes.values()){air.disconnect();seat.disconnect();gain.disconnect()}
  lanes.clear();attackNoise.clear();waves.clear()
  send.disconnect();wet.disconnect();room.disconnect()
 }}
}

// Offline QA can send each section through the exact live signal path, one
// OfflineAudioContext at a time. The game itself owns no additional context.
export function scheduleTheatreStem(ctx:OfflineAudioContext,part?:Section,phase:'concert'|'resolve'='concert'){
 const orchestra=band(ctx,ctx.destination)
 for(const event of scores[phase])if(!part||event.part===part)orchestra.voice(event,0)
 return orchestra.dispose
}

export function theatreScore(audio:World['audio'],listener?:Listener){
 const muted=(a:NonNullable<World['audio']>)=>a.musicBus.gain?.value===0||a.ctx.state&&a.ctx.state!=='running'
 let orchestra=audio&&!muted(audio)?band(audio.ctx,audio.musicBus,listener):undefined
 let disposed=false
 let last='',origin=0,index=0,list:Note[]=[],holdAt=0,lastTime=0,held=0,holding=false
 function pause(){
  if(holding&&audio)held=Math.max(0,audio.ctx.currentTime-holdAt)
  holding=false
  orchestra?.pause();last=''
 }
 function tick(phase:string,age:number,remaining:number,found:number,taken:number,stretch=1){
  if(!audio||disposed)return
  const now=audio.ctx.currentTime,waiting=phase==='stand'||phase==='centre'
  if(waiting&&!holding)holdAt=now-held
  holding=waiting;held=0
  // Respect the shared score channel. Never touch master, speech or
  // effects gains. A silent channel can rejoin at the current cue age.
  if(muted(audio)){
   if(last)orchestra?.pause()
   last=''
   return
  }
  orchestra??=band(audio.ctx,audio.musicBus,listener)
  const elapsed=Math.max(0,1800-remaining/1000)
  const bar=Math.floor(elapsed/3)
  const key=waiting?'hold':phase==='search'?'search-'+bar:phase
  const time=waiting?now-holdAt:phase==='search'?elapsed-bar*3:age
  // Narration can slow down the shot. Use the same tempo for music and
  // musicians instead of restarting a sustained note every 160 ms of drift.
  const voiced=phase==='alarm'||phase==='incident'||phase==='resolve'
  const rate=voiced?Math.max(1,stretch):1
  if(last!==key||time<lastTime-.05||!voiced&&Math.abs(now-origin-time)>.16){
   // A shard picked up near the end of a search bar rings across the barline.
   if(phase!=='search'||last!=='search-'+(bar-1))orchestra.silence()
   list=phase==='search'?search(bar,found):scores[key]??[]
   last=key;index=0;origin=now-time
  }
  lastTime=time
  while(index<list.length&&list[index].at<time+.34/rate){
   const event=list[index++]
   if(voiced)orchestra.voice({...event,at:event.at*rate,end:event.end*rate},now-time*rate)
   else orchestra.voice(event,origin)
  }
  if(taken>0){
   const part=sections[(taken-1)%5],pitch=motif[(taken-1)%4]+12+(taken%2)*12
   orchestra.voice(note(part,0,1.11,pitch,.121),now)
   orchestra.voice(note('piano',.186,.97,pitch+7,.078),now)
  }
  orchestra.spatial(now)
 }
 return {tick,pause,dispose(){disposed=true;orchestra?.dispose();orchestra=undefined}}
}
