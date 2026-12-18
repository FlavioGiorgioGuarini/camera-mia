import {chapterDub} from './dub-cast'
import {newCaption} from './dub-captions'
import {dialogueMix,faceTime,flightTake,peakGuard,scoreLevel,voicePlan} from './dialogue-mix'
import {expression,faceFile,intensity,validatedTrack,type Role,type Track} from './performance'
import {encounterText} from './mars-lines'
import {localVoiceFor} from './local-voice'
import {keys,speech} from './voices'
import takes from './takes.json'
import {gameContext} from '../audio'
import {base} from '../catalog'
import type {World} from './api'
export function orchestra(lang:string){
 const ctx=gameContext(),bus=ctx.createGain(),amb=ctx.createGain(),fx=ctx.createGain(),narrator=ctx.createGain()
 const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-10;limiter.ratio.value=8;limiter.attack.value=.003
 const mix=dialogueMix(ctx,bus)
 const output=peakGuard(ctx,limiter)
 bus.connect(limiter);output.connect(ctx.destination)
 // Keep user trims separate from score automation and dialogue ducking.
 const scoreTrim=ctx.createGain(),fxTrim=ctx.createGain(),forestBed=ctx.createGain(),forestRoom=ctx.createGain()
 function forestMix(cue:'voice'|'strike'|'reset'){
  // Independent of the user's volume, mute and the score's own fades.
  const voice=cue==='voice'&&!muted(),strike=cue==='strike'
  ramp(forestBed.gain,voice?.24:strike?.55:1,voice?.019:.22)
  ramp(forestRoom.gain,voice?.45:1,voice?.019:.045)
 }
 amb.connect(scoreTrim).connect(forestBed).connect(mix.music);fx.connect(fxTrim).connect(forestRoom).connect(mix.effects);narrator.connect(mix.input)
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
 const load=async(name:string,signal=abort.signal)=>{
  const response=await fetch(base+'crossing/'+name+'.mp3',{signal,priority:name==='hard-core-techno-380591'||name==='garage-redline'?'high':'auto'})
  if(!response.ok)throw Error('Missing audio '+name)
  return ctx.decodeAudioData(await response.arrayBuffer())
 }
 // Retain at most one decoded dialogue bank for quick checkpoint re-entry.
 // Music and other languages never enter this cache.
 let cached:{name:string;buffer:AudioBuffer}|undefined
 async function bank(name:string,k:number,signal=abort.signal){
  if(cached?.name===name)return cached.buffer
  const buffer=await load(name,signal)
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
  if(stopped||holding||!cue)return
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
  if(last==='rave')start=ctx.currentTime
  // Close the 122nd bar after the echo. Use the same boundary as the dance grid.
  const end=last==='rave'?Math.min(cue.duration,8006103/44100):cue.duration
  track={node:source(cue,channel,true,offset,end),channel}
  ramp(channel.gain,last==='rave'?raveGain:1,join?.015:projection?.038:last==='rave'?.17:.28)
 }
 function music(name:string,lead?:string){
  if(last===name)return
  const film=name.startsWith('reel-')
  // Do not let the previous score leak into a slow-loading projection.
  if(projection||film)fade(.035)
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
  async function play(attempt=0){
   if(key!==id||abort.signal.aborted)return
   try{
    const b=await load(name==='rave'?'hard-core-techno-380591':name)
    if(key!==id)return
    if(name==='cinema')corridor=b
    const join=!!intro
    if(join)offset=raveTime()??0
    intro=undefined
    cue=b;begin(join)
   }catch{
    if(key!==id||abort.signal.aborted)return
    if((name==='rave'||name==='garage-redline')&&attempt<3)
     window.setTimeout(()=>void play(attempt+1),1000*2**attempt)
    else if(!cue)fade()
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
 let solo:AudioBuffer|undefined
 let cast:ReturnType<typeof chapterDub>,alien:AudioBuffer|undefined,reference:number|undefined
 function takeLength(key='alone'){
  if(cast&&dialogue&&Object.hasOwn(cast.lines,key)){
   const [start,duration]=cast.lines[key]
   if(start>=0&&duration>0&&start+duration<=dialogue.duration+.025)return duration
  }
  if(key==='alone')return solo?.duration
 }
 let takesGuest:Record<string,AudioBuffer|undefined>={}
 const captionsGuest:Record<string,string>={witness:'Questo è il sapore di un bugiardo.',guest1:'Ehi! Chi ha portato la palude su Marte?',guest2:"What's up, G?!"}
 const jaw=[0.05,0.406,0.904,0.988,0.867,0.427,0.057,0.0,0.0,0.04,0.329,0.713,0.676,0.512,0.292,0.042,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.0,0.116,0.746,0.723,0.411,0.064,0.0,0.181,0.843,0.77,0.127,0.056,0.437,0.919,1.0,1.0,0.962,0.763,0.788,0.65,0.514,0.615,0.74,0.776,0.77,0.839,0.732,0.764,0.883,0.705,0.256,0.262,0.876,0.973,0.974,0.987,0.935,0.859,0.589,0.402,0.403,0.797,0.685,0.56,0.5,0.327,0.049,0.0,0.0,0.0,0.0,0.0]
 function vocalPower(){
  if(stopped||!voice?.buffer||(current&&current!=='alone'&&!takesGuest[current]))return 0
  const at=offsetVoice+ctx.currentTime-saidAt
  if(current==='witness')return jaw[Math.floor(at*25)]??0
  return at<until?intensity(voice.buffer,at):0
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
 let loadingCast:AbortController|undefined,pending:Promise<void>|undefined
 let retryAt=0
 function cancelCast(){
  loadingCast?.abort();loadingCast=undefined;pending=undefined;retryAt=0
 }
 function retryVoice(){
  if(!cast||dialogue||abort.signal.aborted)return
  if(pending)return pending
  const name=cast.bank,k=token
  const controller=loadingCast=new AbortController()
  pending=(async()=>{
   for(let attempt=0;attempt<2;attempt++){
    if(controller.signal.aborted||k!==token)return
    const request=new AbortController(),cancel=()=>request.abort()
    const timer=setTimeout(cancel,attempt?30000:18000)
    controller.signal.addEventListener('abort',cancel,{once:true})
    try{
     const pack=await bank(name,k,request.signal)
     if(controller.signal.aborted||k!==token)return
     dialogue=pack
     if(!stopped&&!voice&&current&&cast&&Object.hasOwn(cast.lines,current)){
      offsetVoice+=Math.max(0,ctx.currentTime-saidAt)
      perform()
     }
     return
    }catch{
     if(controller.signal.aborted||k!==token)return
    }finally{
     clearTimeout(timer);controller.signal.removeEventListener('abort',cancel)
    }
   }
   retryAt=ctx.currentTime+15
  })().finally(()=>{if(loadingCast===controller){pending=undefined;loadingCast=undefined}})
  return pending
 }
 const unavailable=()=>!!cast&&!dialogue&&!pending&&!muted()
 async function narration(chapter:number){
  cancelCast()
  const k=++token
  endUtterance();mix.reset();voice?.stop();voice=undefined
  faces={};current='';italian=false;stage=cast=local=solo=dialogue=duet=alien=reference=undefined
  takesGuest={}
  if(chapter===2||chapter===6){
   const lines=chapter===2?[['witness','crossing/garage/giudizio']]:[['guest1','guest/take1'],['guest2','guest/take2']]
   await Promise.all(lines.map(async ([id,file])=>{
    try{
     const response=await fetch(base+file+'.mp3',{signal:abort.signal})
     if(!response.ok)return
     const clip=await ctx.decodeAudioData(await response.arrayBuffer())
     if(k===token)takesGuest[id]=clip
    }catch{/* Subtitles remain available if a particular clip is missing. */}
   }))
   if(k!==token)return
  }
  cast=chapterDub(chapter,lang)
  if(chapter===9&&!cast){
   // Resolve the cast before the first checkpoint tick. The local language
   // stays in the captions even when no matching offline voice is installed.
   const selected=engine&&typeof SpeechSynthesisUtterance==='function'
    ?await localVoiceFor(engine,lang,720,abort.signal).catch(()=>undefined):undefined
   if(k!==token)return
   if(selected){local=selected;return}
   cast=chapterDub(9,'it');italian=!!cast
  }
  if(!cast&&![0,4,6,7,8].includes(chapter)){
   // Only on-device voices in the selected language. Don't delay the level.
   void localVoiceFor(engine,lang,720,abort.signal).then(selected=>{
    if(k===token)local=selected
   }).catch(()=>{})
   return
  }
  const file=flightTake(chapter,lang)
  if(file){
   const request=new AbortController(),cancel=()=>request.abort()
   const timer=setTimeout(cancel,4200)
   abort.signal.addEventListener('abort',cancel,{once:true})
   try{
    const clip=await load(file,request.signal)
    if(k!==token)return
    if(clip.duration>1&&clip.duration<6){solo=clip;return}
   }catch{
    // A missing file must not strand the chapter or change languages.
   }finally{
    clearTimeout(timer);abort.signal.removeEventListener('abort',cancel)
   }
   if(k!==token||abort.signal.aborted)return
  }
  function facial(sheet:string,omitGreeting=false){
   void fetch(base+'crossing/faces/'+sheet+'.json',{signal:abort.signal})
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
   // Alien greeting is independent of the human-language voice bank.
   const greeting=plan.martian?load(plan.martian).then(clip=>{
    if(k===token)alien=clip
   }).catch(()=>{}):undefined
   let timer:ReturnType<typeof setTimeout>|undefined
   try{
    await Promise.race([Promise.all([pack,greeting]),new Promise<void>(done=>{timer=setTimeout(done,chapter===9?12000:7500)})])
   }finally{clearTimeout(timer)}
   return
  }
  const selected=dubbed||(chapter===0&&plan.bank)?undefined:await localVoiceFor(engine,lang,720,abort.signal)
  if(k!==token)return
  local=selected
  if(!plan.bank)return
  if(plan.duet){
   void load(plan.duet).then(buffer=>{
    if(k!==token)return
    duet=buffer
    if(!stopped&&!voice&&phrases.some(p=>p===current)){
     offsetVoice+=ctx.currentTime-saidAt
     perform()
    }
   }).catch(()=>{})
  }
  try{const buffer=await bank(plan.bank,k);if(k===token)dialogue=buffer}catch{if(k===token)dialogue=undefined}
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
  const single=current==='alone'?solo:takesGuest[current]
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
  if(!key)return ''
  if(Object.hasOwn(captionsGuest,key)){
   const buffer=takesGuest[key]
   if(buffer){
    current=key;origin=0;offsetVoice=Math.max(0,seek);until=buffer.duration
    perform()
   }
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
  if(key==='alone'&&solo){
   origin=offsetVoice=0;until=solo.duration
  }else if(dubbed){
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
  endUtterance();mix.reset()
  if(current){
   // A system utterance has no seek position. Don't replay an old line
   // after a later pause if it was already spoken or only captioned.
   if(!stage&&!takesGuest[current]&&!cast&&!dubbed&&current!=='tongue'&&!(current==='alone'&&solo))current=''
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
 function clear(){cancelCast();pause();takesGuest={};italian=false;stage=cast=alien=reference=local=undefined;faces={};under=0;endUtterance();current='';token++;id++;last='';solo=dialogue=duet=cue=corridor=intro=undefined;offset=head=0;projection=holding=false}
 const sound:World['sound']=(kind,pan=0)=>{
  if(stopped||abort.signal.aborted||vol<=0)return
  const [hz,length,amp,cut]={
   impact:[69,1.3,.36,620],growl:[83,1.85,.18,310],step:[99,.18,.12,750],click:[810,.082,.08,2800],
   chime:[522,1.35,.14,2200],rush:[42,2.7,.26,850],pulse:[59,.45,.32,250]
  }[kind]
  const now=ctx.currentTime,spatial=ctx.createStereoPanner(),a=ctx.createGain()
  spatial.pan.value=Math.min(1,Math.max(-1,pan));a.connect(spatial).connect(fx)
  a.gain.value=0;a.gain.linearRampToValueAtTime(amp,now+(kind==='rush'?.85:.014));a.gain.exponentialRampToValueAtTime(.0001,now+length)
  const o=ctx.createOscillator(),b=ctx.createBiquadFilter()
  o.type=kind==='growl'?'sawtooth':'sine';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*(kind==='chime'?1.004:.45),now+length)
  b.frequency.value=cut;b.frequency.exponentialRampToValueAtTime(cut*.32,now+length)
  o.connect(b);b.connect(a)
  if(kind!=='chime'){
   const n=ctx.createBufferSource()
   n.buffer=noise;n.connect(b)
   n.start(now,Math.random()*.23);n.stop(now+length);watch(n)
  }
  o.start();o.stop(now+length);watch(o)
 }
 function dispose(){clear();cached=undefined;abort.abort();active.forEach(n=>{n.onended=null;n.stop();n.disconnect()});active.clear();output.disconnect();limiter.disconnect();bus.disconnect()}
 levels(0,true)
 return {unavailable,retryVoice,balance,audio:{ctx,fx,narrator,forestMix,musicBus:amb,noise,immersion,stare,raveTime,aperture,face,vocalPower,takeLength,italianCast},music,project,levels,resume,pause,dispose,sound,clear,narration,speak,line,sayLocal,now:()=>ctx.currentTime}
}
