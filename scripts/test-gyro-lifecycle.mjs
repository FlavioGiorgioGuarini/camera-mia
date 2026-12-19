// Run with scripts/cm exec node scripts/test-gyro-lifecycle.mjs.
// Synthetic sensor events and a deterministic scheduler, no device required.
import assert from 'node:assert/strict'
import {getEventListeners} from 'node:events'
import {Euler,Quaternion,Vector3} from 'three'
import {allowPhone,phoneInput,phoneSensitivity} from '../src/lib/phone-look.ts'

Object.defineProperty(globalThis,'localStorage',{value:{getItem:()=>null,setItem(){}}})
const orientation=Object.assign(new EventTarget(),{angle:0})
const win=globalThis.window=Object.assign(new EventTarget(),{screen:{orientation}})
const doc=globalThis.document=Object.assign(new EventTarget(),{hidden:false})
const frames=new Map(),timers=new Map()
let id=0,now=0
globalThis.requestAnimationFrame=fn=>{frames.set(++id,fn);return id}
globalThis.cancelAnimationFrame=handle=>frames.delete(handle)
win.setTimeout=(fn,ms)=>{timers.set(++id,{fn,at:now+ms});return id}
globalThis.clearTimeout=handle=>timers.delete(handle)
function advance(ms){
 now+=ms
 for(const [handle,{at,fn}] of timers)if(at<=now){timers.delete(handle);fn()}
}
function paint(){
 for(const [handle,fn] of [...frames])if(frames.delete(handle))fn(now)
}
function visible(on){
 doc.hidden=!on
 doc.dispatchEvent(new Event('visibilitychange'))
}
function send(alpha,beta,gamma,absolute=false){
 win.dispatchEvent(Object.assign(new Event('deviceorientation'),{alpha,beta,gamma,absolute}))
}
const listeners=()=>getEventListeners(win,'deviceorientation').length
function idle(){
 assert.equal(listeners(),0)
 assert.equal(getEventListeners(orientation,'change').length,0)
 assert.equal(getEventListeners(doc,'visibilitychange').length,0)
 assert.equal(getEventListeners(win,'orientationchange').length,0)
 assert.equal(timers.size+frames.size,0)
}
function expect(input,x=0,y=0){
 const {yaw,pitch}=input.step(.8)
 for(const [value,goal] of [[yaw,x],[pitch,y]]){
  const angle=value*180/Math.PI
  assert(Math.abs(angle-goal)<.06,`expected ${goal}°, got ${angle}°`)
 }
}

globalThis.isSecureContext=true
assert.equal(await allowPhone(),false)
let requests=0
const api=win.DeviceOrientationEvent=globalThis.DeviceOrientationEvent={
 async requestPermission(){requests++;return 'granted'}
}
globalThis.isSecureContext=false
assert.equal(await allowPhone(),false)
assert.equal(requests,0)
globalThis.isSecureContext=true
const permission=allowPhone()
assert.equal(requests,1,'must request during the gesture')
assert(await permission)
idle()

let failures=0,ready=0,accept=true
const input=()=>phoneInput(()=>accept,()=>failures++,()=>ready++)
const room=input()
room.start();room.start()
assert.equal(listeners(),1)
send(345,null,null);send(NaN,80,0)
assert.equal(ready,0)
send(359,80,0)
expect(room)
send(1,85,0)
expect(room,-2,5)
assert.equal(ready,1)
paint();paint();advance(6000)
assert.equal(failures,0)
send(12,75,0)
orientation.angle=90
orientation.dispatchEvent(new Event('change'))
send(90,0,-90)
expect(room)
send(100,0,-82)
expect(room,-10,-8)
delete win.screen.orientation
win.orientation=-90
win.dispatchEvent(new Event('orientationchange'))
send(270,0,90)
expect(room)
send(255,0,80)
expect(room,15,-10)
accept=false
send(185,0,80)
accept=true
send(129,0,86)
expect(room)
visible(false);room.reset()
send(30,0,81)
visible(true)
send(190,0,84)
expect(room)
send(184,0,84)
expect(room,6,0)
console.log('PASS · gesture, iOS screen fallback, rotation, touch priority, background recovery')

