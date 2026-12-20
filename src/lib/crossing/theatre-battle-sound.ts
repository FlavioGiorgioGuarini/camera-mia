import type {World} from './api'

type Cue='parry'|'hit'|'hurt'|'launch'|'roar'|'shield'|'victory'
type Instrument='bow'|'horn'|'sub'|'drum'|'chain'|'metal'|'air'|'throat'
type Part={
 bpm:number,root:number,accents:string,changes:number[],ostinato:number[],calls:number[]
}

// Eighth-note accent maps: 3 = ensemble, 2 = frame drum, 1 = chain, 0 = breath.
// Each form has its own metre, pedal changes, string figure and answering call.
const parts:Part[]=[
 {bpm:116,root:33,accents:'3001020030012020',changes:[0,0,1,-2,0,3,1,-2],ostinato:[0,7,0,3,1,7,1,3],calls:[7,3,0,1]},
 {bpm:138,root:38,accents:'301200301201',changes:[0,3,5,7,0,3,8,7],ostinato:[0,7,12,15,12,7],calls:[12,10,7,15]},
 {bpm:88,root:32,accents:'300001020010',changes:[0,-2,-4,-1,0,1,5,1],ostinato:[12,7,1,0,7,10],calls:[1,0,7,6]},
 {bpm:161,root:35,accents:'30120103012010',changes:[0,0,-1,3,0,-1,3,5],ostinato:[0,1,7,0,6,7,12],calls:[6,7,12,13]},
 {bpm:107,root:36,accents:'300201001200',changes:[0,5,3,-2,0,5,8,7],ostinato:[12,7,3,0,7,10],calls:[7,12,15,10]},
 {bpm:149,root:34,accents:'3021030201',changes:[0,1,0,-4,0,1,3,-2],ostinato:[0,1,0,6,7],calls:[7,6,1,0]},
 {bpm:143,root:31,accents:'3002012030102121',changes:[0,0,3,5,0,1,3,1],ostinato:[0,7,12,13,12,7,3,1],calls:[12,7,3,1]},
 {bpm:174,root:33,accents:'3021030130213021',changes:[0,-2,-4,1,0,3,1,5],ostinato:[0,12,7,0,13,7,0,12],calls:[12,13,7,6]}
]

const hz=(m:number)=>440*Math.pow(2,(m-69)/12)
const tau=2*Math.PI
// Reuse the printed orchestra between rounds, never retaining its context.
const banks=new WeakMap<AudioContext,Map<Instrument,AudioBuffer>>()

