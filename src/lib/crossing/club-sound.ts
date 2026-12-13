import type {World} from './api'

// Seconds on the 4.55 s stare timeline, duration, then emitter in club space.
// The brakes travel through three banks of dancers towards the witness.
const cues=[
 [.04,1.02,-5.7,-1.8,-11.2],
 [.89,.72,-8.4,-1.9,-6.4],
 [1.08,.78,-11.6,-1.6,-15.2],
 [1.34,.83,-3.6,-1.7,-19.8],
 [1.65,1.08,-2.12,1.67,-15.9],
 [2.43,.97,-2.12,1.55,-15.9],
 [3.39,.94,-2.12,1.58,-15.9]
] as const
const tau=Math.PI*2

// Short, non-looping mechanical layers. One mono source per bank instead of
// a graph of oscillators and filters for each dancer. No work before the shot.
function printCue(i:number,ctx:AudioContext,noise:Float32Array){
 const sr=Math.min(ctx.sampleRate,24000),duration=cues[i][1]
 const clip=ctx.createBuffer(1,Math.ceil(duration*sr),sr)
 const mix=clip.getChannelData(0),rad=tau/sr
 let seed=807+i*2217,k=1319*i
 const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
 const air=()=>noise[k++%noise.length]
 // A slipping ceramic stop, followed by two short, inharmonic resonances.
 function stop(t:number,hz:number,strength:number){
  const first=Math.round(t*sr),end=Math.min(mix.length-first,Math.ceil(.117*sr))
  const f=rad*hz,loss=Math.exp(-56/sr)
  let a=strength,previous=0
  for(let n=0;n<end;n++){
   const grain=air(),phase=f*n
   mix[first+n]+=a*Math.min(1,n/(sr*.0017))*(.6*Math.sin(phase)+.24*Math.sin(phase*2.39)+(grain-previous)*a*5)
   previous=grain;a*=loss
  }
 }
 if(i>=1&&i<=3){
  for(let j=0;j<13;j++){
   const t=.015+(.36*rand()+.64*j/13)*(duration-.144),hz=330+rand()*1050
   stop(t,hz,.021+.047*rand())
   if(j%3===0)stop(t+.013+.019*rand(),hz*.51,.024)
  }
 }else{
  let a=0,b=0,fast=0,slow=0
  for(let n=0;n<mix.length;n++){
   const t=n/sr,u=t/duration,grain=air()
   fast+=.64*(grain-fast);slow+=.17*(grain-slow)
   const grit=fast-slow
   if(i===0){
    // Load on the motor builds before any head moves.
    a+=rad*(68+41*u*u);b+=rad*(136+85*u*u)
    mix[n]=u*u*(.049*Math.sin(a)+.025*Math.sin(b)+.068*slow)
   }else if(i===4){
    // The bearing winds up, slips, then runs down against the brake.
    const speed=Math.sin(Math.PI*u),wobble=Math.sin(38*t+2*Math.sin(12*t))
    a+=rad*(83+122*speed+3*wobble)
    b+=rad*(218+413*speed+9*wobble)
    mix[n]=speed*(.05*Math.sin(a)+.026*Math.sin(b+.65*Math.sin(a))+.09*grit*(.7+.3*wobble))
   }else if(i===5){
    const pull=Math.min(1,u*1.22),bite=Math.min(1,(1-pull)*8)
    a+=rad*(166+172*pull*pull);b+=rad*(337+343*pull*pull)
    mix[n]=pull*bite*(.036*Math.sin(a)+.027*Math.sin(b)+.072*grit)
   }else{
    // Air through a narrowing metal slot, ring-modulated by its two reeds.
    const breath=Math.sin(Math.PI*u)**2*(.68+.21*Math.sin(14*t)+.11*Math.sin(31*t))
    a+=rad*(59+37*u);b+=rad*(868-457*u)
    mix[n]=breath*(grit*(.118+.078*Math.sin(a))+.19*slow*Math.sin(b+.72*Math.sin(a)))
   }
  }
  if(i===4){stop(.076,391,.042);stop(1.005,276,.077)}
  if(i===5){
   for(let j=0;j<7;j++)stop(.166+.079*j+.004*j*j,1090-93*j,.017+.003*j)
   stop(.8,302,.072)
  }
 }
 // Two early reflections off the club walls. Read backwards for a finite
 // impulse response, then soften the ends and bound each bank before mixing.
 const delay=Math.round(sr*(.028+.017*rand()))
 for(let n=mix.length-1;n>=0;n--){
  const reflection=n>=delay?mix[n-delay]*.21:0
  const echo=n>=delay*2?mix[n-delay*2]*.084:0
  const edge=Math.min(1,n/(sr*.018),(mix.length-1-n)/(sr*.064))
  mix[n]=.117*Math.tanh((mix[n]+reflection-echo)/.117)*edge
 }
 return clip
}

