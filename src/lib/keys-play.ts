import {lxPads,lxZones,profiles,type InstrumentId} from './profiles.ts'
import type {keysStage} from './keys-stage'
import {connectKeys,type Notes,type Tone} from './keys-midi.ts'
import {keyPresets,keysSynth} from './keys-synth.ts'

const clamp=(v:number)=>Math.max(0,Math.min(v,1))
export const noteName=(key:number)=>['C','C♯','D','D♯','E','F','F♯','G','G♯','A','A♯','B'][((key%12)+12)%12]+(Math.floor(key/12)-1)
export type Source=()=>{ctx:AudioContext,bus:AudioNode}|undefined
// Keep the attack pitch stable while fingers cross or share a keywave.
type Played=Tone&{contact?:number,travel?:number}
export function keysPlay(id:InstrumentId,source:Source,stage:ReturnType<typeof keysStage>|undefined,
 display:(text:string)=>void,initial:number){
 let offset=0,program=initial,dead=false,synth:ReturnType<typeof keysSynth>|undefined
 let hw:AbortController|undefined,batching=false,dirty=false
 let mapping:readonly number[]=lxPads[0]
 let split=false,layer=false,point:number=lxZones.splitNote,secondary=1
 let localBend=.5
 const doubled=new Set<string>()
 const active=new Map<string,Played>(),pads=new Map<string,number>(),controls=stage?.cc??new Map<number,number>()
 const visible=stage?.active??new Map<number,number>()
 function init(){
  if(dead)return
  const audio=source()
  if(!audio)return
  if(audio.ctx.state==='suspended')void audio.ctx.resume().catch(console.warn)
  if(!synth){synth=keysSynth(audio.ctx,audio.bus,refresh);synth.preset(program)}
 }
 function refresh(){
  if(batching){dirty=true;return}
  const names:string[]=[]
  visible.clear()
  for(const [name,tone] of active){
   // Voice stealing, naturally finished pads and the note watchdog can
   // end a voice before a matching note-off. Either zone may still sound.
   if(synth&&!synth.sounding(name)&&!(doubled.has(name)&&synth.sounding('layer:'+name))){
    active.delete(name);pads.delete(name);doubled.delete(name)
    continue
   }
   // Keep pads outside the piano note range. Both can play the same pitch.
   const key=pads.has(name)?-pads.get(name)!:tone.contact??tone.key-(name.startsWith('m')?0:offset)
   const label=pads.has(name)?'P'+pads.get(name)+' '+noteName(tone.key):noteName(tone.key+Math.round(tone.bend))
   if(!visible.has(key)||!names.includes(label))names.push(label)
   visible.set(key,Math.max(visible.get(key)??0,tone.velocity,tone.pressure))
  }
  stage?.update()
  display(names.slice(-4).join(' · '))
 }
 const notes:Notes={
  cutTails(channelIndex){synth?.stopMidiTails(channelIndex)},
  wheel(channel,bend){
   // The global LX wheel drives the visual model. The decoder already
   // bends its own channel, independently of any virtual notes.
   if(id==='lx'&&channel===lxZones.globalChannel-1){
    controls.set(128,(bend+1)*.5)
    refresh()
   }
  },
  batch(apply){
   // The MPE master wheel can update every voice in a single packet.
   // Apply all audio changes immediately and draw the final chord once.
   batching=true
   try{apply()}finally{
    batching=false
    if(dirty){dirty=false;refresh()}
   }
  },
  on(name,tone,channelIndex){
   const channel=channelIndex===undefined?undefined:channelIndex+1
   // The input emits pitches from its own map. Match only notes belonging
   // to the selected bank on channel 10, never piano notes on other channels.
   const pad=id==='lx'&&channel===10?mapping.indexOf(tone.key)+1||undefined:pads.get(name)
   if(pad)pads.set(name,pad)
   // Impact LX88+ User Guide p. 7. The split key is the first upper key.
   // Incoming hardware channels are already routed. Only virtual keys can
   // expand to two voices, even if the device sends both zone channels.
   const zoned=id==='lx'&&!pad
   const lower=zoned&&channel===undefined&&split&&tone.key-offset<point
   const useB=lower||zoned&&(channel===lxZones.layerChannel||channel===lxZones.splitChannel)
   active.set(name,tone)
   synth?.send({type:'on',id:name,tone,pad,program:useB?secondary:program,channelIndex})
   if(zoned&&channel===undefined&&layer&&!lower){
    doubled.add(name)
    synth?.send({type:'on',id:'layer:'+name,tone,program:secondary})
   }
   refresh()
  },
  change(name,tone){
   if(!active.has(name))return
   active.set(name,tone);synth?.send({type:'change',id:name,tone})
   if(doubled.has(name))synth?.send({type:'change',id:'layer:'+name,tone})
   refresh()
  },
  off(name,lift,panic){
   if(release(name,lift,panic))refresh()
  }
 }
 function release(name:string,lift:number,panic=false){
  if(!active.delete(name))return false
  pads.delete(name);synth?.send({type:'off',id:name,lift,panic})
  if(doubled.delete(name))synth?.send({type:'off',id:'layer:'+name,lift,panic})
  return true
 }
 function zones(divide:boolean,stack:boolean,voice:number,at:number=lxZones.splitNote){
  if(dead||id!=='lx'||!Number.isInteger(voice)||!keyPresets[voice])return
  if(!Number.isInteger(at)||at<profiles.lx.firstNote||at>=profiles.lx.firstNote+profiles.lx.keyCount)return
  if(split===divide&&layer===stack&&secondary===voice&&point===at)return
  for(const name of active.keys())if(!pads.has(name))release(name,0,true)
  split=divide;layer=stack;secondary=voice;point=at
  // Local model lamps, beyond the range of physical MIDI CCs.
  controls.set(129,+layer);controls.set(130,+split)
  refresh()
 }
 function touchBend(travel=0){
  return id==='rise'?travel*(controls.get(107)??1)+((controls.get(113)??.5)-.5)*2:travel
 }
 function control(cc:number,value:number,physical=false){
  controls.set(cc,value);stage?.update()
  // The decoder already applies physical All Notes Off and All Sound Off
  // per channel, so they must not also panic the other zones.
  if(id==='lx'&&cc!==128&&(!physical||![7,11,74,120,123].includes(cc)))synth?.send({type:'cc',cc,value})
  if(cc===128)localBend=value
  if(cc===128||id==='rise'){
   for(const [name,tone] of active)if(!name.startsWith('m')){
    if(cc===128)tone.bend=(value-.5)*4
    if(cc===109||cc===114)tone.slide=value
    if(cc===111)tone.pressure=value
    if(cc===107||cc===113)tone.bend=touchBend(tone.travel)
    notes.change(name,tone)
   }
  }
  display((cc===128?'PB':'CC '+cc)+' / '+Math.round(value*127))
 }
 function silence(){
  synth?.panic();active.clear();pads.clear();doubled.clear();localBend=.5;controls.set(128,.5);refresh()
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
  const tone={key:pad?mapping[pad-1]:key+offset,velocity,pressure,bend:id==='lx'?(localBend-.5)*4:touchBend(),slide,gain:1}
  notes.on(name,tone)
  return tone
 }
 return {virtual,control,init,silence,padMap,zones,off:notes.off,active,controls,visible,
  glide(name:string,travel:number,pressure:number,slide:number,contact?:number){
   const tone=active.get(name)
   if(!tone)return
   const next={...tone,travel,contact,bend:touchBend(travel),pressure:clamp(pressure),slide:clamp(slide)}
   notes.change(name,next)
  },
  transpose(n:number){if(n!==offset)silence();offset=n},
  program(n:number){program=n;silence();init();synth?.preset(n)},
  unplug(){hw?.abort();hw=undefined},
  plug(ports:HTMLSelectElement,status:Parameters<typeof connectKeys>[3],waiting?:string,focusConnect?:()=>void){
   init();hw?.abort();hw=new AbortController()
   return connectKeys(id!=='lx',notes,ports,status,hw.signal,(_,cc,n)=>control(cc,n/127,true),{profile:id,waiting,focusConnect})
  },
  close(){dead=true;hw?.abort();silence();synth?.dispose()}
 }
}