// Reusable instrument samples. A single scheduled voice only needs a buffer
// source and an envelope, with no live oscillators, filters or timer callbacks.
function print(ctx:AudioContext,noise:Float32Array,kind:Instrument){
 const strings=kind==='bow',brass=kind==='horn',pitched=strings||brass
 const sr=22050,n=Math.ceil(sr*(pitched?2.45:kind==='sub'?1.5:kind==='chain'?.3:1.24))
 const clip=ctx.createBuffer(pitched?2:1,n,sr)
 let index=0
 const grain=()=>{if(index>=noise.length)index=0;return noise[index++]}
 const step=tau/sr
 for(let ch=0;ch<clip.numberOfChannels;ch++){
  const out=clip.getChannelData(ch)
  let phase=0,other=0,slow=0,low=0,band=0
  for(let i=0;i<n;i++){
   const t=i/sr,u=i/n,r=grain()
   if(pitched){
    const freq=(strings?220:110)*(ch?.9971:1.0029)
    const vibrato=.004*Math.sin(tau*(5.2+.22*ch)*t)*Math.min(1,t*3)
    phase+=step*freq*(1+vibrato+slow*.006)
    other+=step*freq*(ch?1.005:.995)
    slow=.985*slow+.015*r
    const a=phase+.76*Math.sin(phase)*(strings?.49:1.24)
    const b=other+.35*Math.sin(2*other)
    const main=.41*Math.sin(a)+.21*Math.sin(b)
    const edge=.14*Math.sin(phase*2)+.113*Math.sin(other*3)+.081*Math.sin(phase*4)+.04*Math.sin(other*5)
    out[i]=main+edge*(strings?1.29:.87)+slow*.19+r*(strings?.021:.008)
   } else if(kind==='sub'){
    phase+=step*55
    out[i]=.74*Math.sin(phase)+.191*Math.sin(phase*2)+.066*Math.sin(phase*3)
   } else if(kind==='drum'){
    phase+=step*(56+141*Math.exp(-52*t)+19*Math.exp(-6*t))
    low+=.238*(r-low)
    out[i]=Math.exp(-5.4*t)*(.612*Math.sin(phase)+.24*Math.sin(phase*1.52)+.088*Math.sin(phase*2.35))+Math.exp(-27*t)*(.41*low+.127*r)
   } else if(kind==='chain'){
    slow+=.45*(r-slow)
    out[i]=(r-slow)*Math.exp(-31*t)*.39+.31*Math.sin(tau*207*t)*Math.exp(-32*t)
   } else if(kind==='metal'){
    phase+=step*674
    out[i]=Math.exp(-4.38*t)*(.38*Math.sin(phase)+.211*Math.sin(phase*2.393)+.15*Math.sin(phase*3.82)+.12*Math.sin(phase*6.37))+.16*r*Math.exp(-65*t)
   } else {
    const roar=kind==='throat'
    phase+=step*(roar?67+8*Math.sin(t*23)-29*u:0)
    const f=roar?.094+.061*Math.sin(Math.PI*u):.064+.67*(1-u)**3
    const excitation=roar?.29*r+.581*Math.sin(phase+2.42*Math.sin(phase)):r
    low+=f*band
    band+=f*(excitation-low-.359*band)
    out[i]=Math.tanh(band*(roar?.819:.528))*(roar?.71:.63)
   }
  }
 }
 return clip
}

