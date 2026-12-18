import {sceneFetch} from './scene-fetch'
import * as T from 'three'
import {base} from '../base'
import type {World} from './api'

// One reverse angle during the escape. The cable rig writes the normal
// travelling pose anew every frame, so even a skip lands on the original mark.
export function retort(w:World){
 const {camera,audio}=w,abort=new AbortController()
 let buffer:AudioBuffer|undefined,source:AudioBufferSourceNode|undefined
 let requested=false,framing=false,caption=false,played=false,previous=1
 function prime(){
  if(!audio||requested)return
  requested=true
  void sceneFetch(base+'crossing/legion-reply.mp3',{signal:abort.signal}).then(async res=>{
   if(!res.ok)return
   const decoded=await audio.ctx.decodeAudioData(await res.arrayBuffer())
   if(!abort.signal.aborted)buffer=decoded
  }).catch(()=>{}) // A missed sound must never strand a rider.
 }
 function pause(){
  source?.stop();source?.disconnect();source=undefined;played=false
 }
 function show(t:number,face:T.Vector3){
  if(!framing){previous=camera.zoom;framing=true}
  const zoom=w.reduced?1:T.MathUtils.smoothstep(t,.025,.79)
  const narrow=T.MathUtils.clamp(1-camera.aspect,0,.68)
  camera.position.set(-96.8+zoom*2.7-2.9*narrow,29.03+.86*zoom,.84-.18*zoom)
  camera.lookAt(face.x,face.y-.75*(1-zoom)+.02,face.z+.38)
  const angle=60-19*zoom
  camera.zoom=Math.tan(camera.fov*Math.PI/360)/Math.tan(angle*Math.PI/360)
  camera.updateProjectionMatrix()
  const age=t-.84
  if(age<0)return
  if(!caption){caption=true;w.say('VAFFANCULO!',1.53)}
  if(!played&&audio&&buffer&&age<buffer.duration&&audio.ctx.state==='running'){
   const node=audio.ctx.createBufferSource()
   node.buffer=buffer;node.connect(audio.fx)
   node.start(0,age);played=true;source=node
  }
 }
 function end(){
  if(!framing)return false
  framing=false;caption=false
  pause();camera.zoom=previous;camera.updateProjectionMatrix()
  return true
 }
 return {prime,show,pause,end,dispose(){abort.abort();end();buffer=undefined}}
}
