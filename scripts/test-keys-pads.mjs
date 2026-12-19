import assert from 'node:assert/strict'
import { keysPlay, noteName } from '../src/lib/keys-play.ts'
import { buildLX } from '../src/lib/keys-lx.ts'
import { lxPads, lxZones } from '../src/lib/profiles.ts'
import { keysCopy } from '../src/lib/keys-copy.ts'

for (const lang of ['it','en','fr','pt-BR','es','ja','zh-Hans','ar','he','ko','sw','pl','ru','uk']) {
  assert(keysCopy(lang).padMap.trim(),lang)
  assert.equal(keysCopy(lang).zones.filter(label=>label.trim()).length,4,lang)
}

// Exercise real sample generation and voice lifetimes. No audio device,
// browser, MIDI permissions, outputs, network requests or timers.
const rate=44100,hits=[],osc=[],waves=[]
const param=()=>({setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){},cancelScheduledValues(){}})
function node(){
  const n={connect(to){return to},disconnect(){},setPeriodicWave(w){this.wave=w},start(){},stop(at=0){this.cut=at}}
  for(const name of ['gain','frequency','detune','Q','pan','delayTime','threshold','knee','ratio','attack','release'])n[name]=param()
  return n
}
const ctx={
  sampleRate:rate,currentTime:1,
  createPeriodicWave(){const w=node();waves.push(w);return w},
  createOscillator(){const o=node();osc.push(o);return o},
  createGain:node,createBiquadFilter:node,
  createStereoPanner:node,createConvolver:node,createDelay:node,createDynamicsCompressor:node,createWaveShaper:node,
  createBufferSource(){const source=node();hits.push(source);return source},
  createBuffer(channels,length){
    const data=Array.from({length:channels},()=>new Float32Array(length))
    return {getChannelData:i=>data[i]}
  }
}
const unit=buildLX(),pads=unit.root.getObjectByName('pads').children
const stage={active:new Map(),cc:new Map(),update(){},padMap:unit.padMap}
let text=''
const play=keysPlay('lx',()=>({ctx,bus:node()}),stage,t=>text=t,0)
const port=Object.assign(new EventTarget(),{name:'LX',state:'connected',id:'local'})
const midi=Object.assign(new EventTarget(),{inputs:new Map([[port.id,port]])})
const options=Object.assign(new EventTarget(),{replaceChildren(selected){this.value=selected?.value}})
globalThis.window=Object.assign(new EventTarget(),{isSecureContext:true})
globalThis.document=new EventTarget()
globalThis.Option=class {constructor(name,value){this.value=value}}
Object.defineProperty(navigator,'requestMIDIAccess',{value:async config=>{
  assert.deepEqual(config,{sysex:false})
  return midi
}})
const send=(...data)=>port.dispatchEvent(Object.assign(new Event('midimessage'),{data}))
await play.plug(options,x=>assert.equal(x,'connected'))
send(0xe0,127,127)
assert.equal(stage.cc.get(128),1)
const local=play.virtual('local',61)
assert.equal(local.bend,0,'hardware wheel must not bend a new virtual note')
send(0x90,60,101);send(0xe0,0,0)
assert.equal(stage.cc.get(128),0)
assert.equal(play.active.get('m0.60').bend,-2)
assert.equal(local.bend,0)
send(0xe0,0,64);send(0x80,60,0)
play.off('local',.5)
const buffers=new Map(),sampleShapes=new Set()
for(const [map,notes] of lxPads.entries()){
  play.padMap(map)
  for(const part of pads)assert.equal(part.userData.midi,notes[part.userData.pad-1])
  for(const [i,n] of notes.entries()){
    const pad=i+1
    const tone=play.virtual('screen',36+i,.82,.32,.5,pad)
    assert.equal(tone.key,n)
    assert.deepEqual([...play.visible.keys()],[-pad])
    assert.equal(text,'P'+pad+' '+noteName(n))
    const sample=hits.at(-1).buffer
    const data=sample.getChannelData(0)
    assert(data.every(Number.isFinite)&&data.some(x=>Math.abs(x)>.1))
    if(buffers.has(n))assert.equal(sample,buffers.get(n),'same note should reuse the same buffer')
    buffers.set(n,sample)
    sampleShapes.add(data.slice(97,129).join(','))
    play.off('screen',.5)
    send(0x99,n,97)
    assert.equal(hits.at(-1).buffer,sample)
    assert.deepEqual([...play.visible.keys()],[-pad])
    send(0x90,n,89)
    assert.deepEqual([...play.visible.keys()],[-pad,n])
    send(0x99,n,0)
    assert.deepEqual([...play.visible.keys()],[n])
    send(0x80,n,0)
    assert(!play.visible.size)
  }
}
assert.equal(buffers.size,24)
assert.equal(sampleShapes.size,24)
for(const n of lxPads[2]){
  const data=buffers.get(n).getChannelData(0)
  const crossings=[]
  for(let i=rate*.2;i<rate*.6;i++)if(data[i-1]<0&&data[i]>=0)crossings.push(i)
  const measured=rate*(crossings.length-1)/(crossings.at(-1)-crossings[0])
  assert(Math.abs(measured-440*2**((n-69)/12))<.2,'mallet pitch '+n)
}
// Sustain, cancelled contacts and stale releases must not relight old pads.
play.transpose(12)
play.virtual('key',24)
play.virtual('screen',36,.8,.32,.5,1)
send(0xb9,64,127);send(0x99,38,89);send(0x89,38,20)
send(0x90,36,89)
assert.deepEqual([...play.visible.keys()],[24,-1,-2,36])
play.padMap(3)
assert.equal(play.visible.size,4)
play.padMap(1)
assert(hits.slice(-2).every(s=>s.cut===1.017))
send(0xd9,94);send(0xb9,64,0);send(0x89,38,0)
assert.deepEqual([...play.visible.keys()],[24,36])
assert.equal(play.active.get('key').key,36)
play.virtual('screen',36,.8,.32,.5,1)
assert.equal(play.active.get('screen').key,44)
play.off('screen',0)
const tail=hits.at(-1)
play.padMap(2)
assert.equal(tail.cut,1.017)
send(0x99,61,97)
assert(play.visible.has(61),'unmapped channel-10 note')
send(0x89,61,0);send(0x80,36,0);play.transpose(0)
// Every sounding timbre has two oscillators with its own spectra. Exclude
// LFOs and oscillators already scheduled for a short note-off or panic.
const live=()=>osc.filter(o=>o.wave&&o.cut>10).map(o=>waves.indexOf(o.wave))
const A=[0,1],B=[2,3],glass=[4,5]
assert.equal(lxZones.splitNote,54)
const controls=unit.root.getObjectByName('controls').children
function lamps(stack,divide){
  unit.tick(.05,stage.active,0,0,stage.cc)
  for(const [kind,on] of [['layer',stack],['split',divide]]){
    const button=controls.find(o=>o.userData.kind===kind)
    assert.equal(button.material.emissive.getHex()!==0,on)
    assert.equal(button.position.y<67,on)
  }
}
play.virtual('key',53)
assert.deepEqual(live(),A)
lamps(false,false)
play.zones(true,false,1)
assert.deepEqual(live(),[])
lamps(false,true)
play.virtual('key',53)
assert.deepEqual(live(),B)
play.virtual('key',54)
assert.deepEqual(live(),A)
play.zones(true,true,1)
lamps(true,true)
play.transpose(12)
play.virtual('key',53)
assert.deepEqual(live(),B,'split follows the physical key independent of octave')
play.virtual('key',54)
assert.deepEqual(live(),[...A,...B])
assert.deepEqual([...play.visible.keys()],[54])
play.glide('key',.5,.9,.42)
play.off('key',.5)
assert.deepEqual(live(),[])
play.transpose(0)
// Real LX events are already split or layered by the keyboard. The same
// pitch on two channels lights one key and sounds exactly two timbres.
send(0x90,50,112);send(0x91,50,76)
assert.deepEqual(live(),[...A,...B])
assert.equal(text,noteName(50))
assert.equal(play.visible.get(50),112/127)
send(0xb1,64,127);send(0x81,50,10);send(0xb0,120,0)
assert.deepEqual(live(),B)
send(0xb1,64,0)
assert.deepEqual(live(),[])
send(0x92,80,74)
assert.deepEqual(live(),B)
send(0x90,80,88);send(0xb2,123,0)
assert.deepEqual(live(),A)
send(0x99,60,99)
const held=hits.at(-1)
assert.equal(held.buffer,buffers.get(60))
play.zones(false,true,2)
lamps(true,false)
assert.equal(held.cut,undefined)
assert.deepEqual([...play.visible.keys()],[-1])
assert.deepEqual(live(),[])
send(0x80,80,0);send(0x89,60,0)
play.virtual('key',22)
assert.deepEqual(live(),[...A,...glass])
play.zones(true,true,2,70)
play.virtual('key',69)
assert.deepEqual(live(),glass)
play.virtual('key',70)
assert.deepEqual(live(),[...A,...glass])
play.silence()
assert(!play.visible.size&&!live().length)
play.zones(false,true,2)
for(let i=0;i<30;i++)play.virtual('stack'+i,21+i)
const limit=navigator.hardwareConcurrency<=4?12:20
assert.equal(live().length,2*limit)
assert.equal(play.active.size,limit/2)
assert.equal(play.visible.size,limit/2)
const oldest=30-limit/2
assert.deepEqual([...play.visible.keys()],Array.from({length:limit/2},(_,i)=>21+oldest+i))
// A hardware strike can steal A while layer B is still sounding.
send(0x90,89,101)
assert(play.active.has('stack'+oldest))
send(0x90,90,101)
assert(!play.active.has('stack'+oldest))
send(0x80,89,17);send(0x80,90,12)
for(let i=0;i<30;i++)play.off('stack'+i,0)
assert(!play.visible.size&&!live().length)
send(0x99,60,101)
assert(play.visible.has(-1))
hits.at(-1).onended()
assert(!play.visible.size&&!play.active.size,'completed one-shot must not leave the pad lit')
send(0x89,60,10)
play.close()
assert(!play.active.size&&!play.visible.size)
// Fill the tail pool while an earlier pad is still sounding. Cleaning up
// the pad must not erase the attack that made room for itself.
const fast=keysPlay('lx',()=>({ctx,bus:node()}),stage,()=>{},0)
fast.virtual('hit',36,.8,.2,.4,1)
for(let i=0;i<limit+3;i++){
  fast.virtual('strike',48)
  fast.off('strike',.5)
}
fast.virtual('final',50)
assert.deepEqual([...fast.visible.keys()],[50])
fast.off('final',.45)
assert(!fast.visible.size)
fast.close()
// Exercise the hardware decoder, visible key state and synth together.
// A mode switch ends the old chord without individual Note Off messages.
for(const id of ['m','rise','lx']){
  const player=keysPlay(id,()=>({ctx,bus:node()}),stage,()=>{},1)
  await player.plug(options,x=>assert.equal(x,'connected'))
  for(const mode of [124,125,126,127]){
    const start=osc.length
    for(const key of [60,64,67])send(0x91,key,100)
    const voices=osc.slice(start)
    assert.equal(voices.length,6)
    send(0xb1,mode,mode===126?1:0)
    send(0x92,62,90);send(0x82,62,60)
    assert.equal(player.active.size,0)
    assert.equal(player.visible.size,0)
    assert.ok(voices.every(o=>o.cut>ctx.currentTime+.017&&o.cut<=ctx.currentTime+3.8))
  }
  // Released voices are no longer in the active map. Cut the old tail
  // and a retrigger on channel 2, preserving the other input and touch.
  send(0x91,65,112);send(0x81,65,0)
  const tail=osc.at(-2)
  send(0x91,65,112)
  const repeat=osc.at(-2)
  send(0x92,66,100);send(0x82,66,0)
  const other=osc.at(-2),otherStop=other.cut
  player.virtual('finger',69);player.off('finger',.5)
  const finger=osc.at(-2),fingerStop=finger.cut
  ctx.currentTime+=.02
  const stop=ctx.currentTime+.017
  assert.ok(tail.cut>stop)
  send(0xb1,120,0)
  assert.equal(tail.cut,stop);assert.equal(repeat.cut,stop)
  assert.equal(other.cut,otherStop);assert.equal(finger.cut,fingerStop)
  send(0xb0,120,0)
  assert.equal(other.cut,id==='lx'?otherStop:stop)
  if(id==='lx'){
    const key=lxPads[0][0]
    send(0x99,key,100);send(0x89,key,0)
    const pad=hits.at(-1)
    send(0xb1,120,0);assert.equal(pad.cut,undefined)
    send(0xb9,120,0);assert.equal(pad.cut,stop)
  }
  ctx.currentTime+=.005
  send(0xb1,120,0)
  assert.equal(tail.cut,stop);assert.equal(repeat.cut,stop)
  player.unplug()
  assert.equal(other.cut,id==='lx'?ctx.currentTime+.017:stop)
  assert.equal(finger.cut,fingerStop)
  player.close()
}
console.log('PASS · 3 instruments × 4 channel modes, scoped MIDI tails and pad cut')
unit.dispose()
console.log('PASS · LX88+ · 32 routes, 24 pad sounds, split + layer, zone lamps, MIDI 1/2/3/10, sustain, polyphony and cleanup')
