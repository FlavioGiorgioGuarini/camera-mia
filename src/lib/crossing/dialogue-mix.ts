import {chapterDub} from './dub-cast.ts'
import {seaDubs} from './sea-dubs.ts'
// The flight has one line. Keep the existing plan as a same-language
// recovery path if the individual take is unavailable or cannot decode.
const flightLanguages=['it','en','fr','es','pt-BR','ja','ko','zh-Hans','ar','he','sw','pl','ru']
export function flightTake(chapter:number,lang:string){
 if(chapter===4&&!chapterDub(chapter,lang)&&flightLanguages.includes(lang))return 'plea-'+lang
}

// The Martian greeting is the only clip without a human language.
export function voicePlan(chapter:number,lang:string,recorded:boolean){
 const pack=chapterDub(chapter,lang)
 if(pack)return {bank:pack.bank,martian:chapter===6?'alien-voice':undefined}
 if(chapter===0&&Object.hasOwn(seaDubs,lang))return {bank:seaDubs[lang]}
 if(![0,4,6,7,8].includes(chapter))return {}
 if(!recorded)return chapter===6?{bank:'alien-voice'}:{}
 if(!chapter)return {bank:lang==='en'?'guide':'guide-'+lang}
 return {bank:'voice-'+lang,duet:chapter===6?'duet-'+lang:undefined}
}

// Timecodes in the performance files are local to the original clip,
// whereas the transport seeks to absolute seconds within a chapter bank.
export function faceTime(local:number,duration:number,reference?:number){
 const scale=reference&&reference>0&&duration>0?reference/duration:1
 return 1000*Math.max(0,local)*scale
}

// Group breaths into phrases. Music recovers between lines, including inside
// the long ocean recording. Times refer to the current decoded audio, not RAF.
type Phrase={start:number;end:number;energy:number;count:number;frames:{at:number;power:number}[]}
export function voicedSpans(samples:Float32Array,rate:number,from:number,duration:number){
 const result:Phrase[]=[]
 const first=Math.round(from*rate),end=Math.min(samples.length,first+Math.round(duration*rate))
 const step=Math.round(.04*rate)
 for(let i=first;i<end;i+=step){
  let energy=0
  const stop=Math.min(end,i+step)
  for(let j=i;j<stop;j+=4)energy+=samples[j]*samples[j]
  if(4*energy<(stop-i)*.00014)continue
  const at=(i-first)/rate,start=Math.max(0,at-.09),finish=(stop-first)/rate
  const count=Math.ceil((stop-i)/4),frame={at,power:energy/count}
  const last=result.at(-1)
  if(last&&start-last.end<.43){
   last.end=finish;last.energy+=energy;last.count+=count;last.frames.push(frame)
  }else result.push({start,end:finish,energy,count,frames:[frame]})
 }
 return result
}

// Establish a baseline from speech only, with up to 5 dB of make-up gain.
export function phraseGain(span:{energy:number;count:number}){
 return Math.min(1.77,Math.max(1,.178/Math.sqrt(span.energy/span.count)))
}

// Keep softer words audible within a loud phrase. Anchor 200 ms windows
// at the last voiced frame so trailing silence cannot dilute the ending.
// Ignore isolated breaths and limit the extra lift to 4 dB.
function wordLevels(span:Phrase){
 const base=phraseGain(span),levels:{at:number;gain:number}[]=[]
 const frames=span.frames
 let i=frames.length-1
 while(i>=0){
  const last=frames[i].at
  let power=0,count=0
  while(i>=0&&last-frames[i].at<.19){
   power+=frames[i--].power;count++
  }
  const rms=Math.sqrt(power/count)
  // Hold through a trailing consonant. A short loud attack can still
  // return to baseline before the next sustained vowel.
  if(rms<.02||(count<3&&rms*base<.14))continue
  const gain=Math.min(base*1.58,Math.max(base,.14/rms))
  levels.push({at:Math.max(span.start,frames[i+1].at-.025),gain})
 }
 levels.push({at:span.start,gain:base})
 return levels.reverse().filter((level,i,all)=>!i||level.gain!==all[i-1].gain)
}

export function scoreLevel(cue:string,under:number){
 // The previous loop may still be audible while the storm is decoding.
 // Keep both beds at the same level through the guide's final question.
 if(cue==='sea')return .3
 if(cue==='wave')return .3+.54*Math.min(1,under*3)-.62*under
 return .84
}

// A DynamicsCompressor can overshoot on short consonants. Keep 6 dB of
// input headroom for the curve and leave every sample below 0.75 unchanged.
export function peakGuard(ctx:AudioContext,limiter:AudioNode){
 const trim=ctx.createGain(),guard=ctx.createWaveShaper()
 trim.gain.value=.5
 guard.curve=Float32Array.from({length:4097},(_,i)=>{
  const x=i/1024-2,a=Math.abs(x)
  return a<=.75?x:Math.sign(x)*(.75+.19*Math.tanh((a-.75)/.19))
 })
 limiter.connect(trim).connect(guard)
 return guard
}

export function dialogueMix(ctx:AudioContext,output:AudioNode){
 const music=ctx.createGain(),effects=ctx.createGain(),voice=ctx.createGain(),pan=ctx.createStereoPanner()
 const floor=ctx.createBiquadFilter(),presence=ctx.createBiquadFilter()
 floor.type='highpass';floor.frequency.value=68;floor.Q.value=.63
 presence.type='peaking';presence.frequency.value=2450;presence.Q.value=.81;presence.gain.value=1.2
 const control=ctx.createDynamicsCompressor()
 control.threshold.value=-17;control.knee.value=9;control.ratio.value=1.65
 control.attack.value=.015;control.release.value=.13
 music.connect(output);effects.connect(output);voice.connect(floor)
 floor.connect(presence).connect(control).connect(pan).connect(output)
 // Separate automation from the user's volume, mute and pause controls.
 // Give dialogue priority over the score and transients such as the wave.
 function duck(at:number,level:number){
  music.gain.setTargetAtTime(.21,at,.019)
  effects.gain.setTargetAtTime(.38,at,.019)
  voice.gain.setTargetAtTime(level,at,.018)
 }
 function release(at:number){
  music.gain.setTargetAtTime(1,at,.38)
  effects.gain.setTargetAtTime(1,at,.24)
  voice.gain.setTargetAtTime(1,at,.09)
 }
 function reset(){
  const at=ctx.currentTime
  for(const node of [music,effects,voice])node.gain.cancelScheduledValues(at)
  release(at)
 }
 function speech(){
  reset()
  duck(ctx.currentTime,1)
 }
 function play(buffer:AudioBuffer,from:number,duration:number,key='',origin=from){
  // Reuse the same analysis boundaries on seek, unmute and resume.
  const skip=from-origin
  const spans=voicedSpans(buffer.getChannelData(0),buffer.sampleRate,origin,duration+skip)
  const at=ctx.currentTime
  reset()
  const bias=key==='home'?.19:key==='save'?-.19:0
  pan.pan.setTargetAtTime(bias,at,.024)
  for(const s of spans){
   // Keep the beds down through quiet consonants below the detector.
   const end=s.end+.22
   if(end<=skip)continue
   const levels=wordLevels(s)
   let start=0
   while(start+1<levels.length&&levels[start+1].at<=skip)start++
   duck(at+Math.max(0,s.start-skip),levels[start].gain)
   for(const level of levels.slice(start+1))voice.gain.setTargetAtTime(level.gain,at+level.at-skip,.035)
   release(at+end-skip)
  }
 }
 return {music,effects,input:voice,reset,speech,play}
}
