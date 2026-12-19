import type { Tone } from './keys-midi'

export const keyPresets = ['Tine', 'Aurora', 'Glass', 'Pulse'] as const
export type KeyEvent =
  | { type: 'on' | 'change', id: string, tone: Tone, pad?: number, program?:number, channelIndex?:number }
  | { type: 'off', id: string, lift: number, panic?: boolean }
  | { type: 'cc', cc: number, value: number }

const clamp = (x: number, low = 0, high = 1) => Number.isFinite(x) ? Math.min(high, Math.max(low, x)) : low
const pitch = (note: number) => 440 * 2 ** ((note - 69) / 12)
const tau = 2 * Math.PI
const target = (p: AudioParam, v: number, t: number, lag = .012) => p.setTargetAtTime(v,t,lag)

// Additive spectra. PeriodicWave supplies the pitch-dependent band limiting.
// Only the two partial groups per key are audio rate. The post chain is shared.
const programs = [
  { a:[1,.11,.128,.018,.036], b:[1,.08,.23,.04,.05], ratio:2.009, detune:0,
    attack:.003, decay:1.55, sustain:.06, release:.32, sparkle:.39, mix:.52, brightness:5.5, level:.25, room:.19, width:.11 },
  { a:[1,.56,.27,.15,.13,.09,.07,.058,.056,.046,.039,.037,.03,.021],
    b:[1,.31,.51,.23,.095,.15,.05,.06,.02], ratio:1, detune:8.6,
    attack:.109, decay:.72, sustain:.85, release:1.42, sparkle:1.6, mix:.83, brightness:3.6, level:.165, room:.36, width:.26 },
  { a:[1,0,.13,.024,.016], b:[1,.05,.15,.014,.026], ratio:2.713, detune:0,
    attack:.002, decay:1.04, sustain:.025, release:1.26, sparkle:.33, mix:.58, brightness:8, level:.21, room:.33, width:.075 },
  { a:[1,.74,.38,.07,-.15,-.21,-.153,-.054,.05,.12,.11,.062,0,-.071,-.084,-.06],
    b:[1,0,.33,0,.2,0,.14,0,.11], ratio:.5, detune:-3,
    attack:.005, decay:.22, sustain:.57, release:.23, sparkle:.6, mix:.64, brightness:4.7, level:.17, room:.09, width:.05 }
]

function random(seed:number) {
  return () => {
    seed = (Math.imul(seed,1664525) + 1013904223) >>> 0
    return seed / 2147483648 - 1
  }
}

