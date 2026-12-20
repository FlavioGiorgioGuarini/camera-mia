import {sceneFetch} from './scene-fetch'
import * as T from 'three'
import {base} from '../base'
import type {World} from './api'
import {intensity,lipTimbre} from './performance'
import type {RideTimeline} from './rome-sling'

// One reverse angle during the escape. The cable rig writes the normal
// travelling pose anew every frame, so even a skip lands on the original mark.
export function retort(w:World,words:string){
 const {camera,audio}=w,abort=new AbortController()
 let buffer:AudioBuffer|undefined,source:AudioBufferSourceNode|undefined
 let requested=false,framing=false,caption=false,previous=1
 let onset:number|undefined
 function play(){
  if(onset===undefined||!audio||!buffer||source||audio.ctx.state!=='running')return
  const now=audio.ctx.currentTime,seek=Math.max(0,now-onset)
  if(seek>=buffer.duration)return
  source=audio.ctx.createBufferSource()
  source.buffer=buffer
  source.connect(audio.narrator??audio.fx)
  source.start(Math.max(now,onset),seek)
 }
 function schedule(plan:RideTimeline,offset:number){
  if(!audio||offset>=plan.back)return
  onset=audio.ctx.currentTime+plan.word-offset
  play()
 }
 function prime(){
  if(!audio||requested)return
  requested=true
  void sceneFetch(base+'crossing/legion-reply.mp3',{signal:abort.signal}).then(async res=>{
   if(!res.ok)return
   const decoded=await audio.ctx.decodeAudioData(await res.arrayBuffer())
   if(!abort.signal.aborted){buffer=decoded;play()}
  }).catch(()=>{}) // A missed sound must never strand a rider.
 }
 function pause(){
  onset=undefined
  source?.stop();source?.disconnect();source=undefined
 }
 function voice(age:number){
  if(!buffer||age<0||age>=buffer.duration)return
  return {power:intensity(buffer,age),timbre:lipTimbre(buffer,age,0,buffer.duration)}
 }
 function show(t:number,age:number,face:T.Vector3,still:boolean){
  if(!framing){previous=camera.zoom;framing=true}
  const zoom=still?1:T.MathUtils.smoothstep(t,.025,.79)
  const narrow=T.MathUtils.clamp(1-camera.aspect,0,.68)
  camera.position.set(-96.8+zoom*2.7-2.9*narrow,29.03+.86*zoom,.84-.18*zoom)
  camera.lookAt(face.x,face.y-.75*(1-zoom)+.02,face.z+.38)
  const angle=60-19*zoom
  camera.zoom=Math.tan(camera.fov*Math.PI/360)/Math.tan(angle*Math.PI/360)
  camera.updateProjectionMatrix()
  if(age<0)return
  if(!caption){caption=true;w.say(words,1.53,'legion')}
  play()
 }
 function end(){
  pause()
  if(!framing)return false
  if(caption)w.say('',0)
  framing=false;caption=false
  camera.zoom=previous;camera.updateProjectionMatrix()
  return true
 }
 return {prime,schedule,voice,show,pause,end,dispose(){abort.abort();end();buffer=undefined}}
}
