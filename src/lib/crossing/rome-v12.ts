import type {World} from './api'

type Cue='popUp'|'doorOpen'|'doorClose'|'ignition'|'dashboard'|'acceleration'
type Audio=NonNullable<World['audio']>
const clip=(x:number,max=1)=>Number.isFinite(x)?Math.max(0,Math.min(max,x)):0

// Each bank of six burns three times per crank revolution. The opposite
// header receives its pulse half a bank cycle later. Even partials add in
// mono at 6 * rpm / 60 Hz. The unequal pipe lengths leave a little roughness.
function exhaust(ctx:AudioContext,side:number){
 const real=new Float32Array(26),imag=new Float32Array(26)
 for(let i=1;i<real.length;i++){
  const phase=(side<0?0:Math.PI)*i+.011*side*i*i
  const peak=Math.exp(-.5*((i-8)/2.3)**2)
  const power=(i===1?.4:i%2?.21:.96)*Math.exp(-.134*i)*(1+.46*peak)
  real[i]=power*Math.sin(phase);imag[i]=power*Math.cos(phase)
 }
 return ctx.createPeriodicWave(real,imag)
}

// A bounded submix. The shared effects strip still owns volume, music
// balance and the final limiter. Allocate nothing in Web Audio until hit().
function cabin({ctx,fx,noise,vocalPower}:Audio){
 const input=ctx.createBiquadFilter(),sat=ctx.createWaveShaper(),out=ctx.createGain()
 input.type='highpass';input.frequency.value=31;input.Q.value=-2
 const curve=new Float32Array(1025)
 for(let j=0;j<curve.length;j++)curve[j]=.29*Math.tanh((j/512-1)/.29)
 sat.curve=curve
 out.gain.value=0
 input.connect(sat).connect(out).connect(fx)
 const active=new Set<()=>void>()
 let target=-1
 function mix(mild:boolean){
  const voice=clip(vocalPower?.()??0)
  const level=(mild?.52:.94)*(1-.56*Math.sqrt(voice))
  if(Math.abs(target-level)<.005)return
  out.gain.setTargetAtTime(level,ctx.currentTime,level<target?.018:.064)
  target=level
 }
 function track(source:AudioScheduledSourceNode,nodes:AudioNode[]){
  function release(){
   source.onended=null
   source.disconnect()
   for(const node of nodes)node.disconnect()
   active.delete(stop)
  }
  function stop(){
   source.stop()
   release()
  }
  source.onended=release
  active.add(stop)
  return stop
 }
 // A positive width specifies a resonating band of the game's noise bed.
 // The other partials model metal, glass and the decaying cabin modes.
 function shot(delay:number,length:number,from:number,to:number,volume:number,
  pan:number,width=0,endPan=pan,attack=.004){
  const t=ctx.currentTime+delay,end=t+length
  const g=ctx.createGain(),p=ctx.createStereoPanner()
  g.gain.value=0
  g.gain.setValueAtTime(0,t)
  g.gain.linearRampToValueAtTime(volume,t+attack)
  g.gain.exponentialRampToValueAtTime(.00001,end)
  p.pan.setValueAtTime(pan,t);p.pan.linearRampToValueAtTime(endPan,end)
  g.connect(p).connect(input)
  if(width){
   const b=ctx.createBufferSource(),f=ctx.createBiquadFilter()
   b.buffer=noise;b.loop=true
   f.type='bandpass';f.Q.value=width
   f.frequency.setValueAtTime(from,t);f.frequency.exponentialRampToValueAtTime(to,end)
   b.connect(f).connect(g)
   track(b,[f,g,p])
   b.start(t,((t+from*.017)%1)*noise.duration);b.stop(end)
  }else{
   const o=ctx.createOscillator()
   o.frequency.setValueAtTime(from,t);o.frequency.exponentialRampToValueAtTime(to,end)
   o.connect(g)
   track(o,[g,p])
   o.start(t);o.stop(end)
  }
 }
 function hit(cue:Cue,mild:boolean){
  mix(mild)
  if(cue==='popUp'){
   // The two geared lamp motors do not quite reach their stops together.
   for(const side of [-.61,.61]){
    const lag=side<0?0:.048
    shot(lag,.089,1800,680,.093,side,1.3)
    shot(lag+.015,.476,372,662,.027,side,0,side,.247)
    shot(lag+.022,.48,1380,2010,.071,side,3.8,side,.28)
    shot(lag+.397,.123,283,117,.049,side)
    shot(lag+.416,.098,2640,690,.084,side,.76)
   }
  }else if(cue==='doorOpen'){
   shot(0,.097,2460,802,.13,-.76,1.9)
   shot(.037,.193,408,173,.049,-.68)
   shot(.075,.51,675,1670,.155,-.7,.8,-.38,.106)
   shot(.131,.734,167,325,.029,-.72,0,-.96,.28)
   shot(.49,.27,490,216,.096,-.88,3.2)
  }else if(cue==='doorClose'){
   shot(0,.192,312,130,.125,-.86,.68,-.47,.115)
   shot(.116,.38,132,51,.168,-.37)
   shot(.117,.202,490,106,.176,-.67,1.3)
   shot(.134,.124,2460,618,.124,-.6,1.45)
   shot(.156,.27,313,298,.024,-.36)
   shot(.19,.178,94,58,.037,.39)
  }else if(cue==='dashboard'){
   shot(0,.107,3140,892,.116,-.14,1.92)
   shot(.029,.107,507,296,.028,-.13)
   shot(.117,.347,932,932,.031,-.04)
   shot(.187,.336,1397,1397,.014,.025)
  }else if(cue==='ignition'){
   shot(0,.072,2280,489,.095,-.12,1.7)
   shot(.025,.584,250,449,.042,0,0,.14,.172)
   shot(.03,.566,2550,760,.148,.23,1.52,-.14,.167)
   for(let j=0;j<5;j++){
    const at=.051+j*.104-.005*j*j
    shot(at,.133,76+j*9,43+j*7,.065,j%2?.33:-.33)
    shot(at,.097,370+j*51,173,.086,.02,.92)
   }
   shot(.458,.601,73,137,.108,-.13,0,.12,.04)
   shot(.46,.521,560,120,.166,.14,.7)
   shot(.56,.8,153,79,.077,.27)
  }else{
   shot(0,.444,164,659,.165,-.37,.83,.44,.177)
   shot(.066,.387,80,54,.068,.14)
   shot(.161,.467,1427,3720,.106,.5,1.33,-.16,.183)
  }
 }
 function lane(side:number,hz:number,band:number,osc?:PeriodicWave|'sine'){
  const g=ctx.createGain(),p=ctx.createStereoPanner(),tone=ctx.createBiquadFilter()
  tone.type=band?'bandpass':'lowpass';tone.frequency.value=hz;tone.Q.value=band||-.7
  p.pan.value=side;g.gain.value=0
  tone.connect(g).connect(p).connect(input)
  let pitch:AudioParam,stop:()=>void,source:AudioScheduledSourceNode
  if(osc){
   const o=ctx.createOscillator()
   if(osc!=='sine')o.setPeriodicWave(osc)
   o.frequency.value=42;pitch=o.frequency
   source=o;o.connect(tone);stop=track(o,[tone,g,p]);o.start()
  }else{
   const n=ctx.createBufferSource();n.buffer=noise;n.loop=true;pitch=n.playbackRate
   source=n;n.connect(tone);stop=track(n,[tone,g,p]);n.start(ctx.currentTime,(.47+.4*side)*noise.duration)
  }
  let lastPan=side
  function set(level:number,frequency:number,cutoff:number,pan=side,response=.028){
   const t=ctx.currentTime
   g.gain.setTargetAtTime(level,t,response)
   pitch.setTargetAtTime(frequency,t,response)
   tone.frequency.setTargetAtTime(cutoff,t,.049)
   if(pan!==lastPan){p.pan.setTargetAtTime(pan,t,.055);lastPan=pan}
  }
  function fade(){
   const t=ctx.currentTime
   g.gain.setTargetAtTime(0,t,.008)
   source.stop(t+.048)
  }
  return {set,stop,fade}
 }

 function motor(){
  const left=lane(-.41,380,0,exhaust(ctx,-1)),right=lane(.41,380,0,exhaust(ctx,1))
  const body=lane(0,200,0,'sine'),air=lane(.06,490,1.27)
  const port=lane(-.72,1000,.71),starboard=lane(.72,1000,.71)
  let clock=0,last=0,load=0,cut=0,coast=0
  function run(dt:number,speed:number,gas:number,brake:number,gear:number,rpm:number,mild:boolean){
   clock+=dt;cut=Math.max(0,cut-dt);coast=Math.max(0,coast-dt)
   const shift=!!last&&last!==gear
   if(shift){
    cut=gear>last?.157:.085
    shot(0,.134,384,172,.051,.23)
    shot(.009,.109,2320,539,.087,.27,1.8)
    shot(.063,.229,93,65,.057,-.19)
    if(!mild&&gear>last&&load>.46){
     shot(.049,.179,358,109,.142,-.42,.84,.21)
     shot(.083,.103,1900,609,.086,.39,1.1)
    }
   }else if(!mild&&gas<.14&&load>.59&&rpm>3300&&coast<=0){
    // A single soft overrun for a real lift-off, not one burst per frame.
    coast=.64
    shot(0,.197,263,106,.106,-.41,.84)
    shot(.069,.197,117,54,.039,.41)
   }
   load+=(gas-load)*(1-Math.exp(-dt*17))
   last=gear
   const rpmRatio=rpm/9000,rolling=Math.sqrt(clip(speed/270))
   const idle=(1-clip(rpm/1900))*(18*Math.sin(clock*10.08)+11*Math.sin(clock*16.13))
   const rev=Math.max(0,rpm+idle)
   const engagement=1-.74*clip(cut/.089)
   const power=(.045+.052*load+.011*rpmRatio)*engagement*clip(rpm/520)
   const colour=351+rpmRatio*1490+load*(417+rpmRatio*1000)
   const response=cut>0?.011:.032
   left.set(power,Math.max(1,rev/20),colour,-.41,response)
   right.set(.968*power,Math.max(1,rev/20),colour*1.07,.41,response)
   body.set(.47*power*clip(rpm/2080),Math.max(1,rev/60),208,0,response)
   air.set(power*(.61+.82*load),.84+rpmRatio*.48,256+rev*.113)
   // Two decorrelated strips of spray plus the higher friction of a wet stop.
   const wet=rolling*(.068+.057*rolling+.096*brake)
   const pace=.66+.71*rolling
   port.set(wet*(1+.1*Math.sin(clock*8.15)),pace,476+1230*rolling+862*brake)
   starboard.set(wet*(1+.12*Math.cos(clock*7.4)),pace*1.018,718+1710*rolling+1102*brake)
  }
  function stop(){
   left.fade();right.fade();body.fade();air.fade();port.fade();starboard.fade()
  }
  return {run,stop}
 }
 let engine:ReturnType<typeof motor>|undefined,blade:ReturnType<typeof lane>|undefined
 let prev=-1,dir=0,quiet=0,turn=0
 function tick(dt:number,kph:number,throttle:number,brake:number,gear:number,rpm:number,wiper:number,mild:boolean){
  mix(mild)
  if(gear>0){
   engine??=motor()
   engine.run(dt,kph,throttle,brake,gear,rpm,mild)
  }else if(engine){engine.stop();engine=undefined}
  if(prev<0)prev=wiper
  const delta=wiper-prev
  const speed=clip(Math.abs(delta)/(dt*1.83))
  const side=wiper*1.34-.67
  prev=wiper
  turn=Math.max(0,turn-dt)
  if(speed>.023){
   blade??=lane(-.67,1700,1.06)
   const motion=Math.sign(delta)
   if(motion!==dir&&turn===0){
    shot(0,.091,495,196,.031,side)
    shot(.006,.114,2190,666,.049,side,1.23)
    turn=.19
   }
   dir=motion;quiet=0
  }else quiet+=dt
  if(blade){
   blade.set(.104*speed,.87+.29*speed,1120+speed*957+360*delta,side,.032)
   if(quiet>.21){blade.stop();blade=undefined;dir=0}
  }
 }
 function close(){
  for(const stop of active)stop()
  input.disconnect();sat.disconnect();out.disconnect()
 }
 return {tick,hit,close}
}

export function v12(audio:World['audio']){
 let graph:ReturnType<typeof cabin>|undefined
 let armed=false,disposed=false
 const fired=new Map<Cue,number>()
 function hit(cue:Cue,mild:boolean){
  if(disposed||!audio||audio.ctx.state==='closed')return
  armed=true
  if(audio.ctx.state!=='running')return
  const t=audio.ctx.currentTime
  if(t-(fired.get(cue)??-1)<.115)return
  fired.set(cue,t)
  graph??=cabin(audio)
  graph.hit(cue,mild)
 }
 function tick(dt:number,kph:number,throttle:number,brake:number,gear:number,rpm:number,wiper:number,mild:boolean){
  if(!armed||disposed||!audio||audio.ctx.state!=='running'||!(dt>0))return
  graph??=cabin(audio)
  graph.tick(clip(dt,.15),clip(kph,600),clip(throttle),clip(brake),Math.round(clip(gear,5)),clip(rpm,9000),clip(wiper),mild)
 }
 function pause(){
  graph?.close();graph=undefined
  fired.clear()
 }
 function dispose(){disposed=true;armed=false;pause()}
 return {tick,hit,pause,dispose}
}