// Cache by MIDI pitch, so moving a drum to another pad preserves its sound.
// The third bank is a pitched C-major octave played with soft mallets.
const hitLengths=[.69,.14,.39,.39,.27,.64,.19,.56,.14,.53,.78,.5,.46,1.42,.42,1.19]
function percussion(ctx:AudioContext,key:number) {
  const hz = ctx.sampleRate, noise = random(7139*(key-35))
  const length = hitLengths[key-36]??1.25, note=pitch(key)
  const buffer = ctx.createBuffer(1,Math.ceil(hz*length),hz), data = buffer.getChannelData(0)
  const tone = (f:number,t:number) => Math.sin(tau*f*t)
  const low = 1-Math.exp(-tau*1250/hz), high = 1-Math.exp(-tau*7500/hz)
  let lp=0, hp=0
  for (let i=0;i<data.length;i++) {
    const t=i/hz, sample=noise()
    lp += (sample-lp)*low
    hp += (sample-hp)*high
    const fizz = hp-lp
    let x = 0
    switch (key) {
      case 36: // Kick. Exponential pitch fall, separate beater transient.
        x = Math.sin(tau*(49*t+2.1*(1-Math.exp(-t*79))))*Math.exp(-t*7.7) + .28*fizz*Math.exp(-t*366)
        break
      case 37:
        x = (.64*tone(475,t)+.46*tone(1696,t)+.39*tone(2194,t))*Math.exp(-t*52)+fizz*Math.exp(-t*180)
        break
      case 38: case 40: {
        const f = key===38?178:227
        x = (.59*tone(f,t)+.33*tone(f*1.72,t))*Math.exp(-t*26)+fizz*Math.exp(-t*(key===38?14:23))
        break
      }
      case 39:
        x = fizz*(t<.033 ? Math.exp(-(t%.011)*181) : .59*Math.exp(-16*(t-.033)))
        break
      case 41: case 43: case 45: case 47: case 48: case 50: {
        const f = key===41?94:key===43?126:note
        x = (.83*Math.sin(tau*(f*t+.85*(1-Math.exp(-t*43))))+.14*tone(1.63*f,t))*Math.exp(-t*9)+.25*fizz*Math.exp(-t*173)
        break
      }
      case 42: case 44: case 46:
        x = (.6*(sample-hp)+.38*fizz+.13*tone(6854,t)+.081*tone(9181,t))*Math.exp(-t*(key===46?7:key===44?55:41))
        break
      case 49: case 51: {
        const crash=key===49
        const metal=.21*tone(3213,t)+.17*tone(5794,t)+.14*tone(7381,t)
        x = (fizz*(crash?.75:.37)+metal*(crash?.38:.63))*Math.exp(-t*(crash?4:5))
        if(!crash)x+=.36*tone(1212,t)*Math.exp(-t*19)
        break
      }
      default:
        x = .76*tone(note,t)*Math.exp(-t*5.2)+.24*tone(note*4.02,t)*Math.exp(-t*17)
          +.15*tone(note*9.1,t)*Math.exp(-t*34)+.18*fizz*Math.exp(-t*171)
        break
    }
    data[i] = Math.tanh(1.38*x)*Math.min(1,t*4800,(length-t)*110)
  }
  return buffer
}

// A short decorrelated stereo room with discrete early reflections. No samples or requests.
function space(ctx:AudioContext) {
  const rate=ctx.sampleRate
  const impulse=ctx.createBuffer(2,Math.ceil(rate*1.48),rate)
  for (let ch=0;ch<2;ch++) {
    const a=impulse.getChannelData(ch), noise=random(412+ch)
    let smooth=0
    const alpha=1-Math.exp(-tau*4500/rate)
    for (let i=Math.floor(.024*rate);i<a.length;i++) {
      smooth += (noise()-smooth)*alpha
      a[i]=smooth*.044*Math.sqrt(48000/rate)*Math.exp(-5.3*i/rate)
    }
    for (const ms of [11,18,24,34,41]) a[Math.round((ms+ch*1.6)*rate/1000)] += noise()*.32
  }
  return impulse
}

type Voice = {
  id:string
  channelIndex?:number
  tone:Tone
  oneShot:boolean
  released:boolean
  update:(tone:Tone,now:number)=>void
  end:(now:number,lift:number,cut:boolean)=>void
  clear:()=>void
}

