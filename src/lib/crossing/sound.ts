import {sceneFetch} from './scene-fetch'
import {effects} from './foley'
import {chapterDub} from './dub-cast'
import {newCaption} from './dub-captions'
import {dialogueMix,faceTime,peakGuard,scoreLevel,voicePlan} from './dialogue-mix'
import {expression,faceFile,intensity,lipTimbre,validatedTrack,type Role,type Track} from './performance'
import {encounterText} from './mars-lines'
import {localVoiceFor} from './local-voice'
import {keys,speech} from './voices'
import takes from './takes.json'
import {gameContext} from '../audio'
import {base} from '../catalog'
import type {World} from './api'
const cinemaBpm=[158,162,154,166,160,152,164,168,160,162,170,164,168,166,172,174,170,160,166,172,178,146]
// 24 bars per negative. Ignore the MP3 container padding on long fights.
function pressing(name:string){
 if(name==='cinema')return 22
 return /^(reel|hunt)-\d{2}$/.test(name)?Number(name.slice(-2)):0
}
export function orchestra(lang:string){
 const ctx=gameContext(),bus=ctx.createGain(),amb=ctx.createGain(),fx=ctx.createGain(),narrator=ctx.createGain()
 const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-10;limiter.ratio.value=8;limiter.attack.value=.003
 const mix=dialogueMix(ctx,bus)
 const cues=effects(ctx,fx)
 const output=peakGuard(ctx,limiter)
 bus.connect(limiter);output.connect(ctx.destination)
 // Keep user trims separate from score automation and dialogue ducking.
 const scoreTrim=ctx.createGain(),fxTrim=ctx.createGain()
 function forestMix(cue:'voice'|'strike'|'reset'){
  // Independent of the user's volume, mute and the score's own fades.
  const voice=cue==='voice'&&!muted(),strike=cue==='strike'
  ramp(mix.music.gain,voice?.24:strike?.55:1,voice?.019:.22)
  ramp(mix.effects.gain,voice?.45:1,voice?.019:.045)
 }
 amb.connect(scoreTrim).connect(mix.music);fx.connect(fxTrim).connect(mix.effects);narrator.connect(mix.input)
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const abort=new AbortController(),active=new Set<AudioScheduledSourceNode>()
 function watch(node:AudioScheduledSourceNode){
  active.add(node)
  node.onended=()=>{node.disconnect();active.delete(node)}
 }
 let last='',id=0,stopped=true,silent=false,enabled=true,offset=0,start=0,vol=0
 let dialogue:AudioBuffer|undefined,voice:AudioBufferSourceNode|undefined,cue:AudioBuffer|undefined
 let corridor:AudioBuffer|undefined
 let raveGain=1,open=0,under=0
 let shutter:BiquadFilterNode|undefined
 let projection=false,holding=false,head=0
 let track:{node:AudioBufferSourceNode,channel:GainNode}|undefined
 const ramp=(param:AudioParam,target:number,s=.045)=>param.setTargetAtTime(target,ctx.currentTime,s)
 let voices=1
 const muted=()=>silent||vol<=0||voices===0
 const unit=(v:number)=>Number.isFinite(v)?Math.min(1,Math.max(0,v)):1
 function balance(effects=1,speech=1,music=1){
  ramp(fxTrim.gain,unit(effects),.012);ramp(scoreTrim.gain,unit(music),.012)
  const quiet=muted()
  voices=unit(speech)
  voiceLevel(quiet)
 }
 function levels(v:number,on:boolean,mute=false){
  const quiet=muted()
  vol=v;enabled=on;silent=mute
  ramp(bus.gain,stopped?0:v);ramp(amb.gain,on?scoreLevel(last,under):0)
  ramp(fx.gain,.7)
  voiceLevel(quiet)
 }
 function voiceLevel(quiet:boolean){
  if(muted()){
   // The decoded cue keeps its position, but no speech or ducking leaks
   // through a muted narrator, including on the very first frame.
   narrator.gain.cancelScheduledValues(ctx.currentTime)
   narrator.gain.setValueAtTime(0,ctx.currentTime)
   if(!quiet){endUtterance();mix.reset()}
  }else{
   ramp(narrator.gain,voices,.012)
   if(utterance)utterance.volume=unit(vol*voices)
   if(quiet&&!stopped&&stage){
    offsetVoice+=Math.max(0,ctx.currentTime-saidAt)
    perform()
   }
   if(quiet&&!stopped&&voice?.buffer){
    const from=offsetVoice+ctx.currentTime-saidAt
    const remaining=Math.min(until,voice.buffer.duration)-from
    if(remaining>0)mix.play(voice.buffer,from,remaining,current,origin)
   }
  }
 }
 async function clip(path:string,owner:AbortSignal,priority:RequestPriority='auto',limit=30000){
  owner.throwIfAborted()
  const request=new AbortController(),cancel=()=>request.abort()
  owner.addEventListener('abort',cancel,{once:true})
  const timer=setTimeout(cancel,limit)
  try{
   const response=await sceneFetch(base+path+'.mp3',{signal:request.signal,priority})
   if(!response.ok)throw Error('Missing audio '+path)
   const bytes=await response.arrayBuffer()
   request.signal.throwIfAborted()
   return await ctx.decodeAudioData(bytes)
  }finally{
   clearTimeout(timer);owner.removeEventListener('abort',cancel)
  }
 }
 // Retain at most one decoded dialogue bank for quick checkpoint re-entry.
 // Music and other languages never enter this cache.
 let cached:{name:string;buffer:AudioBuffer}|undefined
 async function bank(name:string,k:number,signal:AbortSignal,limit:number){
  if(cached?.name===name)return cached.buffer
  const buffer=await clip('crossing/'+name,signal,'high',limit)
  if(k===token&&(name.startsWith('voice-')||name.startsWith('dub/cast-'))&&buffer.length*buffer.numberOfChannels*4<=24*1024*1024)
   cached={name,buffer}
  return buffer
 }
 function source(buffer:AudioBuffer,dest:GainNode,loop:boolean,at:number,end=buffer.duration){
  const n=ctx.createBufferSource();n.buffer=buffer;n.loop=loop;n.connect(dest)
  if(loop)n.loopEnd=end
  n.start(0,at%end);watch(n)
  return n
 }
 function fade(duration=.2){
  if(!track)return
  const {channel,node}=track;ramp(channel.gain,0,duration);node.stop(ctx.currentTime+duration*5.5);track=undefined
 }
 let intro:AudioBuffer|undefined
 function raveTime(){
  if(last==='rave'&&cue){
   const seconds=offset+(stopped?0:ctx.currentTime-start)
   return cue===intro?seconds%cue.duration:seconds
  }
 }
 function cutoff(){
  return Math.min(ctx.sampleRate*.48,245*Math.pow(86,open))
 }
 function immersion(amount:number){
  if(under===amount)return
  under=amount
  if(last==='wave'&&enabled)ramp(amb.gain,scoreLevel(last,under),.18)
 }
 function aperture(amount:number){
  if(last!=='rave'||amount===open)return
  open=amount
  if(shutter)ramp(shutter.frequency,cutoff(),.037)
 }
 function stare(amount:number){
  if(last!=='rave')return
  const level=.7*(1-.81*Math.max(0,Math.min(1,amount)))
  if(raveGain===level)return
  raveGain=level
  if(track&&cue&&track.node.buffer===cue)ramp(track.channel.gain,level,.064)
 }
 function begin(join=false){
  if(stopped||holding||!cue||last==='made-in-heaven'&&offset>=cue.duration)return
  fade(join?.015:projection?.035:.2)
  const channel=ctx.createGain();channel.gain.value=0
  if(last==='rave'){
   // Muffle the music behind the closed slats. A slow decode or a resumed
   // AudioContext starts at the actual position of the moving curtain.
   shutter=ctx.createBiquadFilter();shutter.type='lowpass'
   shutter.frequency.value=cutoff();shutter.Q.value=-3
   channel.connect(shutter);shutter.connect(amb)
  }else channel.connect(amb)
  if(projection){offset=head;start=ctx.currentTime}
  if(last==='rave'||last==='made-in-heaven')start=ctx.currentTime
  // Close the 32nd bar. Use the same boundary as the dance grid.
  const disc=pressing(last)
  const end=last==='rave'?Math.min(cue.duration,1992282/44100):
   disc?Math.min(cue.duration,5760/cinemaBpm[disc-1]):cue.duration
  track={node:source(cue,channel,last!=='made-in-heaven',offset,end),channel}
  ramp(channel.gain,last==='rave'?raveGain:disc?.75:1,join?.015:projection?.038:last==='rave'?.17:.28)
 }
 let scoreRequest:AbortController|undefined,retryMusic:ReturnType<typeof setTimeout>|undefined
 function cancelScore(){
  clearTimeout(retryMusic)
  scoreRequest?.abort();scoreRequest=undefined
 }
 // Only the last duel holds this recording, including when a player
 // quits before the final blow. Share its decode with the actual cue.
 let rewindClip:Promise<AudioBuffer>|undefined
 function prepareRewind(owner:AbortSignal){
  if(owner.aborted||rewindClip)return
  const task=clip('crossing/made-in-heaven',owner,'low')
  rewindClip=task
  const forget=()=>{if(rewindClip===task)rewindClip=undefined}
  owner.addEventListener('abort',forget,{once:true})
  void task.catch(e=>{forget();if(!owner.aborted)console.warn('IX · cue',e)})
 }
 function rewindTime(){
  if(last==='made-in-heaven'&&cue&&!stopped&&ctx.state==='running')return offset+ctx.currentTime-start
 }
 function music(name:string,lead?:string){
  if(last===name)return
  cancelScore()
  const film=name.startsWith('reel-')
  // The door has shut. Even a stalled foyer download must not leave the
  // club loop playing in the cinema, or an old score over a projection.
  if(projection||film||last==='rave'||pressing(last))fade(.035)
  projection=film;holding=false;head=0
  shutter=undefined;open=0;raveGain=name==='rave'?.7:1;last=name;cue=undefined;offset=0;start=ctx.currentTime
  intro=undefined
  const key=++id
  levels(vol,enabled,silent)
  if(!name){fade();return}
  if(name==='cinema'&&corridor){cue=corridor;begin();return}
  // The actual first 16 beats travel with the club chunk. No request or
  // extra user gesture is needed if the 182 s recording takes time to arrive.
  if(name==='rave'&&lead?.startsWith('data:')){
   const bytes=Uint8Array.from(atob(lead.slice(lead.indexOf(',')+1)),c=>c.charCodeAt(0))
   void ctx.decodeAudioData(bytes.buffer).then(b=>{
    if(key!==id||cue)return
    intro=cue=b;begin()
   }).catch(()=>{})
  }
  const controller=new AbortController()
  scoreRequest=controller
  const disc=pressing(name)
  const path=disc?'audio/cine-xvii/'+String(disc).padStart(2,'0'):'crossing/'+(name==='rave'?'ferro-nero':name)
  const urgent=!!disc||name==='made-in-heaven'||name==='rave'||name==='garage-redline'
  async function play(attempt=1){
   if(key!==id||abort.signal.aborted)return
   try{
    const b=await (name==='made-in-heaven'&&rewindClip||clip(path,controller.signal,urgent?'high':'auto'))
    if(key!==id)return
    if(name==='cinema')corridor=b
    const join=!!intro
    if(join)offset=raveTime()??0
    intro=undefined
    cue=b;begin(join)
   }catch(error){
    if(key!==id||abort.signal.aborted)return
    if(urgent&&attempt<3)
     retryMusic=setTimeout(()=>void play(attempt+1),1000*attempt)
    else{
     if(!cue)fade()
     console.warn('Score unavailable',name,error)
    }
   }
  }
  void play()
 }
 // The projector stops while the viewer is turned away. Seek on a late
 // decode, after a pause or after a long frame on a slower phone.
 function project(position:number,playing:boolean){
  if(!projection)return
  head=position
  if(!playing){
   if(!holding)fade(.035)
   holding=true
   return
  }
  const drift=Math.abs(ctx.currentTime-start+offset-position)
  if(holding||cue&&drift>.145){holding=false;begin()}
 }
 const dubbed=Object.hasOwn(takes,lang)
 let current:string='',token=0,local:SpeechSynthesisVoice|undefined,italian=false
 const italianCast=()=>italian
 let offsetVoice=0,until=0,saidAt=0,utterance:SpeechSynthesisUtterance|undefined
 const dict=speech(lang),encounter=encounterText(lang)
 const phrases=['first','afterFirst','second','afterSecond'] as const
 let duet:AudioBuffer|undefined
 let cast:ReturnType<typeof chapterDub>,alien:AudioBuffer|undefined,reference:number|undefined
 function takeLength(key='alone'){
  if(cast&&dialogue&&Object.hasOwn(cast.lines,key)){
   const [start,duration]=cast.lines[key]
   if(start>=0&&duration>0&&start+duration<=dialogue.duration+.025)return duration
  }
 }
 let takesGuest:Record<string,AudioBuffer|undefined>={}
 const captionsGuest:Record<string,string>={witness:'Questo è il sapore di un bugiardo.',guest1:'Ehi! Chi ha portato la palude su Marte?',guest2:"What's up, G?!"}
 const jaw=[0.05,0.406,0.904,0.988,0.867,0.427,0.057,0.0,0.0,0.04,0.329,0.713,0.676,0.512,0.292,0.042,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.116,0.746,0.723,0.411,0.064,0.0,0.181,0.843,0.77,0.127,0.056,0.437,0.919,1.0,1.0,0.962,0.763,0.788,0.65,0.514,0.615,0.74,0.776,0.77,0.839,0.732,0.764,0.883,0.705,0.256,0.262,0.876,0.973,0.974,0.987,0.935,0.859,0.589,0.402,0.403,0.797,0.685,0.56,0.5,0.327,0.049,0.0,0.0,0.0,0.0,0.0]
 function vocalPower(){
  if(stopped||!voice?.buffer||(current&&!takesGuest[current]))return 0
  const at=offsetVoice+ctx.currentTime-saidAt
  if(current==='witness')return jaw[Math.floor(at*25)]??0
  return at<until?intensity(voice.buffer,at):0
 }
 // Only a timed recording can expose a waveform. Let local speech and
 // captions use the cue clock. Never animate a previous speaker's line.
 function linePower(key:string){
  if(!cast||!Object.hasOwn(cast.lines,key)||!dialogue)return
  if(stopped||key!==current||voice?.buffer!==dialogue)return 0
  const at=offsetVoice+ctx.currentTime-saidAt
  if(at<origin||at>=until||at>=dialogue.duration)return 0
  return intensity(dialogue,at)
 }
 function lineTimbre(key:string){
  if(stopped||!dialogue||voice?.buffer!==dialogue||current!==key||!cast||!Object.hasOwn(cast.lines,key))return 0
  return lipTimbre(dialogue,offsetVoice+ctx.currentTime-saidAt,origin,until)
 }
 let faces:Track={},origin=0
 function face(actor:Role){
  if(stopped||!current||!voice?.buffer||!faces[current])return
  const at=offsetVoice+ctx.currentTime-saidAt
  if(at>=until||at>=voice.buffer.duration)return
  return expression(faces,current,actor,faceTime(at-origin,until-origin,reference),intensity(voice.buffer,at))
 }
 const engine=typeof window!=='undefined'&&'speechSynthesis' in window?window.speechSynthesis:undefined
 let stage:{words:string[];next:number}|undefined,deadline:ReturnType<typeof setTimeout>|undefined
 function endUtterance(){
  clearTimeout(deadline)
  if(utterance){utterance=undefined;engine?.cancel();mix.reset()}
 }
 // Loading a chapter and giving up on a recording have different deadlines.
 // A slow file can join the active line, including after a checkpoint or pause.
 let recordings=new AbortController(),pending:Promise<void>|undefined
 let retryAt=0
 function cancelCast(){
  recordings.abort();pending=undefined;retryAt=0
 }
 function retryVoice(){
  if(!cast||dialogue||abort.signal.aborted)return
  if(pending)return pending
  const name=cast.bank,k=token
  const controller=recordings
  pending=(async()=>{
   for(let attempt=0;attempt<2;attempt++){
    if(controller.signal.aborted||k!==token)return
    try{
     const pack=await bank(name,k,controller.signal,attempt?30000:18000)
     if(controller.signal.aborted||k!==token)return
     dialogue=pack
     if(!stopped&&!voice&&current&&cast&&Object.hasOwn(cast.lines,current)){
      offsetVoice+=Math.max(0,ctx.currentTime-saidAt)
      perform()
     }
     return
    }catch{
     if(controller.signal.aborted||k!==token)return
    }
   }
   retryAt=ctx.currentTime+15
  })().finally(()=>{if(recordings===controller)pending=undefined})
  return pending
 }
 const unavailable=()=>!!cast&&!dialogue&&!pending&&!muted()
 async function narration(chapter:number,waitForCast=true){
  cancelCast()
  recordings=new AbortController()
  const {signal}=recordings
  const k=++token
  endUtterance();mix.reset();voice?.stop();voice=undefined
  faces={};current='';italian=false;stage=cast=local=dialogue=duet=alien=reference=undefined
  takesGuest={}
  if(chapter===4)return // No dialogue, speech synthesis or face bank in New York.
  if(chapter===2||chapter===6){
   const lines=chapter===2?[['witness','crossing/garage/giudizio']]:[['guest1','guest/take1'],['guest2','guest/take2']]
   // The guest may appear much later. Join an active line at its game
   // timestamp, never restart it after a pause, skip or scene change.
   for(const [id,file] of lines)void clip(file,signal,'low').then(buffer=>{
    if(k!==token)return
    takesGuest[id]=buffer
    if(current!==id)return
    until=Math.min(until,buffer.duration)
    if(!stopped){
     offsetVoice+=Math.max(0,ctx.currentTime-saidAt)
     perform()
    }
   }).catch(()=>{/* A missing guest still has captions. */})
  }
  cast=chapterDub(chapter,lang)
  if(chapter===9&&!cast){
   // Resolve the cast before the first checkpoint tick. The local language
   // stays in the captions even when no matching offline voice is installed.
   const selected=engine&&typeof SpeechSynthesisUtterance==='function'
    ?await localVoiceFor(engine,lang,720,signal).catch(()=>undefined):undefined
   if(k!==token)return
   if(selected){local=selected;return}
   cast=chapterDub(9,'it');italian=!!cast
  }
  if(!cast&&![0,6,7,8].includes(chapter)){
   // Only on-device voices in the selected language. Don't delay the level.
   void localVoiceFor(engine,lang,720,signal).then(selected=>{
    if(k===token)local=selected
   }).catch(()=>{})
   return
  }
  function facial(sheet:string,omitGreeting=false){
   void fetch(base+'crossing/faces/'+sheet+'.json',{signal})
    .then(r=>r.ok?r.json():undefined).then(raw=>{
     if(k!==token)return
     const track=validatedTrack(raw)
     if(omitGreeting)delete track.tongue
     Object.assign(faces,track)
    }).catch(()=>{})
  }
  const plan=voicePlan(chapter,lang,dubbed)
  const sheet=faceFile(chapter,lang,dubbed)
  if(sheet)facial(sheet,!!plan.martian&&sheet!=='6-alien')
  if(plan.martian&&sheet!=='6-alien')facial('6-alien')
  if(cast){
   const pack=retryVoice()
   // Let the cast join at the current cue. Silent openings should not
   // spend the dialogue timeout waiting for the first spoken scene.
   if(!waitForCast)return
   // Alien greeting is independent of the human-language voice bank.
   const greeting=plan.martian?clip('crossing/'+plan.martian,signal).then(clip=>{
    if(k===token)alien=clip
   }).catch(()=>{}):undefined
   let timer:ReturnType<typeof setTimeout>|undefined
   try{
    await Promise.race([Promise.all([pack,greeting]),new Promise<void>(done=>{timer=setTimeout(done,chapter===9?12000:7500)})])
   }finally{clearTimeout(timer)}
   return
  }
  const selected=dubbed||(chapter===0&&plan.bank)?undefined:await localVoiceFor(engine,lang,720,signal)
  if(k!==token)return
  local=selected
  if(!plan.bank)return
  if(plan.duet){
   void clip('crossing/'+plan.duet,signal).then(buffer=>{
    if(k!==token)return
    duet=buffer
    if(!stopped&&!voice&&phrases.some(p=>p===current)){
     offsetVoice+=ctx.currentTime-saidAt
     perform()
    }
   }).catch(()=>{})
  }
  try{const buffer=await bank(plan.bank,k,signal,12000);if(k===token)dialogue=buffer}catch{if(k===token)dialogue=undefined}
 }
 function speak(secs:number){
  voice?.stop();voice=undefined
  if(!stopped&&dialogue&&secs<dialogue.duration){
   origin=0;offsetVoice=secs;saidAt=ctx.currentTime;until=dialogue.duration
   if(!muted())mix.play(dialogue,secs,dialogue.duration-secs,'',origin)
   voice=source(dialogue,narrator,false,secs)
  }
 }
 function fallbackStage(){
  // A listed device voice can also fail at speak() time. Join the recording
  // at the live cue, just as a delayed bank does on checkpoint re-entry.
  const fallback=chapterDub(9,'it'),span=fallback?.lines[current]
  if(!fallback||!span){stage=undefined;current='';return}
  stage=local=undefined;cast=fallback;italian=true
  origin=span[0];until=origin+span[1]
  offsetVoice+=origin+Math.max(0,ctx.currentTime-saidAt);saidAt=ctx.currentTime
  void retryVoice()
 }
 function sayLocal(text:string){
  endUtterance()
  if(!text||cast||!local||!engine||stopped||muted())return
  const cue=stage
  try{
   const u=new SpeechSynthesisUtterance(text)
   u.voice=local;u.lang=local.lang;u.volume=unit(vol*voices)
   u.onstart=()=>{if(utterance===u)mix.speech()}
   if(cue){
    const first=cue.next
    u.onboundary=e=>{
     if(utterance!==u||e.name!=='word')return
     const count=text.slice(0,e.charIndex).match(/\S+/gu)?.length??0
     cue.next=Math.max(cue.next,first+count+1)
    }
    deadline=setTimeout(()=>{
     if(utterance===u){endUtterance();stage=undefined;current=''}
    },(until-offsetVoice)*1000)
   }
   u.onend=()=>{
    if(utterance!==u)return
    clearTimeout(deadline);utterance=undefined;mix.reset()
    if(cue){stage=undefined;current=''}
   }
   u.onerror=()=>{
    if(utterance!==u)return
    clearTimeout(deadline);utterance=undefined;mix.reset()
    if(cue)fallbackStage()
   }
   utterance=u;engine.speak(u)
  }catch{
   clearTimeout(deadline);utterance=undefined;mix.reset()
   if(cue)fallbackStage()
  }
 }
 function perform(){
  if(!current||stopped)return
  saidAt=ctx.currentTime
  if(until<=offsetVoice)return
  if(stage){
   // Web Speech cannot seek. Resume at a word boundary, estimating from the
   // scene clock on devices without word events or after a saved checkpoint.
   stage.next=Math.max(stage.next,Math.floor(stage.words.length*offsetVoice/until))
   return sayLocal(stage.words.slice(stage.next).join(' '))
  }
  const idx=keys.indexOf(current)
  const moment=phrases.find(key=>key===current)
  const single=takesGuest[current]
  if(!single&&Object.hasOwn(captionsGuest,current))return
  if(!cast&&!single&&local&&moment)return sayLocal(encounter[moment])
  if(!cast&&!single&&local&&idx>=0&&current!=='tongue')return sayLocal(dict[idx])
  if(!cast&&!single&&!dubbed&&current!=='tongue')return
  const pool=single??(cast?(current==='tongue'?alien:dialogue):(moment?duet:dialogue))
  if(!pool||offsetVoice>=pool.duration)return
  const span=Math.min(until,pool.duration)-offsetVoice
  if(!muted())mix.play(pool,offsetVoice,span,current,origin)
  voice=source(pool,narrator,false,offsetVoice);voice.stop(ctx.currentTime+span)
 }
 function line(key:string,seek=0,secondsLeft?:number){
  endUtterance();stage=undefined;mix.reset();voice?.stop();voice=undefined;current=''
  const idx=phrases.findIndex(k=>k===key)
  reference=undefined
  if(!key||key==='alone')return ''
  if(Object.hasOwn(captionsGuest,key)){
   current=key;origin=0;offsetVoice=Math.max(0,seek)
   until=Math.min(takesGuest[key]?.duration??Infinity,offsetVoice+(secondsLeft??Infinity))
   perform()
   return captionsGuest[key]
  }
  const caption=(key==='tongue'?undefined:newCaption(lang,key))??(idx>=0?encounter[phrases[idx]]:dict[keys.indexOf(key)]??'')
  if(cast){
   if(key==='tongue'){
    if(!alien)return caption
    origin=offsetVoice=0;until=alien.duration
   }else{
    const span=Object.hasOwn(cast.lines,key)?cast.lines[key]:undefined
    if(!span||!Number.isFinite(span[0])||!Number.isFinite(span[1])||span[0]<0||span[1]<=0)return caption
    if(!dialogue&&ctx.currentTime>=retryAt)void retryVoice()
    origin=span[0];until=origin+span[1]
    offsetVoice=origin+Math.max(0,seek)
    if(offsetVoice>=until)return caption
    if(dubbed)reference=idx>=0?3.75:(takes[lang as keyof typeof takes] as Record<string,number[]>)[key]?.[1]
   }
   current=key
   perform()
   return caption
  }
  if(idx>=0){
   current=key;origin=offsetVoice=4*idx;until=offsetVoice+3.75
   perform()
   return caption
  }
  if(!keys.includes(key)){
   if(local&&key.startsWith('theatre.')){
    const words=caption.split(' · ').slice(1).join(' · ').match(/\S+/gu)
    if(words){
     origin=0;offsetVoice=Math.max(0,seek)
     until=secondsLeft===undefined?Math.max(1,words.length*.4):offsetVoice+secondsLeft
     if(offsetVoice<until){current=key;stage={words,next:0};perform()}
    }
   }else if(!seek&&local&&!/^(?:tide|echo|filo)\./.test(key))sayLocal(caption)
   return caption
  }
  current=key
  if(dubbed){
   const table=takes[lang as keyof typeof takes] as Record<string,number[]>
   const [offset,length]=table[key]
   origin=offsetVoice=offset;until=offset+length+.016
  }else{
   origin=offsetVoice=0;until=key==='tongue'?dialogue?.duration??0:Infinity
  }
  perform()
  return caption
 }
 function pause(){
  if(stopped)return
  cues.stop()
  endUtterance();mix.reset()
  if(current){
   // A system utterance has no seek position. Don't replay an old line
   // after a later pause if it was already spoken or only captioned.
   if(!stage&&!Object.hasOwn(captionsGuest,current)&&!cast&&!dubbed&&current!=='tongue')current=''
   else offsetVoice+=ctx.currentTime-saidAt
  }
  if(last!=='rave'||cue)offset+=ctx.currentTime-start
  stopped=true;levels(vol,enabled,silent);fade(last==='rave'?.008:.2)
  voice?.stop();voice=undefined
 }
 function resume(){
  if(!stopped)return
  stopped=false;start=ctx.currentTime;levels(vol,enabled,silent);begin();perform()
 }
 function clear(){cancelCast();cancelScore();pause();takesGuest={};italian=false;stage=cast=alien=reference=local=undefined;faces={};under=0;endUtterance();current='';token++;id++;last='';dialogue=duet=cue=corridor=intro=undefined;offset=head=0;projection=holding=false}
 const sound:World['sound']=(kind,pan=0)=>{
  if(stopped||abort.signal.aborted||vol<=0)return
  cues.play(kind,pan)
 }
 function dispose(){clear();cached=undefined;abort.abort();active.forEach(n=>{n.onended=null;n.stop();n.disconnect()});active.clear();output.disconnect();limiter.disconnect();bus.disconnect()}
 levels(0,true)
 return {unavailable,retryVoice,balance,audio:{ctx,fx,narrator,forestMix,prepareRewind,rewindTime,musicBus:amb,noise,immersion,stare,raveTime,aperture,face,vocalPower,linePower,lineTimbre,takeLength,italianCast},music,project,levels,resume,pause,dispose,sound,clear,narration,speak,line,sayLocal,now:()=>ctx.currentTime}
}
