import {sceneFetch} from './scene-fetch'
import type {World} from './api'

// Only the mastered audio excerpt is used. All visuals are rendered by the game.
export function arrivalMedia(w:World,base:string){
 const signal=new AbortController(),bus=w.audio
 let clip:AudioBuffer|undefined,playing:AudioBufferSourceNode|undefined,gain:GainNode|undefined
 let at=0,offset=0
 if(bus){
  void sceneFetch(base+'arrival.mp3',{signal:signal.signal}).then(response=>{
   if(!response.ok)throw Error(response.statusText)
   return response.arrayBuffer()
  }).then(data=>bus.ctx.decodeAudioData(data)).then(buffer=>{
   if(!signal.signal.aborted)clip=buffer
  }).catch(()=>{})
 }
 function resume(){
  if(!bus||!gain||!clip||playing||offset>=clip.duration)return
  const src=bus.ctx.createBufferSource()
  src.buffer=clip;src.connect(gain);playing=src
  src.onended=()=>{src.disconnect();if(playing===src){playing=undefined;offset=Infinity}}
  at=bus.ctx.currentTime;src.start(at,offset)
 }
 function play(){
  if(!clip||!bus)return false
  gain=bus.ctx.createGain()
  gain.gain.value=w.mild?.23:w.reduced?.45:1
  gain.connect(bus.fx);resume()
  return true
 }
 function pause(){
  if(!playing||!bus)return
  offset+=bus.ctx.currentTime-at
  playing.onended=null;playing.stop();playing.disconnect();playing=undefined
 }
 function dispose(){
  pause();signal.abort();gain?.disconnect();gain=undefined;clip=undefined
 }
 return {play,pause,resume,dispose}
}
