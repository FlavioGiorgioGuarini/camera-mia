import {gameContext} from '../audio'
import {base} from '../catalog'
import type {World} from './api'
export function orchestra(){
 const ctx=gameContext(),bus=ctx.createGain(),amb=ctx.createGain(),fx=ctx.createGain(),narrator=ctx.createGain()
 const limiter=ctx.createDynamicsCompressor()
 limiter.threshold.value=-10;limiter.ratio.value=8;limiter.attack.value=.003
 bus.connect(limiter).connect(ctx.destination);amb.connect(bus);fx.connect(bus);narrator.connect(bus)
 const noise=ctx.createBuffer(1,ctx.sampleRate*3,ctx.sampleRate),samples=noise.getChannelData(0)
 for(let i=0;i<samples.length;i++)samples[i]=Math.random()*2-1
 const abort=new AbortController(),active=new Set<AudioBufferSourceNode>()
 let last='',id=0,stopped=true,silent=false,enabled=true,offset=0,start=0,vol=0
 let dialogue:AudioBuffer|undefined,voice:AudioBufferSourceNode|undefined,cue:AudioBuffer|undefined
 let track:{node:AudioBufferSourceNode,channel:GainNode}|undefined
 const ramp=(param:AudioParam,target:number,s=.045)=>param.setTargetAtTime(target,ctx.currentTime,s)
 function levels(v:number,on:boolean,mute=false){
  vol=v;enabled=on;silent=mute
  ramp(bus.gain,stopped?0:v);ramp(amb.gain,on?(last==='sea'?.34:.84):0)
  ramp(fx.gain,.7);ramp(narrator.gain,mute?0:1)
 }
 levels(0,true)
 const load=async(name:string)=>{
  const response=await fetch(base+'crossing/'+name+'.mp3',{signal:abort.signal})
  if(!response.ok)throw Error('Missing audio '+name)
  return ctx.decodeAudioData(await response.arrayBuffer())
 }
 function source(buffer:AudioBuffer,dest:GainNode,loop:boolean,at:number){
  const n=ctx.createBufferSource();n.buffer=buffer;n.loop=loop;n.connect(dest)
  n.start(0,at%buffer.duration);active.add(n);n.onended=()=>{n.disconnect();active.delete(n)}
  return n
 }
 function fade(){
  if(!track)return
  const {channel,node}=track;ramp(channel.gain,0,.2);node.stop(ctx.currentTime+1.1);track=undefined
 }
 function begin(){
  if(stopped||!cue)return
  fade()
  const channel=ctx.createGain();channel.gain.value=0;channel.connect(amb)
  track={node:source(cue,channel,true,offset),channel}
  ramp(channel.gain,1,.28)
 }
 function music(name:string){
  if(last===name)return
  last=name;cue=undefined;offset=0;start=ctx.currentTime
  const key=++id
  levels(vol,enabled,silent)
  void load(name).then(b=>{if(key===id){cue=b;begin()}}).catch(()=>{if(key===id)fade()})
 }
 async function narration(){try{dialogue=await load('guide')}catch{dialogue=undefined}}
 function speak(secs:number){
  voice?.stop();voice=undefined
  if(!stopped&&dialogue&&secs<dialogue.duration)voice=source(dialogue,narrator,false,secs)
 }
 function pause(){
  if(stopped)return
  offset+=ctx.currentTime-start;stopped=true;levels(vol,enabled,silent);fade()
  voice?.stop();voice=undefined
 }
 function resume(){
  if(!stopped)return
  stopped=false;start=ctx.currentTime;levels(vol,enabled,silent);begin()
 }
 function clear(){pause();id++;last='';dialogue=cue=undefined;offset=0}
 const sound:World['sound']=(kind,pan=0)=>{
  if(stopped||vol<=0)return
  const [hz,length,amp,cut]={
   impact:[69,1.3,.36,620],growl:[83,1.85,.18,310],step:[99,.18,.12,750],click:[810,.082,.08,2800],
   chime:[522,1.35,.14,2200],rush:[42,2.7,.26,850],pulse:[59,.45,.32,250]
  }[kind]
  const now=ctx.currentTime,spatial=ctx.createStereoPanner(),a=ctx.createGain()
  spatial.pan.value=Math.min(1,Math.max(-1,pan));a.connect(spatial).connect(fx)
  a.gain.value=0;a.gain.linearRampToValueAtTime(amp,now+(kind==='rush'?.85:.014));a.gain.exponentialRampToValueAtTime(.0001,now+length)
  const o=ctx.createOscillator(),b=ctx.createBiquadFilter(),n=ctx.createBufferSource()
  o.type=kind==='growl'?'sawtooth':'sine';o.frequency.value=hz;o.frequency.exponentialRampToValueAtTime(hz*(kind==='chime'?1.004:.45),now+length)
  b.frequency.value=cut;b.frequency.exponentialRampToValueAtTime(cut*.32,now+length)
  n.buffer=noise;n.connect(b);o.connect(b);b.connect(a)
  if(kind!=='chime'){n.start(now,Math.random()*.23);n.stop(now+length)}
  o.start();o.stop(now+length)
 }
 function dispose(){clear();abort.abort();active.forEach(n=>n.stop());limiter.disconnect();bus.disconnect()}
 return {audio:{ctx,fx,noise},music,levels,resume,pause,dispose,sound,clear,narration,speak,now:()=>ctx.currentTime}
}