// Exercise the two phoneInput instances used on either side of the mirror.
// The existing choice passes to the portal, the reference pose does not.
const enabled=room.active()
room.stop();idle()
const portal=input()
if(enabled)portal.start()
assert.equal(listeners(),1)
send(200,0,90)
expect(portal)
send(190,0,80)
expect(portal,10,-10)
portal.stop();idle()
send(90,0,80)
portal.start();send(40,0,70)
expect(portal)
phoneSensitivity(50)
send(30,0,76)
expect(portal,5,3)
phoneSensitivity(100)
portal.stop();idle()
assert(!room.active()&&!portal.active())
assert.equal(requests,1)
api.requestPermission=async()=>'denied'
assert.equal(await allowPhone(),false)
api.requestPermission=async()=>{throw new Error('blocked')}
assert.equal(await allowPhone(),false)
delete api.requestPermission
assert(await allowPhone())
idle()
console.log('PASS · simulated portal handoff, pause, sensitivity, exit, denied and implicit permission')

win.screen.orientation=orientation
orientation.angle=0
room.start()
advance(8000);paint();advance(8000);paint()
assert.equal(failures,0)
send(null,null,null)
advance(3499)
assert.equal(failures,0)
advance(1)
assert.equal(failures,1)
idle()
console.log('PASS · missing sensor after two paints and 3500 ms of visible waiting')

room.start()
paint();paint();advance(1000)
visible(false);room.reset()
advance(8000)
assert.equal(failures,1,'no sensor timeout while the phone is hidden')
visible(true)
paint();paint()
send(null,60,0)
expect(room)
send(null,70,0)
expect(room,0,10)
advance(8000)
assert.equal(failures,1)
room.stop();idle()
console.log('PASS · activation interrupted by another app, tilt-only Android')

room.start()
paint();paint()
visible(false)
const notified=ready
send(220,60,8)
assert.equal(ready,notified,'a hidden reading cannot confirm visible sensor availability')
visible(true)
paint();paint()
advance(3500)
assert.equal(failures,2)
idle()
console.log('PASS · still missing after foreground recovery')

for(const tilt of [-1,1]){
 room.start()
 for(const beta of [85,40,10,3,0,6,15,40,85])send(0,beta,beta===0?tilt:0)
 expect(room)
 room.stop();idle()
}
for(const hz of [30,60,120])for(const tilt of [-1,1]){
 room.start()
 let yaw=0,pitch=0
 function step(){
  const d=room.step(1/hz)
  yaw+=d.yaw;pitch+=d.pitch
 }
 // Put the phone down and pick it up. At the pole, a one degree
 // lateral wobble must not invent a permanent change of heading.
 for(let i=-hz/2;i<=hz/2;i++){
  const beta=Math.abs(i)*168/hz
  send(0,beta,beta<5.7?tilt:0)
  step()
 }
 for(let i=0;i<hz;i++)step()
 assert(Math.abs(yaw)<.002&&Math.abs(pitch)<.002,`${hz} Hz, ${tilt}° wobble left ${yaw*180/Math.PI}° yaw, ${pitch*180/Math.PI}° pitch`)
 send(350,84,0)
 expect(room,10,0)
 room.stop();idle()
}
console.log('PASS · upright–flat–upright sensor path, ±1° wobble, 30/60/120 Hz')

// Generate equivalent ZXY readings for portrait and rotated displays.
const rad=Math.PI/180
function rotateScreen(alpha,beta,gamma,angle=orientation.angle){
 const rotation=new Quaternion().setFromEuler(new Euler(beta*rad,gamma*rad,alpha*rad,'ZXY'))
 rotation.multiply(new Quaternion().setFromAxisAngle(new Vector3(0,0,1),angle*rad))
 const e=new Euler().setFromQuaternion(rotation,'ZXY')
 send(e.z/rad,e.x/rad,e.y/rad)
}
let paths=0,peakYaw=0,drift=0
for(const hz of [30,60,120])for(const angle of [0,90,270])for(const limit of [1.19,1.35]){
 orientation.angle=angle
 for(const side of [1,-1])for(const gain of [100,200]){
  room.start()
  phoneSensitivity(gain)
  let pitch=0,yaw=0,stop=false
  function tick(dt){
   const d=room.step(dt,pitch,limit)
   yaw+=d.yaw;pitch+=d.pitch
   assert(Math.abs(pitch)<=limit+1e-8)
   if(Math.abs(pitch)>=limit-1e-8)stop=true
  }
  for(const [incline,wobble] of [[85,0],[40,0],[5,4],[5,-4],[0,0],[-45,3],[10,-5],[45,-4],[85,0]]){
   rotateScreen(1,90+side*(incline-90),wobble)
   for(let i=0;i<hz;i++)tick(1/hz)
   if(incline===5)peakYaw=Math.max(peakYaw,Math.abs(yaw)/rad)
  }
  assert(stop)
  drift=Math.max(drift,Math.abs(yaw)/rad,Math.abs(pitch)/rad)
  rotateScreen(359,90-5*side,0)
  tick(.8)
  assert(Math.abs(yaw/rad-2*gain/100)<.15)
  room.stop();idle();paths++
 }
}
assert(peakYaw<.14&&drift<.14,JSON.stringify({peakYaw,drift}))
console.log('PASS · screen rotation, edge travel and return', {paths,peakYaw,drift})
phoneSensitivity(100)
// Portrait sensors with a stale landscape display angle should still
// project the same upright edge, even if window.orientation disagrees.
orientation.angle=90
room.start()
send(10,80,0)
send(10,5,4)
expect(room,0,Math.acos(Math.cos(5*rad)*Math.cos(4*rad))/rad-80)
send(10,5,-4)
expect(room)
room.stop();idle()

