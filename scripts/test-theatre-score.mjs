import assert from 'node:assert/strict'
import {PerspectiveCamera} from 'three'
import {theatreScore} from '../src/lib/crossing/theatre-score.ts'
import {fragments,montageIndex} from '../src/lib/crossing/theatre-map.ts'
import {duration} from '../src/lib/crossing/theatre-state.ts'

// In the full montage each attack must land on its own cut, not drift
// towards the previous shot. The accessible edit still holds four views.
{
 const r=session({touch:true})
 assert.equal(duration.montage,8050)
 for(let ms=0;ms<duration.montage;ms+=80)r.play('montage',ms/1000)
 const attacks=r.sources.filter(s=>s.kind==='BufferSource')
 assert.equal(attacks.length,fragments.length)
 for(const [i,s] of attacks.entries()){
  assert.equal(s.begin,i*350/1000)
  assert.equal(montageIndex(s.begin,false),i)
  assert.equal(montageIndex(s.begin-.001,false),Math.max(0,i-1))
  assert.equal(montageIndex(s.begin,true),[0,9,14,22][Math.floor(i/6)])
 }
 r.close()
}

// Inspect the actual graph at the music bus, without an audio device.
function session({high=true,touch=false,reduced=false,mild=false,volume=.84,rate=48000,broken=false}={}){
 const nodes=[],sources=[],events=[]
 const camera=new PerspectiveCamera()
 camera.position.set(0,1.64,1)
 const bus={gain:{value:volume}},fx={},ctx={sampleRate:rate,currentTime:0,state:'running'}
 function parameter(value=0){
  const param={value}
  const record=(v,t,d=0)=>{
   assert([v,t,d].every(Number.isFinite)&&d>=0&&t>=ctx.currentTime-1e-8)
   events.push({param,v,t,d})
   param.value=v
  }
  return Object.assign(param,{setValueAtTime:record,setTargetAtTime:record,linearRampToValueAtTime:record,
   exponentialRampToValueAtTime(v,t){assert(v>0);record(v,t)},
   setValueCurveAtTime(curve,t,length){assert(length>0&&curve.every(Number.isFinite));record(curve.at(-1),t,length)},
   cancelScheduledValues(t){assert(Number.isFinite(t))}})
 }
 function node(kind){
  const n={kind,to:new Set(),connect(dest){assert(dest!==fx);n.to.add(dest);return dest},
   disconnect(){n.to.clear()},setPeriodicWave(){},stop(t=ctx.currentTime){n.end=t},
   start(t,offset=0){assert(t>=ctx.currentTime&&Number.isFinite(offset));n.begin=t;sources.push(n)}}
  if(kind==='Gain')n.gain=parameter(1)
  if(kind==='Oscillator'||kind==='BiquadFilter'){n.frequency=parameter();n.detune=parameter()}
  if(kind==='StereoPanner')n.pan=parameter()
  if(kind==='Panner'){
   n.positionX=parameter()
   if(!broken){n.positionY=parameter();n.positionZ=parameter()}
  }
  nodes.push(n)
  return n
 }
 for(const kind of ['Gain','Oscillator','BufferSource','Convolver','BiquadFilter','StereoPanner','Panner'])ctx['create'+kind]=()=>node(kind)
 ctx.createPeriodicWave=()=>({})
 ctx.createBuffer=(channels,length)=>{
  const data=Array.from({length:channels},()=>new Float32Array(length))
  return {length,getChannelData:i=>data[i]}
 }
 const score=theatreScore({ctx,musicBus:bus,fx},{camera,high,touch,reduced,mild})
 const all=kind=>nodes.filter(n=>n.kind===kind)
 const filters=()=>all('BiquadFilter').slice(0,6)
 const liveRooms=()=>all('Convolver').filter(n=>n.to.size)
 function writes(){
  const parameters=new Set([all('Gain')[1]?.gain])
  for(const f of filters()){
   parameters.add(f.frequency)
   for(const g of f.to){
    parameters.add(g.gain)
    for(const n of g.to)for(const p of [n.pan,n.positionX,n.positionY,n.positionZ])if(p)parameters.add(p)
   }
  }
  return events.filter(e=>parameters.has(e.param)).length
 }
 function play(phase,t,now=t,remaining=1800000,taken=0){
  ctx.currentTime=now
  for(const s of sources)if(s.end<=now)s.onended?.()
  score.tick(phase,t,remaining,5,taken)
 }
 function close(){
  score.dispose()
  const count=nodes.length
  play('concert',2,ctx.currentTime)
  assert.equal(nodes.length,count)
  assert(nodes.every(n=>n.to.size===0),'a node was left connected')
 }
 return {camera,ctx,score,bus,nodes,sources,events,all,filters,liveRooms,writes,play,close}
}

