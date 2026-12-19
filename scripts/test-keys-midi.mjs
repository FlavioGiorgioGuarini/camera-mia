import assert from 'node:assert/strict'
import { midiKeyboard } from '../src/lib/keys-midi.ts'

// Synthetic incoming bytes only. No Web MIDI access and no device writes.
const close = (a,b) => assert(Math.abs(a-b)<1e-8, a+' ≠ '+b)
function rig(mpe) {
  const active = new Map(), offs = [], cc = []
  const {read,reset}=midiKeyboard(mpe,{
    on:(id,t)=>{ assert(!active.has(id),'retrigger without release'); active.set(id,t) },
    change:(id,t)=>{ assert(active.has(id),'update after release'); active.set(id,t) },
    off:(id,lift,panic)=>{ assert(active.delete(id),'duplicate release'); offs.push({id,lift,panic}) }
  },(...args)=>cc.push(args))
  return {active,offs,cc,send:(...bytes)=>read(Uint8Array.from(bytes)),reset}
}

const {active,offs,cc,send,reset}=rig(true)
const a='m1.60', b='m2.60'
for (const bytes of [[0x91],[0x91,60],[0x91,128,100],[0x91,60,255],[0xfe],[0xc1,66]]) send(...bytes)
assert.equal(active.size,0)
send(0x91,60,100); send(0x92,60,90)
assert.equal(active.size,2)
close(active.get(a).velocity,100/127)
close(active.get(b).velocity,90/127)
send(0xe1,127,127); send(0xe2,0,0)
close(active.get(a).bend,48); close(active.get(b).bend,-48)
send(0xe0,127,127)
close(active.get(a).bend,50); close(active.get(b).bend,-46)
send(0xe0,0,64)
send(0xd1,50); send(0xb2,74,110)
close(active.get(a).pressure,50/127); close(active.get(a).slide,.5)
close(active.get(b).pressure,0); close(active.get(b).slide,110/127)
assert.deepEqual(cc.at(-1),[2,74,110])
send(0xa1,60,121); send(0xd1,12)
close(active.get(a).pressure,121/127)
send(0xb0,7,100); send(0xb2,11,45)
close(active.get(a).gain,100/127); close(active.get(b).gain,100*45/(127**2))

// RPN 0 sets semitones and cents. Null RPN and NRPN must block data entry.
const member=(...pairs)=>pairs.forEach(([controller,data])=>send(0xb1,controller,data))
member([101,0],[100,0],[6,12],[38,50])
close(active.get(a).bend,12.5); close(active.get(b).bend,-48)
member([101,127],[100,127],[6,99],[38,0])
close(active.get(a).bend,12.5)
member([101,0],[100,0],[99,0],[98,0],[6,24])
close(active.get(a).bend,12.5)

send(0xb0,64,127); send(0xb1,64,127)
send(0x81,60,45); send(0x92,60,0)
assert.equal(offs.length,0)
send(0xb0,64,0)
assert.deepEqual(offs,[{id:b,lift:0,panic:false}])
send(0xb1,64,0)
assert.deepEqual(offs.at(-1),{id:a,lift:45/127,panic:false})
send(0x91,60,110); send(0x91,60,92)
assert.deepEqual(offs.at(-1),{id:a,lift:0,panic:true})
send(0xb1,64,127); send(0xb1,123,0)
assert.equal(active.size,1)
send(0xb0,120,0)
assert.equal(active.size,0)
assert(offs.at(-1).panic)

send(0x91,61,72); send(0xff)
assert.equal(active.size,0)
send(0x91,60,107)
assert.deepEqual(active.get(a),{key:60,velocity:107/127,bend:0,gain:1,slide:.5,pressure:0})
reset();reset()
assert.equal(active.size,0)

// A freed member channel can already carry a new touch while the previous
// finger still sounds under the zone pedal. Both follow the manager wheel.
const expression=rig(true),touch=expression.send
touch(0xb0,64,127);touch(0x91,60,100)
touch(0xe1,127,127);touch(0xb1,74,96);touch(0xd1,65)
touch(0x81,60,42)
touch(0xe1,0,64);touch(0xb1,74,8);touch(0xd1,22)
touch(0x91,68,97)
const sustained=()=>expression.active.get('m1.60'),second=()=>expression.active.get('m1.68')
close(sustained().bend,48);close(sustained().pressure,65/127);close(sustained().slide,96/127)
close(second().bend,0);close(second().pressure,22/127);close(second().slide,8/127)
touch(0xe0,127,127);touch(0xb0,11,101)
close(sustained().bend,50);close(second().bend,2)
close(sustained().gain,101/127);close(second().gain,101/127)
touch(0xb0,64,0)
assert.deepEqual(expression.offs,[{id:a,lift:42/127,panic:false}])
assert(second());expression.reset()
const lx=rig(false)
lx.send(0xb1,64,127);lx.send(0x91,65,112);lx.send(0x81,65,50);lx.send(0xe1,127,127)
close(lx.active.get('m1.65').bend,2)
lx.reset()
lx.send(0x90,42,99); lx.send(0x99,42,110); lx.send(0xe9,127,127); lx.send(0xb0,7,0)
close(lx.active.get('m9.42').bend,2); close(lx.active.get('m9.42').gain,1)
close(lx.active.get('m0.42').bend,0); close(lx.active.get('m0.42').gain,0)
lx.send(0xb9,64,127); lx.send(0x89,42,50); lx.send(0xb9,121,0)
assert.deepEqual(lx.offs.at(-1),{id:'m9.42',lift:50/127,panic:false})
lx.send(0xb0,123,0)
assert.equal(lx.active.size,0)
// A channel-mode change can be the last packet on the old channel.
// In MPE the manager addresses all members, on LX only its own channel.
for(const mpe of [true,false])for(const mode of [124,125,126,127]){
 const r=rig(mpe),s=r.send
 const change=channel=>s(0xb0+channel,mode,mode===126?1:0)
 s(0x91,60,100);s(0x92,60,90)
 s(0xa1,60,122);s(0xa2,60,61)
 s(0xb1,121,0)
 close(r.active.get(a).pressure,0)
 close(r.active.get(b).pressure,61/127)
 s(0xd1,24)
 close(r.active.get(a).pressure,24/127)
 s(0xb0,64,127);s(0xb1,64,127)
 s(0x81,60,42)
 change(1);change(1)
 assert.equal(r.active.size,2)
 s(0xb1,64,0)
 assert.equal(r.active.has(a),mpe)
 s(0xb0,64,0)
 assert.deepEqual(r.offs,[{id:a,lift:42/127,panic:false}])
 s(0x91,64,96);s(0x90,71,104)
 change(0)
 assert.deepEqual([...r.active.keys()],mpe?[]:[b,'m1.64'])
 change(2);change(1);s(0x81,64,0)
 assert.equal(r.active.size,0)
 assert.equal(r.offs.length,4)
 assert.ok(r.offs.every(e=>!e.panic))
}
console.log('PASS · MIDI and MPE · channel isolation, bend, pressure, slide, RPN, pedals, retrigger, reset')