export function keysSynth(ctx:AudioContext,bus:AudioNode,expired?:()=>void) {
  const shared:AudioNode[] = []
  const modulators:OscillatorNode[] = []
  const own = <N extends AudioNode>(node:N) => {shared.push(node);return node}
  function gain(n:number) {
    const g=own(ctx.createGain())
    g.gain.value=n
    return g
  }
  function filter(kind:BiquadFilterType,hz:number) {
    const f=own(ctx.createBiquadFilter())
    f.type=kind
    f.frequency.value=hz
    f.Q.value=.4
    return f
  }
  function lfo(hz:number) {
    const o=own(ctx.createOscillator())
    o.frequency.value=hz
    o.start()
    modulators.push(o)
    return o
  }
  const ceiling = Math.min(19500,ctx.sampleRate*.45)
  const maxVoices = typeof navigator!=='undefined' && navigator.hardwareConcurrency<=4 ? 12 : 20
  const current=new Map<string,Voice>(), pool=new Set<Voice>()
  const drums=new Map<number,AudioBuffer>()
  const knobs=new Map<number,number>()
  const cc = (n:number,def:number) => knobs.get(n)??def
  let selected=0, closed=false
  const lastNotes:number[]=[]
  const wave = (ratios:number[]) => ctx.createPeriodicWave(new Float32Array(ratios.length+1),Float32Array.from([0,...ratios]))
  const waves = programs.map(p=>[wave(p.a),wave(p.b)])

  const vibrato=lfo(5.2)
  const input=gain(1), mix=gain(1), master=gain(.9)
  const volume=gain(1), pan=own(ctx.createStereoPanner())
  input.connect(filter('highpass',24)).connect(volume).connect(pan).connect(mix)
  const reverb=own(ctx.createConvolver())
  reverb.normalize=false
  reverb.buffer=space(ctx)
  const room=gain(programs[0].room)
  pan.connect(room).connect(reverb).connect(mix)
  // Two independently moving short delays give each side its own pitch drift.
  const width=gain(programs[0].width)
  pan.connect(width)
  for (const side of [-1,1]) {
    const tap=own(ctx.createDelay(.05)), sidePan=own(ctx.createStereoPanner())
    tap.delayTime.value=.017+side*.003
    sidePan.pan.value=side*.87
    lfo(side<0?.29:.41).connect(gain(.00195)).connect(tap.delayTime)
    width.connect(tap).connect(sidePan).connect(mix)
  }
  const echo=own(ctx.createDelay(.5)), repeat=gain(0), feedback=gain(.24)
  echo.delayTime.value=.315
  pan.connect(repeat).connect(echo)
  const dark=filter('lowpass',3100)
  echo.connect(dark).connect(mix)
  dark.connect(feedback).connect(echo)
  const tremolo=gain(0)
  lfo(4.35).connect(tremolo).connect(volume.gain)
  const presence=filter('highshelf',3200)
  const comp=own(ctx.createDynamicsCompressor())
  comp.threshold.value=-14
  comp.knee.value=9
  comp.ratio.value=4
  comp.attack.value=.004
  comp.release.value=.16
  const soft=own(ctx.createWaveShaper())
  soft.curve=Float32Array.from({length:2049},(_,i)=>.92*Math.tanh((i/1024-1)*1.21))
  mix.connect(presence).connect(comp).connect(soft).connect(master).connect(bus)

  function setMix(now:number) {
    const p=programs[selected], level=cc(7,1)*cc(11,1), depth=cc(92,0)*.46
    target(volume.gain,level*(1-depth),now)
    target(tremolo.gain,level*depth,now)
    target(pan.pan,clamp((cc(10,.5)-.5)*2 + (cc(8,.5)-.5),-1,1),now)
    target(room.gain,cc(91,p.room),now)
    target(width.gain,cc(93,p.width*2)*.5,now)
    target(repeat.gain,cc(94,0)*.57,now)
    target(presence.gain,(cc(95,.5)-.5)*11,now)
    target(vibrato.frequency,2.1+cc(76,.5)*6.2,now)
  }

  function start(id:string,tone:Tone,pad:number|undefined,program=selected,channelIndex?:number) {
    const now=ctx.currentTime
    current.get(id)?.end(now,0,true)
    // Keep a few short tails while stealing voices. Bound even repeated attacks
    // delivered in the same audio quantum before any onended callbacks.
    if (current.size>=maxVoices) current.values().next().value?.end(now,0,true)
    while (pool.size>=maxVoices+4) {
      let oldest:Voice|undefined
      for (const v of pool) {
        oldest??=v
        if (v.released || v.oneShot) {oldest=v;break}
      }
      if (!oldest) break
      oldest.clear()
    }

    const nodes:AudioNode[]=[], sources:AudioScheduledSourceNode[]=[]
    function local<N extends AudioNode>(n:N){nodes.push(n);return n}
    function source<N extends AudioScheduledSourceNode>(n:N){sources.push(n);return local(n)}
    const level=local(ctx.createGain())
    level.connect(input)
    // Both layers use the same voice pool, limiter and effects chain.
    // Only the oscillator pair and its envelope are chosen per voice.
    const index=Number.isInteger(program)&&programs[program]?program:selected
    const p=programs[index], velocity=clamp(tone.velocity)
    const drum = pad!==undefined&&Number.isInteger(pad)&&pad>=1&&pad<=8
    let clear=false,stopAt=Infinity,holdAttack:((t:number)=>void)|undefined
    const voice:Voice={
      id,tone,channelIndex,oneShot:drum,released:false,
      update(){},
      end(t,lift,cut) {
        if (clear || voice.released&&!cut) return
        if (current.get(id)===voice) current.delete(id)
        if (!voice.released) holdAttack?.(t)
        voice.released=true
        if (drum&&!cut) return
        const release=cut ? .017 : clamp(p.release*2**((cc(72,.5)-.5)*4)*(1.27-.87*clamp(lift)),.038,3.8)
        // A second panic or disconnect must not postpone a scheduled stop.
        if (t+release>=stopAt) return
        stopAt=t+release
        target(level.gain,0,t,release/6.5)
        for (const s of sources) s.stop(stopAt)
      },
      clear() {
        if (clear) return
        clear=true
        for (const s of sources) {
          s.onended=null
          s.stop()
        }
        for (const n of nodes) n.disconnect()
        if (current.get(id)===voice) current.delete(id)
        pool.delete(voice)
      }
    }
    if (drum) {
      let hit=drums.get(tone.key)
      if (!hit) { hit=percussion(ctx,tone.key); drums.set(tone.key,hit) }
      const s=source(ctx.createBufferSource())
      s.buffer=hit
      s.connect(level)
      level.gain.value=(.11+.42*velocity)*clamp(tone.gain)
      voice.update=(t,time)=>target(level.gain,(.11+.42*velocity)*clamp(t.gain),time)
    } else {
      const a=source(ctx.createOscillator()), b=source(ctx.createOscillator())
      a.setPeriodicWave(waves[index][0])
      b.setPeriodicWave(waves[index][1])
      b.detune.value=p.detune
      const motion=local(ctx.createGain())
      vibrato.connect(motion)
      motion.connect(a.detune)
      motion.connect(b.detune)
      // Disconnect the inbound LFO edge too; oscillators can stay active for hours.
      const remove=voice.clear
      voice.clear=()=>{
        if (clear) return
        vibrato.disconnect(motion)
        remove()
      }
      const color=local(ctx.createBiquadFilter())
      color.type='lowpass'
      const attack=clamp(p.attack*2**((cc(73,.5)-.5)*6),.001,.9)
      const decay=p.decay*2**((cc(75,.5)-.5)*4)
      const env=local(ctx.createGain())
      const bloom=local(ctx.createGain())
      a.connect(color)
      b.connect(bloom).connect(color)
      color.connect(env).connect(level)
      env.gain.setValueAtTime(0,now)
      env.gain.linearRampToValueAtTime(1,now+attack)
      env.gain.setTargetAtTime(p.sustain,now+attack,decay)
      // Releasing during attack must not leave the rising envelope running
      // underneath the lift fade. Shorten the linear ramp at its exact value.
      holdAttack=t=>{
        if (t>=now+attack) return
        env.gain.cancelScheduledValues(t)
        if (t>now) env.gain.linearRampToValueAtTime((t-now)/attack,t)
        else env.gain.setValueAtTime(0,t)
      }
      bloom.gain.setValueAtTime(p.mix*(.28+velocity*.94),now)
      bloom.gain.setTargetAtTime(p.mix*p.sustain,now+attack,p.sparkle)
      const key=clamp(tone.key,0,127), position=key+clamp(tone.bend,-128,128)
      const lastNote=lastNotes[index]
      const glide=cc(65,0)>.5 && lastNote!==undefined
      const first=glide ? position+(lastNote!-position)*cc(84,1) : position
      a.frequency.value=clamp(pitch(first),7,ceiling)
      b.frequency.value=clamp(pitch(first)*p.ratio,7,ceiling)
      lastNotes[index]=position
      const amplitude=p.level*velocity**.8*(key<46 ? 1.12:1)
      const delayed=now+cc(78,0)*.54
      motion.gain.value=0
      let fresh=true,tuning:number|undefined
      voice.update=(t,time)=>{
        const hz=clamp(pitch(key+clamp(t.bend,-128,128)),7,ceiling)
        const pressure=clamp(t.pressure)
        const slide=clamp(t.slide+cc(74,.5)-.5)
        const bright=.4*velocity+.64*slide+.31*pressure+.15*cc(2,0)
        const cutoff=clamp((hz*p.brightness+520)*2**(3.2*(bright-.48)),130,ceiling)
        // Pressure, slide and unrelated CCs must not restart portamento
        // with the short bend smoothing time.
        if (hz!==tuning) {
          const lag=fresh&&glide?.018+cc(5,.18)**2*.54:.004
          target(a.frequency,hz,time,lag)
          target(b.frequency,clamp(hz*p.ratio,7,ceiling),time,lag)
          tuning=hz
        }
        const loud=amplitude*clamp(t.gain)*(.8+.55*pressure)
        const resonance=.32+cc(71,.17)**2*10
        if (fresh) {
          color.frequency.value=cutoff
          color.Q.value=resonance
          level.gain.value=loud
        } else {
          target(color.frequency,cutoff,time,.008)
          target(color.Q,resonance,time)
          target(level.gain,loud,time,.008)
        }
        const amount=cc(1,0)*38+cc(77,0)*34+pressure*13
        target(motion.gain,amount,Math.max(time,delayed),.06)
        fresh=false
      }
      voice.update(tone,now)
    }
    current.set(id,voice)
    pool.add(voice)
    sources[0].onended=()=>{
      // Only a natural end needs a separate UI update. Synchronous pool
      // cleanup is still inside the attack that replaces the old voice.
      const live=current.get(id)===voice
      voice.clear()
      if (live&&!closed) expired?.()
    }
    for (const s of sources) {
      s.start(now)
      if (!drum) s.stop(now+180) // Watchdog for dropped MIDI note-offs.
    }
  }

  function stopPads() {
    if(closed)return
    for(const voice of pool)if(voice.oneShot)voice.end(ctx.currentTime,0,true)
  }
  // Released oscillators and pad samples leave current before they stop.
  // Keep the source channel until cleanup, including overlapping retriggers.
  function stopMidiTails(channelIndex?:number) {
    if(closed)return
    const now=ctx.currentTime
    for(const voice of pool)if(voice.released&&voice.channelIndex!==undefined&&
      (channelIndex===undefined||voice.channelIndex===channelIndex))voice.end(now,0,true)
  }
  function panic() {
    if (closed) return
    const now=ctx.currentTime
    lastNotes.length=0
    target(master.gain,0,now,.002)
    for (const voice of pool) voice.end(now,0,true)
  }
  function preset(n:number) {
    if (closed||!Number.isInteger(n)||!programs[n]||selected===n) return
    panic()
    selected=n
    setMix(ctx.currentTime)
  }
  function send(event:KeyEvent) {
    if (closed||ctx.state==='closed') return
    const now=ctx.currentTime
    if (event.type==='cc') {
      if (event.cc===120||event.cc===123) {panic();return}
      if (event.cc===121) knobs.clear()
      else if (Number.isInteger(event.cc)&&event.cc>=0&&event.cc<120) knobs.set(event.cc,clamp(event.value))
      else return
      setMix(now)
      for (const v of current.values()) v.update(v.tone,now)
    } else if (event.type==='off') {
      current.get(event.id)?.end(now,event.lift,!!event.panic)
    } else if (event.type==='on') {
      if (!(event.tone.velocity>0)) {current.get(event.id)?.end(now,0,false);return}
      target(master.gain,.9,now,.002)
      start(event.id,event.tone,event.pad,event.program,event.channelIndex)
    } else {
      const v=current.get(event.id)
      if (v) {v.tone=event.tone;v.update(v.tone,now)}
    }
  }
  function dispose() {
    if (closed) return
    closed=true
    for (const voice of pool) voice.clear()
    for (const oscillator of modulators) oscillator.stop()
    for (const node of shared) node.disconnect()
    drums.clear()
    knobs.clear()
  }
  return {send,preset,panic,stopPads,stopMidiTails,dispose,sounding:(id:string)=>current.has(id)}
}
