import type {World} from './api'

// Short stereo grains at a fixed rate keep memory and synthesis independent
// of the device sample rate. All sound comes from a seeded noise stream and
// resonant modes of the cracked surface. The return plays the same samples
// backwards with the stereo field mirrored.
const rate=16000,turns=Math.PI*2
function fissure(ctx:AudioContext){
  const n=Math.round(2.36*rate)
  const split=ctx.createBuffer(2,n,rate),undo=ctx.createBuffer(2,n,rate)
  const left=split.getChannelData(0),right=split.getChannelData(1)
  let seed=38172
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  // Two detuned modes on the heavier strikes, then chips flung further apart.
  function strike(at:number,hz:number,tail:number,level:number,pan:number,grit:number){
    const start=Math.floor(rate*at),end=Math.min(n,start+Math.ceil(rate*tail))
    const fall=Math.exp(-6/(rate*tail)),attack=rate*Math.min(.016,.039*tail)
    const w=turns*hz/rate,leftGain=level*Math.sqrt(1-pan),rightGain=level*Math.sqrt(1+pan)
    const ratio=1.38+rand()*.176
    let a=0,b=0,energy=1,stone=0,dust=0,bend=.62
    const decay=Math.exp(-13/(rate*tail)),low=Math.min(.91,w*.88)
    for(let i=start;i<end;i++){
      const input=rand()*2-1
      stone+=low*(input-stone);dust+=.52*(input-dust)
      const tone=Math.sin(a)+.32*Math.sin(b)
      const wave=tone+grit*(3.3*stone+.54*dust)
      const hit=energy*Math.min(1,(i-start)/attack)*wave
      left[i]+=hit*leftGain;right[i]+=hit*rightGain
      a+=w*(1+bend);b+=w*(ratio+bend)
      energy*=fall;bend*=decay
    }
  }
  strike(.009,48,2.1,.86,0,.24)
  strike(.037,102,.73,.47,-.15,.82)
  strike(.318,65,1.24,.61,.32,.5)
  strike(.79,39,1.56,.54,-.27,.23)
  strike(1.31,82,1.03,.22,.21,.53)
  for(let i=0;i<41;i++){
    const u=i/41
    strike(.031+u*1.78+.073*rand(),191+rand()**3*1083,.071+.38*rand(),
      (.073+.114*rand())*(1-.59*u),(.18+.7*u)*(i%2?-1:1),.84)
  }
  const uL=undo.getChannelData(0),uR=undo.getChannelData(1)
  for(let i=0;i<n;i++){
    const fade=Math.min(1,i/96,(n-1-i)/710)
    // Soft saturation bounds each channel before mixing with the music bus.
    uR[n-1-i]=left[i]=.32*fade*Math.tanh(.94*left[i])
    uL[n-1-i]=right[i]=.32*fade*Math.tanh(.94*right[i])
  }
  return {split,undo}
}

// The upper air loses its lower frequencies as the ground recedes. Two
// beating harmonics keep a thin, unstable edge after the bass disappears.
function air(ctx:AudioContext){
  const n=2*rate,b=ctx.createBuffer(2,n,rate)
  const l=b.getChannelData(0),r=b.getChannelData(1)
  let seed=40031,phase=0,wind=0,low=0
  for(let i=0;i<n;i++){
    const u=i/n,amp=Math.sin(Math.PI*u)**2
    const noise=(seed=Math.imul(seed,1664525)+1013904223>>>0)/2147483648-1
    wind+=(.035+.14*u)*(noise-wind);low+=.017*(wind-low)
    const body=.075*(1-u)*Math.sin(phase)+.19*(wind-low)
    l[i]=amp*(body+.029*Math.sin(phase*3.012)+.019*Math.sin(phase*4.49))
    r[i]=amp*(body+.029*Math.sin(phase*2.995)+.019*Math.sin(phase*4.55))
    phase+=turns*(53+109*u*u)/rate
  }
  return b
}

export function rewindAudio(audio:World['audio']){
  if(!audio)return {update(_elapsed:number,_mild:boolean){},dispose(){}}
  const {ctx,fx}=audio
  type Voice={src:AudioBufferSourceNode;gain:GainNode;started:number}
  type Cue={at:number;duration:number;level:number;kind:'split'|'undo'|'air';voice?:Voice}
  const cues:Cue[]=[
    {at:0,duration:3.21,level:.81,kind:'split'},
    {at:2.08,duration:2.65,level:.86,kind:'air'},
    {at:3.36,duration:1.04,level:.27,kind:'undo'},
    {at:4.20,duration:1.95,level:.78,kind:'air'},
    {at:6.30,duration:2.36,level:1,kind:'split'},
    // Leave the expanded planet suspended in a deliberate break in the foley.
    {at:9.43,duration:2,level:.95,kind:'undo'},
    {at:11.34,duration:1.55,level:.87,kind:'air'}
  ]
  let closed=false
  let rock:ReturnType<typeof fissure>|undefined,sky:AudioBuffer|undefined
  const out=ctx.createGain()
  out.gain.value=0;out.connect(fx)
  const active=new Set<Voice>()
  function stop(cue:Cue,now:number){
    const voice=cue.voice
    if(!voice)return
    cue.voice=undefined
    const gain=voice.gain.gain
    gain.cancelScheduledValues(now)
    gain.setTargetAtTime(0,now,.006)
    voice.src.stop(now+.045)
  }
  function update(elapsed:number,mild:boolean){
    if(closed)return
    if(!Number.isFinite(elapsed)||elapsed<0||elapsed>=12.95){dispose();return}
    const now=ctx.currentTime
    // The game pauses by fading its master bus. Also let this gate decay
    // if frames stop while the shared AudioContext is still ticking.
    out.gain.cancelScheduledValues(now)
    out.gain.setTargetAtTime(mild?.42:1,now,.014)
    out.gain.setTargetAtTime(0,now+.129,.019)
    for(const cue of cues){
      const offset=elapsed-cue.at
      if(offset<0||offset>=cue.duration){
        stop(cue,now)
        continue
      }
      // A paused or slow scene can diverge from the audio clock. Seek to its
      // current frame instead of replaying the initial transient on resume.
      if(cue.voice){
        if(Math.abs(now-cue.voice.started-offset)<.103)continue
        stop(cue,now)
      }
      if(cue.duration-offset<.016)continue
      const buffer=cue.kind==='air'?(sky??=air(ctx)):(rock??=fissure(ctx))[cue.kind]
      const src=ctx.createBufferSource(),gain=ctx.createGain()
      const speed=buffer.duration/cue.duration
      src.buffer=buffer;src.playbackRate.value=speed
      gain.gain.value=0;gain.gain.setTargetAtTime(cue.level,now,.004)
      src.connect(gain).connect(out)
      const voice={src,gain,started:now-offset}
      cue.voice=voice;active.add(voice)
      src.onended=()=>{
        active.delete(voice);src.disconnect();gain.disconnect()
        if(closed&&!active.size)out.disconnect()
      }
      src.start(now,offset*speed)
    }
  }
  function dispose(){
    if(closed)return
    closed=true
    const now=ctx.currentTime
    out.gain.cancelScheduledValues(now)
    out.gain.setTargetAtTime(0,now,.007)
    for(const cue of cues)stop(cue,now)
    rock=sky=undefined
    if(!active.size)out.disconnect()
  }
  return {update,dispose}
}
