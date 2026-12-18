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
export function voicedSpans(samples:Float32Array,rate:number,from:number,duration:number){
 const result:{start:number;end:number}[]=[]
 const first=Math.round(from*rate),end=Math.min(samples.length,first+Math.round(duration*rate))
 const step=Math.round(.04*rate)
 for(let i=first;i<end;i+=step){
  let energy=0
  const stop=Math.min(end,i+step)
  for(let j=i;j<stop;j+=4)energy+=samples[j]*samples[j]
  if(4*energy<(stop-i)*.00014)continue
  const start=Math.max(0,(i-first)/rate-.042),finish=(stop-first)/rate
  const last=result.at(-1)
  if(last&&start-last.end<.31)last.end=finish
  else result.push({start,end:finish})
 }
 return result
}

export function dialogueMix(ctx:AudioContext,output:AudioNode){
 const music=ctx.createGain(),pan=ctx.createStereoPanner()
 const floor=ctx.createBiquadFilter(),presence=ctx.createBiquadFilter()
 floor.type='highpass';floor.frequency.value=68;floor.Q.value=.63
 presence.type='peaking';presence.frequency.value=2450;presence.Q.value=.81;presence.gain.value=1.2
 const control=ctx.createDynamicsCompressor()
 control.threshold.value=-17;control.knee.value=9;control.ratio.value=1.65
 control.attack.value=.015;control.release.value=.13
 music.connect(output)
 floor.connect(presence).connect(control).connect(pan).connect(output)
 const gain=music.gain
 function reset(){
  const at=ctx.currentTime
  gain.cancelScheduledValues(at)
  gain.setTargetAtTime(1,at,.13)
 }
 function speech(){
  const at=ctx.currentTime
  gain.cancelScheduledValues(at)
  gain.setTargetAtTime(.62,at,.032)
 }
 function play(buffer:AudioBuffer,from:number,duration:number,key=''){
  const spans=voicedSpans(buffer.getChannelData(0),buffer.sampleRate,from,duration)
  const at=ctx.currentTime
  reset()
  const bias=key==='home'?.19:key==='save'?-.19:0
  pan.pan.setTargetAtTime(bias,at,.024)
  for(const s of spans){
   gain.setTargetAtTime(.62,at+s.start,.026)
   gain.setTargetAtTime(1,at+s.end,.14)
  }
 }
 return {music,input:floor,reset,speech,play}
}
