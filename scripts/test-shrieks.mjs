import assert from 'node:assert/strict'
import {attackPCM,forestShrieks} from '../src/lib/crossing/forest-shrieks.ts'
import {airborne} from '../src/lib/crossing/forest-flight.ts'

assert.equal(airborne(0),0)
assert.equal(airborne(3.41),0)
assert.equal(airborne(-.1),0)
assert.equal(airborne(4),0)
for(let step=0;step<330;step++){
 const x=step/330
 assert.ok(Math.abs(airborne(x*3.41)-88*x*(1-x))<.006)
}
const lengths=new Set()
for(const event of ['blink','launch','rush','impact','hurt']){
 const raw=attackPCM(event)
 let peak=0,power=0
 for(const x of raw){peak=Math.max(peak,Math.abs(x));power+=x*x}
 assert.ok(peak>.45&&peak<.85&&power>65,event)
 assert.ok(raw[0]===0&&raw.at(-1)===0)
 lengths.add(raw.length)
}
assert.equal(lengths.size,5)
const voices=[]
const ctx={
 currentTime:0,
 createBuffer:(_,length)=>({getChannelData:()=>new Float32Array(length)}),
 createBufferSource:()=>({playbackRate:{},connect(gain){this.out=gain},start(){voices.push(this)},stop(){this.off=true},disconnect(){this.out=null}}),
 createGain:()=>({gain:{},connect(bus){this.to=bus},disconnect(){this.to=null}})
}
const fx={},w={audio:{ctx,fx},mild:false}
const play=forestShrieks(w)
play.play('rush');play.play('rush');play.play('hurt')
assert.equal(voices.length,2)
assert.ok(voices.every(v=>v.out.to===fx))
assert.notEqual(voices[0].buffer,voices[1].buffer)
play.silence()
assert.ok(voices.every(v=>v.off&&!v.out))
w.mild=true;ctx.currentTime=5
play.play('rush');play.play('hurt')
assert.equal(voices.length,3)
assert.ok(voices[2].out.gain.value<.18)
play.dispose()
play.play('launch')
assert.equal(voices.length,3)
assert.ok(voices[2].off&&!voices[2].out)
forestShrieks({}).play('rush')
console.log('PASS · sampled Jolt flight, five distinct bounded attacks, effects bus, cooldown, pause, mild and dispose')
