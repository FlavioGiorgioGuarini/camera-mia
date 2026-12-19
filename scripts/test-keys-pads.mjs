import assert from 'node:assert/strict'
import { keysPlay, noteName } from '../src/lib/keys-play.ts'
import { buildLX } from '../src/lib/keys-lx.ts'
import { lxPads } from '../src/lib/profiles.ts'
import { keysCopy } from '../src/lib/keys-copy.ts'

for (const lang of ['it','en','fr','pt-BR','es','ja','zh-Hans','ar','he','ko','sw','pl','ru','uk']) {
  assert(keysCopy(lang).padMap.trim(),lang)
}

// Exercise real sample generation and voice lifetimes. No audio device,
// browser, MIDI permissions, outputs, network requests or timers.
const rate=44100,hits=[]
const param=()=>({setValueAtTime(){},linearRampToValueAtTime(){},setTargetAtTime(){}})
function node(){
  const n={connect(to){return to},disconnect(){},setPeriodicWave(){},start(){},stop(at=0){this.cut=at}}
  for(const name of ['gain','frequency','detune','Q','pan','delayTime','threshold','knee','ratio','attack','release'])n[name]=param()
  return n
}
const ctx={
  sampleRate:rate,currentTime:1,
  createPeriodicWave:node,createOscillator:node,createGain:node,createBiquadFilter:node,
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
play.close()
assert(!play.active.size&&!play.visible.size)
unit.dispose()
console.log('PASS · LX88+ · four pad banks, 32 screen and MIDI routes, 24 sounds, pitched octave, separation, sustain and cleanup')
