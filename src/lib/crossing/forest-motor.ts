import type {World} from './api'

// One lap of the waveform spans two crank revolutions. Four uneven exhaust
// pulses, with a different shape at each port, keep the idle from sounding
// like a note on a keyboard. The cylinder harmonics also carry on phone speakers.
function exhaust(ctx:AudioContext){
 const real=new Float32Array(81),imag=new Float32Array(81)
 const phases=[0,.251,.499,.753],weights=[1,.87,.96,.8]
 for(let i=0;i<4;i++)for(let k=3;k<real.length;k++){
  const angle=k*phases[i]*2*Math.PI
  const body=weights[i]*Math.exp(-k*(.042+i*.003))
  const echo=angle+k*.078
  real[k]+=body*(Math.cos(angle)-.55*Math.cos(echo))
  imag[k]+=body*(Math.sin(angle)-.55*Math.sin(echo))
 }
 return ctx.createPeriodicWave(real,imag)
}

const unit=(n:number)=>Math.max(0,Math.min(1,n))

/** Road-only voices. The chapter's effects bus owns pause, volume and limiting. */
export function motor(audio:World['audio']){
 if(!audio)return
 const {ctx,fx,noise}=audio
 const nodes:AudioNode[]=[],voices:AudioScheduledSourceNode[]=[]
 const keep=<N extends AudioNode>(node:N)=>{nodes.push(node);return node}
 const gain=(to:AudioNode)=>{
  const g=keep(ctx.createGain());g.gain.value=0;g.connect(to);return g
 }
 const filter=(type:BiquadFilterType,q:number,to:AudioNode)=>{
  const b=keep(ctx.createBiquadFilter())
  b.type=type;b.Q.value=q;b.connect(to);return b
 }
 const loop=(to:AudioNode,offset:number)=>{
  const s=keep(ctx.createBufferSource());s.buffer=noise;s.loop=true
  s.connect(to);s.start(0,offset);voices.push(s);return s
 }
 const out=gain(fx)
 const torque=gain(out),intake=filter('lowpass',1.8,torque)
 const engine=keep(ctx.createOscillator())
 engine.setPeriodicWave(exhaust(ctx));engine.frequency.value=8
 engine.connect(intake);engine.start();voices.push(engine)
 const spray=gain(out),rubber=filter('bandpass',.72,spray)
 const road=loop(rubber,0)

 // A low doubled rasp under the wind moves from behind the glass to the
 // passing shoulder. The noise sources use different offsets in the shared loop.
 const side=keep(ctx.createStereoPanner());side.connect(out)
 const scrape=gain(side),ring=filter('bandpass',3.3,scrape)
 const grit=loop(ring,1.71)
 const breath=gain(side),throat=keep(ctx.createOscillator())
 throat.setPeriodicWave(ctx.createPeriodicWave(new Float32Array(10),
  new Float32Array([0,.31,.89,-.11,.46,-.26,.04,.32,.11,-.18])))
 throat.frequency.value=52;throat.connect(breath);throat.start();voices.push(throat)
 const slide=(p:AudioParam,target:number,tau=.06)=>p.setTargetAtTime(target,ctx.currentTime,tau)
 let last=-1,previousSpeed=0,previousZ=100,gear=-1,load=0,shift=0,closed=false
 function update(speed:number,steer:number,braking:boolean,relativeX:number,relativeZ:number,rush:number,time:number,mild:boolean){
  if(closed||time-last<.03)return
  const dt=Math.min(.12,time-last)
  last=time
  const v=Math.abs(speed),rolling=unit(v/16),slip=Math.min(1,Math.abs(steer))
  const accel=unit((v-previousSpeed)/(dt*6))
  previousSpeed=v
  load+=((braking?0:accel)-load)*(1-Math.exp(-dt*5))
  const kmh=v*3.6,next=Math.min(5,Math.floor(kmh/22))
  shift=gear>=0&&gear!==next&&rolling>.28?1:shift*Math.exp(-dt*8)
  gear=next
  // Match the mechanical tachometer in forest-car, letting the motor idle
  // when the car has stopped and the ignition is still on.
  const rpm=960+unit(v/2)*(8000*Math.min(.92,.165+(kmh-gear*18)*.019)-960)
  const flutter=Math.sin(13*time+.43*Math.sin(time*7))+.62*Math.sin(29*time)
  slide(out.gain,mild?.69:.88,.04)
  slide(engine.frequency,rpm/120*(1+flutter*(.013-.009*rolling)),.095)
  slide(intake.frequency,305+850*rolling+370*load-(braking?135:0))
  slide(torque.gain,(.079+.074*rolling+.045*load)*(1-.52*shift)*(braking?.74:1))
  const skid=rolling*(.44*slip+(braking?.86:0))
  slide(road.playbackRate,.66+.44*rolling)
  slide(rubber.frequency,810+980*rolling+1040*skid)
  slide(spray.gain,rolling*(.072+.017*Math.sin(4*time)+.006*flutter)+.081*skid,.045)

  const distance=Math.hypot(relativeX,relativeZ)
  const close=unit((23-distance)/19)
  const behind=unit(relativeZ/4)
  const closing=unit((previousZ-relativeZ)/(dt*10))
  previousZ=relativeZ
  const lunge=unit(rush)
  const strain=close*(.33+.36*behind+.31*closing+.28*lunge)
  const tremor=.5+.5*Math.sin(9*time+Math.sin(17*time))
  const alarm=strain*(mild?.52:1)*(.68+.32*tremor)
  slide(side.pan,.94*relativeX/Math.hypot(relativeX,2.1),.042)
  slide(throat.frequency,42+18*closing+9*lunge+3*flutter)
  slide(breath.gain,.113*alarm)
  slide(grit.playbackRate,.56+.52*closing+.16*tremor)
  slide(ring.frequency,460+420*close+970*(1-behind)+320*tremor)
  slide(scrape.gain,.47*alarm)
 }
 function dispose(){
  if(closed)return
  closed=true
  const disconnect=()=>{for(const n of nodes)n.disconnect()}
  if(ctx.state==='closed'){disconnect();return}
  slide(out.gain,0,.011)
  engine.onended=disconnect
  for(const s of voices)s.stop(ctx.currentTime+.072)
 }
 return {update,dispose}
}