// The sensor can coalesce a whole downward sweep into one reading, then
// deliver every degree on the way back (or vice versa).
let sparseDrift=0,sweeps=0
for(const hz of [30,60,120])for(const angle of [0,90,270])for(const limit of [1.19,1.35]){
 orientation.angle=angle
 for(const reverse of [false,true])for(const gain of [50,100,200]){
  phoneSensitivity(gain)
  room.start()
  let pitch=0,yaw=0
  const tick=()=>{
   const d=room.step(1/hz,pitch,limit)
   yaw+=d.yaw;pitch+=d.pitch
   assert(Math.abs(pitch)<=limit+1e-8)
  }
  const path=[95,...Array.from({length:96},(_,i)=>i)]
  for(const beta of reverse?path.reverse():path){
   rotateScreen(0,beta,0)
   tick()
   if(beta===0){
    for(let i=0;i<hz;i++)tick()
    assert(Math.abs(pitch+Math.min(limit,95*rad*gain/100))<.002,
     'missing downward tilt at '+angle+'° and '+gain+'%: '+pitch/rad+'°')
   }
  }
  for(let i=0;i<hz;i++)tick()
  sparseDrift=Math.max(sparseDrift,Math.abs(pitch)/rad,Math.abs(yaw)/rad)
  room.stop();idle();sweeps++
 }
}
assert(sparseDrift<.14,JSON.stringify({sparseDrift}))
console.log('PASS · coalesced sensor readings and return', {sweeps,sparseDrift})

// Wake on a desk, lift into the playing position, pan across north and
// back. Turning while upright must not lower the lens or lose a heading.
let lifts=0,turns=0,maxError=0
for(const angle of [0,90,270])for(const mismatch of [false,true]){
 win.orientation=angle===270?-90:angle
 orientation.angle=mismatch?(angle?0:90):angle
 orientation.type=angle?'landscape-primary':'portrait-primary'
 const sample=(a,b,g=0)=>rotateScreen(a,b,g,angle)
 for(const start of [0,5,15,25,26])for(const hz of [30,60,120])for(const gain of [50,100,200]){
  phoneSensitivity(gain)
  room.start()
  let x=0,y=0
  const pose=(a,b,g=0)=>{
   sample(a,b,g)
   for(let i=0;i<hz;i++){
    const d=room.step(1/hz)
    x+=d.yaw/rad;y+=d.pitch/rad
   }
  }
  pose(355,start);pose(355,90)
  const raised=(90-start)*gain/100
  const check=pan=>{maxError=Math.max(maxError,Math.abs(x-pan*gain/100),Math.abs(y-raised))}
  check(0)
  pose(325,90);check(30)
  pose(333,90,-8);check(30) // roll around the lens
  pose(25,90);check(-30)
  pose(355,90);check(0)
  pose(355,start)
  maxError=Math.max(maxError,Math.abs(x),Math.abs(y))
  room.stop();idle();lifts++
 }
 phoneSensitivity(100)
 for(const tilt of [10,18,22,25,30,39,45,90]){
  room.start();sample(0,0);sample(0,tilt)
  expect(room,0,tilt)
  // Interpolating two compass angles can cause a large jump at 180°.
  for(let i=1;i<=360;i++){sample(360-i,tilt);expect(room,1,0)}
  room.stop();idle();turns++
 }
}
assert(maxError<.14,'desk lift error '+maxError+'°')
console.log('PASS · flat calibration, lift, roll and full pan', {lifts,turns,maxError})
