import type {World} from './api'

// La ventitreesima battuta · five measures, four beats each. The keyboard and
// the camera read the same transport as the orchestra, even with sound off.
export const quarter=60/80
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
 montage:Array.from({length:23},(_,i)=>note(sections[i%5],i*.336,.63,motif[i%4]+12*(i%3),.059)),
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

function band(ctx:BaseAudioContext,out:AudioNode){
 const blend=ctx.createGain(),room=ctx.createConvolver(),wet=ctx.createGain()
 const active=new Set<AudioScheduledSourceNode>(),waves=new Map<Section,PeriodicWave>()
 let seed=230923
 const air=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1)
 const impulse=ctx.createBuffer(2,Math.round(ctx.sampleRate*1.52),ctx.sampleRate)
 for(let c=0;c<2;c++){
  const data=impulse.getChannelData(c)
  let low=0
  for(let i=0;i<data.length;i++){
   const t=i/ctx.sampleRate
   low+=.35*(air()-low)
   if(t>.027)data[i]=low*Math.exp(-4.3*t)
  }
 }
 room.buffer=impulse;wet.gain.value=.29
 blend.connect(out);blend.connect(room).connect(wet).connect(out)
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
  const [pan,attack,fade,harmonics]=colour[part]
  const now=ctx.currentTime,start=Math.max(now,origin+at),finish=origin+end
  if(finish-start<.009)return
  const pitch=440*2**((midi-69)/12),duration=end-at
  const struck=part==='piano'||part==='timpani',hold=duration>100
  const shape=ctx.createGain(),seat=ctx.createStereoPanner()
  seat.pan.value=pan+.061*Math.cos(midi)
  shape.connect(seat).connect(blend)
  const lowpass=ctx.createBiquadFilter()
  lowpass.connect(shape)
  lowpass.frequency.setValueAtTime(struck?pitch*(reverse?2.3:19):pitch*14,start)
  if(struck)lowpass.frequency.exponentialRampToValueAtTime(pitch*(reverse?19:2.3),Math.min(finish,start+.71))
  const amp=shape.gain,peak=level*(hold?.61:1)
  const up=Math.min(attack,duration*.3),tail=Math.min(fade,duration*.46)
  const points=[[0,0],[up,1],[duration-tail,struck?.15:hold?.21:.765],[duration,0]]
  if(hold)points.splice(2,0,[4,.34])
  if(reverse)points.reverse().forEach(p=>p[0]=duration-p[0])
  amp.setValueAtTime(0,start)
  const seek=start-origin-at
  if(!reverse&&seek<.041){
   const noise=ctx.createBufferSource()
   noise.buffer=attackNoise.get(part)!
   noise.connect(shape);active.add(noise)
   noise.onended=()=>{active.delete(noise);noise.disconnect()}
   noise.start(start,Math.max(0,seek));noise.stop(finish)
  }
  for(let i=1;i<points.length;i++){
   const [t,value]=points[i], [before,prev]=points[i-1]
   if(seek>=t)continue
   if(seek>before+.001)amp.linearRampToValueAtTime(peak*(prev+(value-prev)*(seek-before)/(t-before)),Math.min(start+.01,origin+at+t))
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
    osc.detune.setValueAtTime(part==='timpani'?114:7,start)
    osc.detune.exponentialRampToValueAtTime(.1,start+.094)
   }else if(!hold){
    const bends=new Float32Array(84)
    for(let k=0;k<bends.length;k++){
     const t=seek+(finish-start)*k/(bends.length-1)
     bends[k]=Math.sin(t*(30+i*1.85)+midi)*Math.min(t*27,part==='brass'?3:9)-11*Math.exp(-28*t)
    }
    osc.detune.setValueCurveAtTime(bends,start,finish-start)
   }
   osc.connect(gain).connect(lowpass)
   active.add(osc)
   osc.onended=()=>{active.delete(osc);osc.disconnect();gain.disconnect()}
   osc.start(start);osc.stop(finish)
  }
 }
 function silence(){
  for(const source of active){source.stop();source.disconnect()}
  active.clear()
 }
 return {voice,silence,dispose(){silence();blend.disconnect();wet.disconnect();room.disconnect()}}
}

// Offline QA can send each section through the exact live signal path, one
// OfflineAudioContext at a time. The game itself owns no additional context.
export function scheduleTheatreStem(ctx:OfflineAudioContext,part?:Section,phase:'concert'|'resolve'='concert'){
 const orchestra=band(ctx,ctx.destination)
 for(const event of scores[phase])if(!part||event.part===part)orchestra.voice(event,0)
 return orchestra.dispose
}

export function theatreScore(audio:World['audio']){
 let orchestra=audio?band(audio.ctx,audio.musicBus):undefined
 let last='',origin=0,index=0,list:Note[]=[],holdAt=0
 function pause(){
  orchestra?.silence();last=''
 }
 function tick(phase:string,age:number,remaining:number,found:number,taken:number){
  if(!audio||!orchestra)return
  const now=audio.ctx.currentTime,waiting=phase==='stand'||phase==='centre'
  if(waiting&&last!=='hold')holdAt=now
  const elapsed=Math.max(0,1800-remaining/1000)
  const bar=Math.floor(elapsed/3)
  const key=waiting?'hold':phase==='search'?'search-'+bar:phase
  const time=waiting?now-holdAt:phase==='search'?elapsed-bar*3:age
  if(last!==key||Math.abs(now-origin-time)>.16){
   // A shard picked up near the end of a search bar rings across the barline.
   if(phase!=='search'||last!=='search-'+(bar-1))orchestra.silence()
   list=phase==='search'?search(bar,found):scores[key]??[]
   last=key;index=0;origin=now-time
  }
  while(index<list.length&&list[index].at<time+.34)orchestra.voice(list[index++],origin)
  if(taken>0){
   const part=sections[(taken-1)%5],pitch=motif[(taken-1)%4]+12+(taken%2)*12
   orchestra.voice(note(part,0,1.11,pitch,.121),now)
   orchestra.voice(note('piano',.186,.97,pitch+7,.078),now)
  }
 }
 return {tick,pause,dispose(){orchestra?.dispose();orchestra=undefined}}
}
