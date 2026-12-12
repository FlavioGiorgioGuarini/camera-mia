import {movement} from './tactile'
import {base} from './catalog'
type Cue='home'|'mirror'|'threat'
let ctx:AudioContext,main:GainNode,fxBus:GainNode,music:GainNode,filter:BiquadFilterNode,level:GainNode
let cue:Cue='home',start=0,revision=0,active=false
let source:AudioBufferSourceNode|undefined,gain:GainNode|undefined
const buffers=new Map<Cue,Promise<AudioBuffer>>()
export const controls={music:.48,fx:.32,gain:.62,cutoff:16500,mono:false}
function init(){
 if(!ctx){
 ctx=new AudioContext()
 main=ctx.createGain();main.gain.value=.82;main.connect(ctx.destination)
 fxBus=ctx.createGain();fxBus.connect(main);music=ctx.createGain();filter=ctx.createBiquadFilter()
 level=ctx.createGain();music.connect(filter).connect(level).connect(main);update()
 }
 if(ctx.state==='suspended')void ctx.resume()
}
export function update(){if(!ctx)return
 const ramp=(p:AudioParam,v:number)=>p.setTargetAtTime(v,ctx.currentTime,.032)
 ramp(music.gain,controls.music);ramp(fxBus.gain,controls.fx);ramp(level.gain,controls.gain*1.35);ramp(filter.frequency,controls.cutoff)
 level.channelCountMode='explicit';level.channelCount=controls.mono?1:2
}
export function fx(hz:number,pan=0,duration=.19){
 if(!controls.fx||document.hidden)return
 init()
 const osc=ctx.createOscillator(),amp=ctx.createGain(),stereo=ctx.createStereoPanner(),time=ctx.currentTime
 stereo.pan.value=Math.max(-1,Math.min(1,pan))
 osc.frequency.setValueAtTime(hz,time);osc.type=hz<110?'sine':'triangle'
 if(hz<110)osc.frequency.exponentialRampToValueAtTime(hz*.52,time+duration*.75)
 amp.gain.setValueAtTime(0,time);amp.gain.linearRampToValueAtTime(.21,time+.009);amp.gain.exponentialRampToValueAtTime(.0001,time+duration+.01)
 osc.connect(amp).connect(stereo).connect(fxBus);osc.start();osc.stop(time+duration+.05)
}
let mechanical:AudioBufferSourceNode|undefined
export function touchSound(id:string,opening:boolean,hz:number){
 if(id!=='mic'&&id!=='buds'&&id!=='ath'&&id!=='aiaiai'&&id!=='desk'){fx(hz);return}
 if(!controls.fx||document.hidden)return
 init()
 const samples=movement(id,opening,ctx.sampleRate)
 const sound=ctx.createBuffer(1,samples.length,ctx.sampleRate)
 sound.copyToChannel(samples,0)
 const source=ctx.createBufferSource(),stereo=ctx.createStereoPanner()
 source.buffer=sound;stereo.pan.value=id==='mic'?.14:id==='ath'?-.16:id==='aiaiai'?-.28:0
 source.connect(stereo).connect(fxBus)
 if(mechanical)mechanical.stop()
 mechanical=source
 source.onended=()=>{source.disconnect();stereo.disconnect();if(mechanical===source)mechanical=undefined}
 source.start()
}
const scale=[0,2,3,5,7,8,10,12]
export function keyboardNote(index:number){
 if(!Number.isInteger(index)||index<0||index>=scale.length)return
 // The labelled notes form D natural minor, independently of the Push row transposition.
 fx(440*2**((50+scale[index]-69)/12),(index-3.5)/9,.88)
}
export function pad(n:number,tone=0){
 const pitch=146.83*2**((scale[(n-1)%8]+(7-Math.floor((n-1)/8))*3-10)/12)
 fx(pitch,((n-1)%8-3.5)/6,.55);if(tone>.1)fx(pitch*2,.23,.14+tone*.45)
}
function fade(seconds:number){
 if(!gain||!source)return
 const now=ctx.currentTime
 gain.gain.cancelScheduledValues(now);gain.gain.setValueAtTime(gain.gain.value,now);gain.gain.linearRampToValueAtTime(0,now+seconds);source.stop(now+seconds+.01);source=undefined;gain=undefined
}
export function playing(){return active}
export function transport(){
 if(!active||!source?.buffer)return
 return {time:(ctx.currentTime-start)%source.loopEnd,duration:source.loopEnd,buffer:source.buffer}
}
export async function play(next:Cue=cue,on=true){
 cue=next;active=on;const token=++revision
 document.dispatchEvent(new Event('cm:music'))
 if(!on){fade(.22);return}
 init()
 if(!buffers.has(next))buffers.set(next,fetch(base+'audio/'+next+'.mp3').then(r=>{if(!r.ok)throw Error('audio');return r.arrayBuffer()}).then(b=>ctx.decodeAudioData(b)))
 try{
 const b=await buffers.get(next)!
 if(token!==revision)return
 const now=ctx.currentTime,delay=source?1.5:.25
 fade(delay);if(!start)start=now
 source=ctx.createBufferSource();gain=ctx.createGain();source.buffer=b;source.loop=true;source.loopEnd=Math.min(48,b.duration)
 gain.gain.setValueAtTime(0,now);gain.gain.linearRampToValueAtTime(1,now+delay)
 source.connect(gain).connect(music);source.start(now,(now-start)%source.loopEnd)
 }catch{buffers.delete(next);if(token===revision){active=false;document.dispatchEvent(new Event('cm:music'))}}
}
export function mix(next:Cue){if(next!==cue){cue=next;if(active)void play(next)}}
export function toggle(){void play(cue,!active)}
document.addEventListener('visibilitychange',()=>{if(ctx)void (document.hidden?ctx.suspend():ctx.resume())})

// Reuse the context unlocked by the visitor's gesture, also on iOS.
export function gameContext(){init();return ctx}
