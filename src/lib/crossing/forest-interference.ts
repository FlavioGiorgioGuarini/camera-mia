import {sceneFetch} from './scene-fetch'
import {arrivalMedia} from './forest-arrival'
import {sting} from './forest-sting'
import type {World} from './api'
type Line='whisper'|'visitor'

// Distorted speech uses the game's own narrator volume. Keep the two short
// buffers for this visit only, and resume a suspended line at its playhead.
export function interference(w:World,base:string){
 const signal=new AbortController(),audio=w.audio
 const sample=arrivalMedia(w,base),hit=sting(w)
 let sceneMix:'voice'|'strike'|'reset'='reset'
 function mix(cue:typeof sceneMix){
  sceneMix=cue
  audio?.forestMix?.(cue)
 }
 let paused=false
 const clips=new Map<Line,AudioBuffer>()
 let playing:AudioBufferSourceNode|undefined,at=0,offset=0
 let line:Line|undefined
 if(audio)for(const id of ['whisper','visitor'] as const){
  void sceneFetch(base+id+'.mp3',{signal:signal.signal}).then(response=>{
   if(!response.ok)throw Error(response.statusText)
   return response.arrayBuffer()
  }).then(data=>audio.ctx.decodeAudioData(data)).then(buffer=>{
   if(signal.signal.aborted)return
   clips.set(id,buffer)
   if(!paused&&line===id)resumeVoice()
  }).catch(()=>{}) // A subtitle is always shown, also with voices disabled.
 }
 function stopVoice(){
  if(!playing||!audio)return
  offset+=audio.ctx.currentTime-at
  playing.onended=null;playing.stop();playing.disconnect();playing=undefined
 }
 function resumeVoice(){
  if(!line||!audio||playing)return
  const buffer=clips.get(line)
  if(!buffer||offset>=buffer.duration)return
  const node=audio.ctx.createBufferSource()
  node.buffer=buffer;node.connect(audio.narrator??audio.fx)
  node.onended=()=>{node.disconnect();if(playing===node){playing=undefined;line=undefined}}
  at=audio.ctx.currentTime;playing=node;node.start(at,offset)
 }
 function say(id:Line){
  stopVoice();line=id;offset=0;resumeVoice()
  mix('voice')
  w.say(id==='whisper'?'Para te ad mortem.':'Fuck you!',id==='whisper'?2.17:1.19)
 }
 // One small stationary grain field, displaced strips and a soft vignette.
 // Never flash the whole screen. Leave the captions and pause controls above it.
 let screen:HTMLCanvasElement|undefined,stamp=-1
 function snow(t:number,amount:number){
  if(w.mild||w.reduced||amount<=0||!w.ui){
   if(screen)screen.hidden=true
   return
  }
  if(!screen){
   screen=document.createElement('canvas')
   screen.width=288;screen.height=162
   screen.setAttribute('aria-hidden','true')
   screen.style.cssText='position:absolute;inset:0;width:100%;height:100%;pointer-events:none;image-rendering:pixelated'
   w.ui.prepend(screen)
  }
  screen.hidden=false
  screen.style.opacity=String(Math.min(.64,amount))
  const frame=Math.floor(23*t)
  if(stamp===frame)return
  stamp=frame
  const g=screen.getContext('2d')
  if(!g)return
  g.clearRect(0,0,288,162)
  const glow=g.createRadialGradient(144,81,31,144,81,145)
  glow.addColorStop(0,'rgba(3,10,15,0)');glow.addColorStop(1,'#040a0e')
  g.fillStyle=glow;g.fillRect(0,0,288,162)
  let seed=frame+342
  const rng=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  for(const color of ['#091319a0','#b1e6e867','#d7ffff89']){
   g.fillStyle=color
   for(let i=0;i<410;i++)g.fillRect(rng()*288|0,rng()*162|0,1+Math.floor(rng()**8*21),1)
  }
  g.fillStyle='#06131685'
  for(let y=frame%3;y<162;y+=3)g.fillRect(0,y,288,1)
  g.fillStyle='#cfffff80'
  g.fillRect(0,frame*8%162,288,1)
 }
 function pause(){
  paused=true;stopVoice();sample.pause();hit.silence()
 }
 function resume(){
  paused=false;mix(sceneMix);resumeVoice();sample.resume()
 }
 function arrival(){
  mix('strike')
  if(!sample.play())hit.play('visitor')
 }
 function signalLoss(t:number){
  const ease=(a:number,b:number)=>Math.max(0,Math.min(1,(t-a)/(b-a)))
  // Transition from lens breakup to a short negative of the live skinned mesh.
  const peak=ease(0,1.14)*(1-ease(1.14,1.6))
  const negative=ease(2.07,2.25)*(1-ease(3.55,4.21))
  const amount=peak*.7+negative
  w.interference=w.reduced||w.mild?0:amount
  snow(t,.54*peak+.36*negative)
 }
 function ladder(){
  mix('strike')
  hit.play('ladder')
 }
 function clear(){
  pause();paused=false;line=undefined;w.say('',0)
  mix('reset');w.interference=0
  if(screen)screen.hidden=true
 }
 return {pause,resume,say,snow,clear,arrival,ladder,signal:signalLoss,dispose(){
  pause();audio?.forestMix?.('reset');sample.dispose();signal.abort();screen?.remove();clips.clear()
 }}
}