for(const options of [{},{high:false,rate:24000},{touch:true},{mild:true,rate:44100},{reduced:true},{broken:true}]){
 const r=session(options),comfort=!!(options.reduced||options.mild)
 const head=!(options.high===false||options.touch||comfort||options.broken)
 assert.equal(r.all('Panner').filter(n=>n.to.size).length,head?2:0)
 assert.equal(r.all('StereoPanner').length,head?4:6)
 r.play('concert',0)
 const [hall]=r.liveRooms(),impulse=hall.buffer
 const duration=(options.high===false||options.touch||comfort)?.79:1.52
 assert.equal(impulse.length,Math.round(duration*r.ctx.sampleRate))
 assert(impulse.getChannelData(0).every(Number.isFinite))
 assert.notDeepEqual(impulse.getChannelData(0),impulse.getChannelData(1))
 const [air]=r.filters(),[gain]=air.to,[seat,send]=gain.to
 assert(seat.to.has(r.bus)&&send.to.has(hall))
 const position=seat.pan??seat.positionX,initial=r.writes()
 assert(position.value<0)
 for(let i=1;i<=120;i++)r.play('concert',i/60)
 assert.equal(r.writes(),initial,'stationary listener rewrote an automation lane')
 r.camera.rotateY(Math.PI)
 r.play('concert',2.1)
 assert(position.value>0)
 const rear=air.frequency.value
 r.camera.rotation.set(0,0,0)
 r.camera.position.set(-18,-.46,0)
 r.play('concert',2.21)
 assert(air.frequency.value<rear&&position.value>0)
 assert(Math.abs(position.value)<=(comfort?.55:.94))
 const count=r.writes()
 r.play('tour',0,3)
 r.camera.position.set(7,2,20)
 r.play('tour',.1,3.1)
 assert.equal(r.writes(),count)
 r.close()
}

const waiting=session()
waiting.play('stand',0)
waiting.play('centre',0,9)
waiting.score.pause()
assert(waiting.sources.every(s=>!s.to.size))
const before=waiting.sources.length
waiting.play('centre',0,9.05)
assert.equal(waiting.liveRooms().length,1)
assert.equal(waiting.liveRooms()[0].buffer,waiting.all('Convolver')[0].buffer)
assert.deepEqual(waiting.sources.slice(before).map(s=>s.kind),['Oscillator','Oscillator'],'the held cello restarted the orchestra')
waiting.close()

const hold=session()
hold.play('stand',0)
hold.play('centre',0,4)
hold.score.pause()
hold.play('centre',0,4.125)
const [layer]=hold.sources.at(-1).to,[filter]=layer.to,[envelope]=filter.to
const attack=hold.events.filter(e=>e.param===envelope.gain&&e.t<4.14)
assert.equal(attack.length,2)
assert(Math.abs(attack[1].v-.059*.61*.34)<1e-8)
hold.close()

for(const volume of [0,.001,.12,.84,1]){
 const r=session({volume})
 r.play('concert',0)
 assert.equal(r.bus.gain.value,volume)
 assert.equal(r.sources.length>0,volume>0)
 if(!volume)assert.equal(r.nodes.length,0)
 r.bus.gain.value=0
 r.play('concert',.2)
 assert(r.sources.every(s=>!s.to.size))
 r.bus.gain.value=.5
 const offset=r.sources.length
 r.play('concert',.45)
 const resumed=r.sources.slice(offset)
 assert.equal(resumed[0].kind,'Oscillator')
 const bends=r.events.filter(e=>e.param===resumed[0].detune)
 assert.deepEqual(bends.map(e=>e.v),[.1])
 const [layer]=resumed[0].to,[filter]=layer.to
 const sweep=r.events.filter(e=>e.param===filter.frequency)
 const pitch=440*2**((38-69)/12)
 assert(Math.abs(sweep[0].v-pitch*19*(2.3/19)**(.45/.71))<1e-8)
 assert.equal(sweep[1].t,.71)
 assert.equal(r.bus.gain.value,.5)
 r.ctx.state='suspended'
 r.play('concert',.6)
 assert(r.sources.every(s=>!s.to.size))
 r.close()
}
console.log('PASS IX · 6 spatial profiles, 5 bus levels, pause, hold, seek, filtering, silence and disposal')
