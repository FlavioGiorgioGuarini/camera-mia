import {lxPads,type InstrumentId} from './profiles.ts'
import type {keysStage} from './keys-stage'
import {connectKeys,type Notes,type Tone} from './keys-midi.ts'
import {keysSynth} from './keys-synth.ts'

const clamp=(v:number)=>Math.max(0,Math.min(v,1))
export const noteName=(key:number)=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][((key%12)+12)%12]+(Math.floor(key/12)-1)
export type Source=()=>{ctx:AudioContext,bus:AudioNode}|undefined
export function keysPlay(id:InstrumentId,source:Source,stage:ReturnType<typeof keysStage>|undefined,
 display:(text:string)=>void,initial:number){
 let offset=0,program=initial,dead=false,synth:ReturnType<typeof keysSynth>|undefined
 let hw:AbortController|undefined
 let mapping:readonly number[]=lxPads[0]
 const active=new Map<string,Tone>(),pads=new Map<string,number>(),controls=stage?.cc??new Map<number,number>()
 const visible=stage?.active??new Map<number,number>()
 function init(){
  if(dead)return
  const audio=source()
  if(!audio)return
  if(audio.ctx.state==='suspended')void audio.ctx.resume().catch(console.warn)
  if(!synth){synth=keysSynth(audio.ctx,audio.bus);synth.preset(program)}
 }
 function refresh(){
  const names:string[]=[]
  visible.clear()
  for(const [name,tone] of active){
   // Keep pads outside the piano note range. Both can play the same pitch.
   const key=pads.has(name)?-pads.get(name)!:tone.key-(name.startsWith('m')?0:offset)
   visible.set(key,Math.max(tone.velocity,tone.pressure))
   names.push(pads.has(name)?'P'+pads.get(name)+' '+noteName(tone.key):noteName(tone.key+Math.round(tone.bend)))
  }
  stage?.update()
  display(names.slice(-4).join(' · '))
 }
 const notes:Notes={
  on(name,tone){
   // The input emits pitches from its own map. Match only notes belonging
   // to the selected bank on channel 10, never piano notes on other channels.
   const pad=id==='lx'&&name.startsWith('m9.')?mapping.indexOf(tone.key)+1||undefined:pads.get(name)
   if(pad)pads.set(name,pad)
   active.set(name,tone);synth?.send({type:'on',id:name,tone,pad});refresh()
  },
  change(name,tone){
   if(!active.has(name))return
   active.set(name,tone);synth?.send({type:'change',id:name,tone});refresh()
  },
  off(name,lift,panic){
   if(!active.delete(name))return
   pads.delete(name);synth?.send({type:'off',id:name,lift,panic});refresh()
  }
 }
 function control(cc:number,value:number,physical=false){
  controls.set(cc,value);stage?.update()
  if(id==='lx'&&cc!==128&&(!physical||![7,11,74].includes(cc)))synth?.send({type:'cc',cc,value})
  if(cc===128||id==='rise'){
   for(const [name,tone] of active)if(!name.startsWith('m')){
    if(cc===128)tone.bend=(value-.5)*4
    if(cc===109||cc===114)tone.slide=value
    if(cc===111)tone.pressure=value
    if(cc===113)tone.bend=(value-.5)*2
    notes.change(name,tone)
   }
  }
  display((cc===128?'PB':'CC '+cc)+' / '+Math.round(value*127))
 }
 function silence(){
  synth?.panic();active.clear();pads.clear();controls.set(128,.5);refresh()
 }
 function padMap(index:number){
  if(dead||id!=='lx'||!Number.isInteger(index)||!lxPads[index]||mapping===lxPads[index])return
  // Cut released one-shot tails too. Keep keys, pedal state, CCs and pitch bend
  // intact. Late MIDI changes for the old pads are ignored by notes.change.
  synth?.stopPads()
  for(const name of pads.keys())active.delete(name)
  pads.clear()
  mapping=lxPads[index]
  stage?.padMap(index)
  refresh()
 }
 function virtual(name:string,key:number,velocity=.79,pressure=.32,slide=.5,pad?:number){
  init()
  if(active.has(name))notes.off(name,.5)
  if(pad)pads.set(name,pad)
  if(id==='rise'){
   slide=controls.get(114)??controls.get(109)??slide
   pressure=controls.get(111)??pressure
  }
  const tone={key:pad?mapping[pad-1]:key+offset,velocity,pressure,bend:id==='lx'?((controls.get(128)??.5)-.5)*4:((controls.get(113)??.5)-.5)*2,slide,gain:1}
  notes.on(name,tone)
  return tone
 }
 return {virtual,control,init,silence,padMap,off:notes.off,active,controls,visible,
  glide(name:string,bend:number,pressure:number,slide:number){
   const tone=active.get(name)
   if(tone)notes.change(name,{...tone,bend:bend*(id==='rise'?(controls.get(107)??1):1),pressure:clamp(pressure),slide:clamp(slide)})
  },
  transpose(n:number){if(n!==offset)silence();offset=n},
  program(n:number){program=n;silence();init();synth?.preset(n)},
  unplug(){hw?.abort();hw=undefined},
  plug(ports:HTMLSelectElement,status:Parameters<typeof connectKeys>[3]){
   init();hw?.abort();hw=new AbortController()
   return connectKeys(id!=='lx',notes,ports,status,hw.signal,(_,cc,n)=>control(cc,n/127,true))
  },
  close(){dead=true;hw?.abort();silence();synth?.dispose()}
 }
}