export function clubSound(w:World){
 const audio=w.audio
 if(!audio)return {tick(_time:number,_turn:number){},dispose(){}}
 const {ctx,noise,fx}=audio
 type Voice={src:AudioBufferSourceNode;pan:PannerNode;gain:GainNode;index:number;closing:boolean}
 const active=new Set<Voice>(),played=new Set<number>(),clips=new Map<number,AudioBuffer>()
 const local=w.camera.position.clone(),inverse=w.camera.quaternion.clone()
 let samples:Float32Array|undefined,origin:number|undefined
 let closed=false
 function release(v:Voice){
  v.src.onended=null
  v.src.disconnect();v.gain.disconnect();v.pan.disconnect();active.delete(v)
 }
 function silence(immediate:boolean){
  for(const v of active){
   if(immediate){v.src.stop();release(v)}
   else if(!v.closing){
    v.closing=true
    v.gain.gain.setTargetAtTime(0,ctx.currentTime,.006)
    v.src.stop(ctx.currentTime+.036)
   }
  }
  played.clear()
 }
 function finish(immediate:boolean){
  closed=true;silence(immediate);clips.clear();samples=undefined
 }
 function play(index:number,age:number,now:number){
  let clip=clips.get(index)
  if(!clip){
   samples??=noise.getChannelData(0)
   clip=printCue(index,ctx,samples);clips.set(index,clip)
  }
  const src=ctx.createBufferSource(),gain=ctx.createGain(),pan=ctx.createPanner()
  src.buffer=clip
  // Only the nearby, moving head needs binaural filtering. Leave the shared
  // Web Audio listener untouched and move emitters into listener space.
  pan.panningModel=w.high&&index>=4?'HRTF':'equalpower'
  pan.distanceModel='inverse';pan.refDistance=index>=4?1.38:6;pan.rolloffFactor=.65
  gain.gain.value=0
  src.connect(gain).connect(pan).connect(fx)
  const voice={src,gain,pan,index,closing:false}
  active.add(voice);played.add(index)
  src.onended=()=>release(voice)
  src.start(now,age)
 }
 // Use the shot clock directly. Skips never trigger missed cues.
 function tick(time:number,turn:number){
  if(closed)return
  if(w.reduced||time>=4.36){finish(false);return}
  if(ctx.state!=='running')return
  const now=ctx.currentTime
  // The audio clock can advance while a pause menu freezes the chapter.
  // Resume only the audible slice, never replay the earlier ratchets.
  if(origin===undefined||Math.abs(now-origin-time)>.125){
   silence(false);origin=now-time
  }
  for(let i=0;i<cues.length;i++){
   const age=time-cues[i][0]
   if(age>=cues[i][1])clips.delete(i)
   else if(age>=0&&!played.has(i))play(i,age,now)
  }
  inverse.copy(w.camera.quaternion).invert()
  for(const v of active){
   if(v.closing)continue
   const [,,x,y,z]=cues[v.index]
   local.set(x,y-(v.index>=4?1.75*(1-turn):0),z).sub(w.camera.position).applyQuaternion(inverse)
   v.pan.positionX.setTargetAtTime(local.x,now,.022)
   v.pan.positionY.setTargetAtTime(local.y,now,.022)
   v.pan.positionZ.setTargetAtTime(local.z,now,.022)
   v.gain.gain.setTargetAtTime(w.mild?.38:.86,now,.012)
  }
 }
 return {tick,dispose(){finish(true)}}
}
