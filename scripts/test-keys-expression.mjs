import assert from 'node:assert/strict'
import {keysSynth,keyPresets} from '../src/lib/keys-synth.ts'
import {midiKeyboard} from '../src/lib/keys-midi.ts'

// Record actual per-voice automation. Evaluate only the linear attacks and
// exponential targets, without pretending to render a Web Audio signal.
class Param{
 value=1
 events=[]
 setValueAtTime(value,time){this.events.push({value,time})}
 linearRampToValueAtTime(value,time){this.events.push({value,time,ramp:true})}
 setTargetAtTime(value,time,lag){this.events.push({value,time,lag})}
 cancelScheduledValues(time){this.events=this.events.filter(e=>e.time<time)}
 at(t){
  let value=this.value,start=0,goal=value,lag=0
  const sample=s=>lag?goal+(value-goal)*Math.exp(-(s-start)/lag):value
  for(const event of this.events){
   if(t<event.time)return event.ramp?value+(event.value-value)*(t-start)/(event.time-start):sample(t)
   value=event.lag?sample(event.time):event.value
   start=event.time;goal=event.value;lag=event.lag
  }
  return sample(t)
 }
}
function node(){
 const n={connect(to){this.output=to;return to},disconnect(){},setPeriodicWave(){},start(){},stop(t){this.stopAt=t}}
 for(const name of ['gain','frequency','detune','Q','pan','delayTime','threshold','knee','ratio','attack','release'])n[name]=new Param()
 return n
}
const osc=[]
const ctx={
 currentTime:0,sampleRate:48000,createGain:node,createStereoPanner:node,createBiquadFilter:node,
 createOscillator(){const n=node();osc.push(n);return n},
 createDynamicsCompressor:node,createDelay:node,createPeriodicWave:node,createWaveShaper:node,createConvolver:node,
 createBuffer(ch,length){return {getChannelData:()=>new Float32Array(length)}}
}
const synth=keysSynth(ctx,node())
const control=(cc,value)=>synth.send({type:'cc',cc,value})
const tone={key:69,velocity:.85,pressure:.12,slide:.4,bend:0,gain:1}
const on=(id,key)=>synth.send({type:'on',id,tone:{...tone,key}})
const close=(a,b)=>Math.abs(a-b)<1e-6
const failures=[]
for(const [program,name] of keyPresets.entries()){
 ctx.currentTime+=5
 synth.panic();synth.preset(program);control(121,0);control(65,1);control(5,1)
 on('a',69)
 ctx.currentTime+=.118
 on('b',81)
 const [a,b]=osc.slice(-2),start=ctx.currentTime
 const ratio=b.frequency.value/a.frequency.value
 ctx.currentTime+=.012
 synth.send({type:'change',id:'b',tone:{...tone,key:81,slide:.7,pressure:.5,gain:.81}})
 control(91,.1)
 const hz=a.frequency.at(start+.06),expected=880-440*Math.exp(-.06/.558)
 if(!close(hz,expected)||!close(b.frequency.at(start+.06),ratio*expected))failures.push(name+' glide')
 ctx.currentTime=start+.08
 synth.send({type:'change',id:'b',tone:{...tone,key:81,bend:2}})
 const last=a.frequency.events.at(-1)
 assert(close(last.value,880*2**(2/12))&&last.lag===.004,'actual bend must remain responsive')
 synth.panic();control(121,0);control(73,1)
 const midi=midiKeyboard(true,{
  on:(id,tone)=>synth.send({type:'on',id,tone}),
  change:(id,tone)=>synth.send({type:'change',id,tone}),
  off:(id,lift,panic)=>synth.send({type:'off',id,lift,panic})
 })
 function tap(ms,lift){
  ctx.currentTime+=5
  midi.read([0x91,69,105])
  const source=osc.at(-2),envelope=source.output.output
  const gain=t=>envelope.gain.at(t)*envelope.output.gain.at(t)
  ctx.currentTime+=ms/1000
  const t=ctx.currentTime,atLift=gain(t)
  midi.read([0x81,69,lift])
  const tail=source.stopAt-t
  if(!close(gain(t),atLift))failures.push(name+' discontinuity')
  let max=0
  for(let i=1;i<=200;i++)max=Math.max(max,gain(t+i*tail/200))
  if(max>atLift+1e-7)failures.push(name+' swell '+ms+' ms')
  return {tail,ratio:atLift?max/atLift:max}
 }
 const soft=tap(10,0),fast=tap(10,127)
 assert(soft.tail>fast.tail)
 tap(0,0)
 console.log(name,'Hz after 60 ms',hz.toFixed(3),'release peak / lift gain',soft.ratio.toFixed(3))
}
synth.dispose()
assert.deepEqual(failures,[])
console.log('PASS · independent expression, both partial groups, real bends, early release and same-frame note-off')
