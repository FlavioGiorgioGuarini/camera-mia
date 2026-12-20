// J. S. Bach · Air, BWV 1068/II. New orchestral master · Flavio Giorgio Guarini.
// Only the opening sits in Web Audio memory (~9 MiB). Stream the remaining
// three minutes if the visitor stays in the auditorium, or returns on tour.
import {base} from '../base.ts'
import {sceneFetch} from './scene-fetch.ts'

const path=base+'crossing/bach-air'
export function theatreAir(ctx:AudioContext,bus:GainNode){
 let owner:AbortController|undefined,opening:AudioBuffer|undefined
 let cue:AudioBufferSourceNode|undefined,cueGain:GainNode|undefined,origin=0
 let stream:HTMLAudioElement|undefined,input:MediaElementAudioSourceNode|undefined,volume:GainNode|undefined
 let fadeOut:ReturnType<typeof setTimeout>|undefined
 let failed=false,live=false,playing=false,seekAt=0
 const level=.68
 function load(){
  if(owner||typeof ctx.decodeAudioData!=='function')return
  owner=new AbortController()
  const {signal}=owner
  void sceneFetch(path+'-seat.mp3',{signal}).then(async response=>{
   if(!response.ok||signal.aborted)return
   const data=await response.arrayBuffer()
   if(signal.aborted)return
   const buffer=await ctx.decodeAudioData(data)
   if(!signal.aborted)opening=buffer
  }).catch(()=>{}) // The local reduction is already playable without a connection.
 }
 function fade(node:GainNode,target:number,time=.075){
  const gain=node.gain,now=ctx.currentTime
  gain.cancelScheduledValues(now)
  gain.setValueAtTime(gain.value,now)
  gain.linearRampToValueAtTime(target,now+time)
 }
 function release(immediate=false){
  if(!cue||!cueGain)return
  if(immediate){cue.disconnect();cueGain.disconnect()}
  else fade(cueGain,0)
  cue.stop(ctx.currentTime+(immediate?0:.08))
  cue=cueGain=undefined
 }
 function pause(immediate=true){
  release(immediate)
  clearTimeout(fadeOut)
  if(stream){
   if(!immediate&&volume&&live){
    fade(volume,0)
    fadeOut=setTimeout(()=>stream?.pause(),85)
   }else stream.pause()
   live=playing=false
  }
 }
 function close(){
  pause()
  owner?.abort()
  opening=undefined
  input?.disconnect();volume?.disconnect()
  if(stream){stream.removeAttribute('src');stream.load()}
  stream=undefined
 }
 function continueAir(time:number){
  if(failed||typeof Audio==='undefined'||!ctx.createMediaElementSource)return false
  if(!stream){
   try{
    stream=new Audio()
    input=ctx.createMediaElementSource(stream)
    volume=ctx.createGain();volume.gain.value=0
    input.connect(volume).connect(bus)
    stream.src=path+'.mp3'
   }catch{failed=true;return false}
  }
  const player=stream,now=ctx.currentTime
  if(player.error){failed=true;live=false;return false}
  if((playing&&player.ended)||time>=player.duration){live=false;return false}
  if(!playing){
   clearTimeout(fadeOut)
   playing=true
   player.currentTime=time;seekAt=now
   volume!.gain.cancelScheduledValues(now)
   volume!.gain.value=0
   void player.play().catch(error=>{
    if(error.name!=='AbortError'){failed=true;playing=false}
   })
  }
  if(player.readyState<2||player.seeking||player.paused)return false
  const gap=Math.abs(time-player.currentTime)
  if(gap>.18&&now-seekAt>.25){
   player.currentTime=time;seekAt=now
   return false
  }
  if(!live&&gap<.18){
   fade(volume!,level)
   live=true
   release()
  }
  return live
 }
 function play(time:number){
  load()
  if(time>18||!opening&&time>15){
   if(continueAir(time))return true
   if(live)return true
  }
  if(!opening||time>=opening.duration-.1)return false
  if(!cue||Math.abs(ctx.currentTime-origin-time)>.16){
   release()
   const source=ctx.createBufferSource(),gain=ctx.createGain()
   source.buffer=opening
   source.connect(gain).connect(bus)
   source.onended=()=>{source.disconnect();gain.disconnect()}
   gain.gain.value=0;fade(gain,level,.026)
   origin=ctx.currentTime-time
   source.start(ctx.currentTime,time)
   cue=source;cueGain=gain
  }
  return true
 }
 return {load,play,pause,close}
}
