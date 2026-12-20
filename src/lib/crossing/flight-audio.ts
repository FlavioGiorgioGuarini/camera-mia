import type {World} from './api'

type Read=(file:string)=>Promise<ArrayBuffer>

// Both calls are in the supplied, unmodified 24 kHz mono file. Cut in the
// valley between the two roars and retain their original reverb tails.
const split=4.015
export async function flightAudio(w:World,read:Read){
 if(!w.audio)return
 const {ctx,fx,musicBus}=w.audio
 // Avoid upsampling three minutes of stereo into a 96 kHz device context.
 const decoder=typeof OfflineAudioContext==='function'
  ?new OfflineAudioContext(2,1,w.high&&!w.touch?44100:32000):ctx
 const [music,cry]=await Promise.all([
  read('prison-song.mp3').then(bytes=>decoder.decodeAudioData(bytes)),
  read('roar.wav').then(bytes=>ctx.decodeAudioData(bytes))
 ])
 return flightMix(ctx,musicBus,fx,music,cry)
}

export function flightMix(ctx:AudioContext,musicBus:GainNode,fx:GainNode,music:AudioBuffer,cry:AudioBuffer){
 const bed=ctx.createGain(),call=ctx.createGain()
 bed.connect(musicBus);call.connect(fx)
 // Keep the first lead-in once and skip the reference's trailing silence on repeats.
 const loopStart=1.5,loopEnd=Math.min(200.5,music.duration)
 const samples=cry.getChannelData(0),rate=cry.sampleRate
 let score:AudioBufferSourceNode|undefined,voice:AudioBufferSourceNode|undefined
 let offset=0,started=0,from=0,to=0,callTime=0,disposed=false
 let audible=true
 function soundtrack(on:boolean){
  if(disposed||audible===on)return
  audible=on
  const now=ctx.currentTime
  bed.gain.cancelScheduledValues(now)
  bed.gain.setTargetAtTime(on?1:0,now,on?.17:.043)
 }
 function halt(n?:AudioBufferSourceNode){if(n){n.stop();n.disconnect()}}
 function playCall(){
  const span=to-from
  if(span<=.03||!score)return
  const now=ctx.currentTime
  callTime=now
  voice=ctx.createBufferSource()
  voice.buffer=cry;voice.connect(call)
  call.gain.cancelScheduledValues(now)
  call.gain.setValueAtTime(0,now)
  call.gain.linearRampToValueAtTime(1,now+.012)
  call.gain.setTargetAtTime(0,now+span-.03,.006)
  if(audible){
   bed.gain.cancelScheduledValues(now)
   bed.gain.setTargetAtTime(.57,now,.046)
   bed.gain.setTargetAtTime(1,now+Math.max(.03,span-.94),.34)
  }
  voice.start(now,from,span)
 }
 function roar(second:boolean){
  if(disposed)return
  halt(voice);voice=undefined
  from=second?split:0;to=second?cry.duration:split
  playCall()
 }
 function resume(){
  if(disposed||score)return
  started=ctx.currentTime
  score=ctx.createBufferSource()
  score.buffer=music;score.loop=true;score.connect(bed)
  score.loopStart=loopStart;score.loopEnd=loopEnd
  bed.gain.setValueAtTime(0,started)
  bed.gain.setTargetAtTime(audible?1:0,started,.016)
  score.start(started,offset)
  playCall()
 }
 function pause(){
  if(!score)return
  const now=ctx.currentTime
  offset+=now-started
  if(offset>=loopEnd)offset=loopStart+(offset-loopStart)%(loopEnd-loopStart)
  if(voice)from=Math.min(to,from+now-callTime)
  halt(score);halt(voice);score=voice=undefined
  bed.gain.cancelScheduledValues(now);call.gain.cancelScheduledValues(now)
 }
 function power(){
  if(!voice)return 0
  const at=from+ctx.currentTime-callTime
  if(at>=to)return 0
  // Follow the actual playhead, even at a very low frame rate.
  let energy=0,count=0
  const end=Math.min(samples.length,Math.floor(Math.min(to,at+.075)*rate))
  for(let i=Math.max(0,Math.floor((at-.043)*rate));i<end;i+=7){
   energy+=samples[i]*samples[i];count++
  }
  return Math.min(1,Math.sqrt(energy/Math.max(1,count))*5.7)
 }
 function dispose(){pause();disposed=true;bed.disconnect();call.disconnect()}
 return {roar,power,pause,resume,dispose,soundtrack}
}