export function battleSound(w:World,id:number){
 const audio=w.audio
 if(!audio)return {tick(_t:number,_intensity:number){},fx(_name:Cue){},warning(){},pause(){},dispose(){}}
 const {ctx,musicBus,noise}=audio
 const score=ctx.createGain(),effects=ctx.createGain()
 score.gain.value=.84
 effects.gain.value=.79
 score.connect(musicBus)
 effects.connect(audio.fx)
 const part=parts[id],step=30/part.bpm,count=part.accents.length
 const cache=banks.get(ctx)??new Map<Instrument,AudioBuffer>()
 banks.set(ctx,cache)
 const active=new Map<AudioBufferSourceNode,GainNode>()
 let next=-1,previous=-1,paused=false,closed=false,won=false
 function note(track:AudioNode,kind:Instrument,at:number,duration:number,rate:number,amplitude:number,attack=.004,end=rate){
  if(active.size>=48||amplitude<.001)return
  let clip=cache.get(kind)
  if(!clip){
   clip=print(ctx,noise.getChannelData(0),kind)
   cache.set(kind,clip)
  }
  const span=Math.min(duration,clip.duration/Math.max(rate,end)-.003)
  if(span<.012)return
  const source=ctx.createBufferSource(),voice=ctx.createGain()
  source.buffer=clip
  source.playbackRate.setValueAtTime(rate,at)
  if(end!==rate)source.playbackRate.exponentialRampToValueAtTime(end,at+span)
  const rise=Math.min(attack,span*.48), release=kind==='bow'||kind==='horn'||kind==='sub'
  voice.gain.setValueAtTime(0,at)
  voice.gain.linearRampToValueAtTime(amplitude,at+rise)
  voice.gain.linearRampToValueAtTime(amplitude*(release?.76:.84),at+span*(release?.627:.573))
  voice.gain.linearRampToValueAtTime(0,at+span)
  source.connect(voice).connect(track)
  active.set(source,voice)
  source.onended=()=>{
   source.disconnect()
   voice.disconnect()
   active.delete(source)
  }
  source.start(at)
  source.stop(at+span+.002)
 }
 function arrange(n:number,at:number,heat:number){
  const k=n%count,bar=Math.floor(n/count),accent=Number(part.accents[k])
  const pedal=part.root+part.changes[bar%part.changes.length]
  const move=bar%8>=4
  const summit=id===7||heat>.69
  const arch=k===0||k===count/2||accent===3
  const airy=id===2||id===4
  if(arch){
   const bass=hz(pedal)
   note(score,'sub',at,step*(accent===3?3.18:1.93),bass/55,.165+.068*heat,.026)
   if(k===0||accent===3){
    note(score,'horn',at,step*(airy?5.4:3.72),bass/55,.117+heat*.061,.091)
    if(summit||move)note(score,'horn',at+.017,step*3.19,hz(pedal+19)/110,.088,.153)
   }
  }
  if(accent>=2)note(score,'drum',at,.671,accent===3?.819:1.218,(accent===3?.397:.226)*(.72+heat*.49),.002)
  if(accent===1&&(heat>.25||id===3||id===5||id===7)){
   note(score,'chain',at,.184,.814+(k%3)*.131,.082+.138*heat)
   if(summit&&k>count-4)note(score,'chain',at+step*.5,.123,1.355,.124)
  }
  const riff=part.ostinato
  const pitch=pedal+12+riff[(k+(move?2:0))%riff.length]
  if(!airy||!(k%2)||heat>.48){
   note(score,'bow',at+.008,step*(airy?1.61:.849),hz(pitch)/220,(accent===3?.145:.11)+heat*.035,.017)
   if(summit&&k%2===0)note(score,'bow',at+.5*step,.504*step,hz(pitch+12)/220,.071,.007)
  }
  if(k===0||k===Math.floor(count*.5)){
   const above=part.calls[(bar+(k?1:0))%4]
   note(score,'bow',at+.023,step*(airy?5.93:4.22),hz(pedal+24+above)/220,.088+heat*.047,.136)
   if(airy||summit&&bar%2===1)note(score,'metal',at+.019,.738,hz(pedal+36+above)/674,.044,.013)
  }
  // A second rhythm cuts across each repeating ground bass.
  if(id===7&&(k===0||k===6||k===12)){
   note(score,'horn',at+.031,step*3.47,hz(pedal+7)/110,.108,.073)
   note(score,'chain',at+.013,.129,.71,.22)
   if(k===12)note(score,'drum',at+step*1.5,.4,1.412,.242)
  }else if(id===2&&k===4){
   note(score,'metal',at,step*3,hz(pedal+31)/674,.089,.129)
   note(score,'air',at,step*2.7,.454,.113,.276,.917)
  }else if(id===4&&k===8){
   note(score,'bow',at,step*2.6,hz(pedal+31)/220,.106,.157)
  }else if(id===5&&k%5===3){
   note(score,'chain',at+step*.5,.135,.672,.202)
  }else if(id===6&&k===8){
   note(score,'throat',at,step*5,.683,.095,.239,.458)
  }
  if(k===count-3&&(bar%4===3||summit)){
   note(score,'air',at,step*3,.844,.074,step*1.32,1.581)
   if(move)note(score,'drum',at+step*1.5,.373,1.573,.247)
  }
 }
 function stopVoices(){
  const now=ctx.currentTime
  for(const [node,voice] of active){
   // A short release prevents a cut across a bass waveform at the cadence.
   if(typeof voice.gain.cancelAndHoldAtTime==='function')voice.gain.cancelAndHoldAtTime(now)
   else{
    const level=voice.gain.value
    voice.gain.cancelScheduledValues(now)
    voice.gain.setValueAtTime(level,now)
   }
   voice.gain.linearRampToValueAtTime(0,now+.017)
   node.stop(now+.02)
  }
  active.clear()
 }
 function tick(t:number,intensity:number,playScore=true){
  if(closed||won||ctx.state==='closed'||ctx.state==='suspended'||!Number.isFinite(t))return
  if(!playScore){paused=false;return}
  const now=ctx.currentTime
  if(paused||next<0||t<previous-.011||t>previous+.38){
   if(next>=0)stopVoices()
   next=Math.max(0,Math.ceil((t-.069)/step))
   paused=false
  }
  previous=t
  const heat=Math.max(0,Math.min(1,intensity))
  // Use the fight clock as the only transport. Late frames skip missed beats.
  while(next*step<=t+.114){
   const delta=next*step-t
   if(delta>=-.093)arrange(next,now+.009+Math.max(0,delta),heat)
   next++
  }
 }
 // Only instantiated on a late-form attack. Feed the effects bus so
 // disabling music never silences the warning; keep the visual cue too.
 const bankside=new Map<number,StereoPannerNode>()
 const signature:Instrument[]=['drum','air','bow','metal','horn','chain','throat','sub']
 function warning(side:number,gesture:number){
  if(closed||paused||ctx.state!=='running')return
  let ear=bankside.get(side)
  if(!ear&&typeof ctx.createStereoPanner==='function'){
   ear=ctx.createStereoPanner();ear.pan.value=.61*side;ear.connect(effects)
   bankside.set(side,ear)
  }
  const onset=ctx.currentTime+.006,rate=.72+gesture*.23
  note(ear??effects,signature[id],onset,.38,rate,.27,.013,rate*(gesture===1?.67:1.26))
  note(ear??effects,gesture===2?'metal':'chain',onset+.051+.04*gesture,.23,.69+id*.089,.167)
 }
 function fx(name:Cue){
  if(closed||paused||ctx.state==='closed'||ctx.state==='suspended')return
  const at=ctx.currentTime+.004
  const cue=(kind:Instrument,offset:number,span:number,rate:number,amp:number,attack=.003,end=rate)=>note(effects,kind,at+offset,span,rate,amp,attack,end)
  switch(name){
   case 'parry':
    cue('chain',0,.126,.79,.51)
    cue('metal',.002,.714,1.347,.575)
    cue('metal',.053,.534,2.018,.296)
    cue('drum',0,.23,1.94,.229)
    break
   case 'hit':
    cue('air',0,.182,2.59,.396,.018,.812)
    cue('chain',.041,.194,.553,.427)
    cue('drum',.044,.437,1.091,.653)
    cue('metal',.045,.382,.556,.187)
    break
   case 'hurt':
    cue('drum',0,.741,.621,.633)
    cue('throat',.008,.454,.994,.321,.023,.37)
    cue('chain',0,.245,.44,.487)
    break
   case 'launch':
    cue('air',0,.537,.501,.536,.092,2.126)
    cue('sub',.018,.347,2.14,.331,.017,.61)
    if(id===7){
     cue('throat',.067,.754,1.533,.31,.069,.479)
     cue('metal',.039,.569,.37,.242)
    }else cue('metal',.137,.35,1.081,.146)
    break
   case 'roar':
    cue('drum',0,.922,.766,.538)
    cue('throat',.019,1.43,id===7?.72:.873+id*.058,.563,.121,.437)
    cue('horn',.074,1.264,.73,.302,.093,.422)
    break
   case 'shield':
    cue('drum',0,.342,1.332,.399)
    cue('metal',.005,.972,.643,.458)
    cue('metal',.086,.864,.966,.238)
    break
   case 'victory':
    won=true
    stopVoices()
    cue('drum',0,.831,.812,.454)
    for(const [i,d] of [0,7,12,15,19,24].entries()){
     const root=hz(part.root+12+d)
     cue('horn',i*.091,1.641,root/110,.178,.081)
     cue('metal',i*.091,1.113,root/169,.151)
    }
    break
  }
 }
 function pause(){
  if(closed||paused)return
  paused=true
  stopVoices()
 }
 function dispose(){
  if(closed)return
  pause()
  closed=true
  for(const ear of bankside.values())ear.disconnect()
  bankside.clear()
  score.disconnect()
  effects.disconnect()
 }
 return {tick,fx,warning,pause,dispose}
}
