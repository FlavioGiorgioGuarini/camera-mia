import './staging.mjs'
import {strict as assert} from 'node:assert'
import {aisle,balanceDisplay,canShop,cart,counter,groceries,payout,kiosk} from '../src/lib/crossing/rome-basket.ts'
import {counterAudio} from '../src/lib/crossing/rome-counter-sound.ts'

const ids=[0,1,2],xs=[-3.25,0,3.25]
assert.deepEqual(groceries.map(g=>g.word),['SODA','MATCHA','ONIGIRI'])
assert.deepEqual(ids.map(aisle),xs)
for(const x of xs)for(const z of [-1.95,0,1.95])assert(!canShop(x,z))
for(const s of [-1,1]){
 assert(!canShop(s*4.72,0)&&!canShop(0,s*5.34))
 assert(!canShop(s*1.89,-4.65)&&canShop(s*1.89,-3.96))
}

// Walk from the saved-game spawn to each shelf and through both clear lanes.
// Check every ordered prefix, including a return to a shelf already emptied.
assert(!canShop(kiosk.x,kiosk.z))
assert(!counter(kiosk.x,kiosk.z,7).pay)
assert(canShop(kiosk.x,-4.06)&&counter(kiosk.x,-4.06,1).pay)
assert(canShop(0,-5.27))
assert.equal(kiosk.price,5)
const money=n=>String(5*n)+' €'
assert.deepEqual(balanceDisplay(0,0,money),{paid:false,total:'03:17',notes:'5 €'})
for(const n of [1,2,3])for(let i=0;i<=n;i++){
 const {total,notes,paid}=balanceDisplay(n,i,money)
 assert.equal(paid,i===n)
 assert.equal(total,money(n-i))
 assert.equal(notes,i===n?'✓':(n-i)+' × 5 €')
}
assert(kiosk.step<kiosk.feed&&kiosk.print>1)
assert(!canShop(kiosk.x+.49,kiosk.z))
const masks=new Set(),orders=new Set()
for(const order of ['012','021','102','120','201','210']){
 let x=0,z=4.92,mask=0
 function walk(u,v){
  const steps=Math.max(1,Math.ceil(Math.hypot(u-x,v-z)/.04))
  for(let n=0;n<=steps;n++){
   const a=x+(u-x)*n/steps,b=z+(v-z)*n/steps
   assert(canShop(a,b),`Blocked on order ${order} at ${a}, ${b}`)
  }
  x=u;z=v
 }
 for(let n=0;n<=3;n++){
  const bought=order.slice(0,n)
  masks.add(mask);orders.add(bought)
  assert.equal(cart(mask),n)
  walk(x,2.52)
  const remaining=[]
  for(const i of ids){
   walk(xs[i],2.52)
   const expected=bought.includes(String(i))?-1:i
   assert.deepEqual(counter(x,z,mask),{item:expected,pay:false,units:n})
   if(expected>=0)remaining.push(i)
  }
  assert.equal(remaining.length,3-n)
  for(const lane of [-1.625,1.625]){
   walk(lane,2.52);walk(lane,-3.14);walk(0,-3.14)
   assert(!counter(x,z,mask).pay)
   walk(0,-4.83)
   assert.deepEqual(counter(x,z,mask),{item:-1,pay:n>0,units:n})
   walk(0,-3.14);walk(lane,-3.14);walk(lane,2.52)
  }
  if(n===3)break
  walk(xs[Number(order[n])],2.52)
  const i=counter(x,z,mask).item
  assert.equal(i,Number(order[n]))
  mask|=1<<i
  assert.equal(counter(x,z,mask).item,-1)
 }
}
assert.equal(masks.size,8);assert.equal(orders.size,16)
console.log('03:17 shop, 8 masks, 16 ordered baskets, both checkout lanes reachable')

for(const fps of [30,60,120])for(const units of [1,2,3]){
 const first=kiosk.start+kiosk.feed,latch=first+kiosk.step*(units-1)+kiosk.print+.89,end=latch+2.01
 assert(Math.abs(payout(0,units,2.16).end-payout(0,units).end-2.16)<1e-8)
 let prev=payout(0,units)
 assert.deepEqual(prev,{settled:0,latch,door:0,shadow:0,walk:0,end})
 const strikes=[]
 for(let frame=1;frame<=Math.ceil((end+.2)*fps);frame++){
  const t=frame/fps,p=payout(t,units)
  assert.equal(p.latch,latch);assert.equal(p.end,end)
  if(p.settled!==prev.settled){
   assert.equal(p.settled,prev.settled+1)
   strikes.push(t)
  }
  for(const k of ['door','shadow','walk'])assert(p[k]>=prev[k]&&p[k]<=1)
  if(t<=latch)assert.equal(p.door,0)
  if(t<=latch+.44)assert.equal(p.shadow,0)
  if(t<=latch+.91)assert.equal(p.walk,0)
  if(p.door>0)assert.equal(p.settled,units)
  if(p.walk>0)assert(p.door===1&&p.shadow>0)
  if(t>=latch+.36)assert.equal(p.settled,units) // reduced-motion departure
  prev=p
 }
 assert.deepEqual(prev,{settled:units,latch,door:1,shadow:1,walk:1,end})
 assert.equal(strikes.length,units)
 strikes.forEach((t,i)=>assert(Math.abs(t-(first+kiosk.step*i))<=1/fps))
}
console.log('03:17 payout, 1–3 banknotes at 30/60/120 Hz, door, shadow and departure')

// Check graph ownership, scheduling and teardown without a real audio device.
for(const sampleRate of [44100,48000]){
 const sources=[],nodes=new Set(),fx={},noise={sampleRate,duration:3}
 function param(min,max){
  const check=(v,t)=>assert(v>=min&&v<=max&&Number.isFinite(t))
  return {setValueAtTime:check,linearRampToValueAtTime:check,exponentialRampToValueAtTime:check}
 }
 function node(props){
  const o={...props,connect(dest){this.to=dest;return dest},disconnect(){assert(nodes.delete(this))}}
  nodes.add(o);return o
 }
 const hz=()=>param(1,sampleRate/2)
 function source(sampled){
  const s=node({frequency:hz(),start(t,offset){
   assert(t>=ctx.currentTime&&this.startAt===undefined)
   if(sampled)assert(this.buffer===noise&&offset>=0&&offset<noise.duration)
   this.startAt=t
  },stop(t){
   if(t===undefined){this.cancelled=true;return}
   assert(t>this.startAt&&t-ctx.currentTime<1.3)
   this.endAt=t
  }})
  sources.push(s);return s
 }
 const ctx={sampleRate,state:'running',currentTime:0,
  createGain:()=>node({gain:param(0,.25)}),createStereoPanner:()=>node({pan:param(-1,1)}),
  createBiquadFilter:()=>node({frequency:hz(),Q:{value:1}}),createBufferSource:()=>source(true),createOscillator:()=>source(false)}
 const sound=counterAudio({ctx,noise,fx})
 function advance(seconds){
  ctx.currentTime+=seconds
  for(const s of sources)if(s.endAt<=ctx.currentTime&&s.onended)s.onended()
 }
 function fire(action){
  const n=sources.length
  action()
  assert(sources.length>n)
  for(const s of sources.slice(n)){
   assert(s.endAt>s.startAt&&typeof s.onended==='function')
   let target=s
   for(let j=0;j<4&&target!==fx;j++)target=target.to
   assert.equal(target,fx)
  }
  const after=sources.length
  action();assert.equal(sources.length,after)
 }
 ctx.state='suspended';sound.take(0,0);sound.slide();assert.equal(sources.length,0)
 ctx.state='running'
 for(const i of ids){fire(()=>sound.take(i,i-1));advance(.46);assert.equal(nodes.size,0)}
 for(const i of ids){fire(()=>sound.coin(i));advance(.22)}
 for(const side of [-1,1]){fire(()=>sound.tap(side));advance(.36)}
 fire(sound.slide);advance(.44);fire(sound.visitor);advance(1.3)
 assert.equal(nodes.size,0)
 fire(sound.slide);fire(sound.visitor)
 const busy=sources.filter(s=>s.onended)
 assert(busy.some(s=>s.startAt>ctx.currentTime))
 sound.dispose();sound.dispose()
 assert(busy.every(s=>s.cancelled&&!s.onended))
 assert.equal(nodes.size,0)
 const n=sources.length
 advance(2);sound.take(1,0);sound.coin(0);sound.slide();sound.visitor()
 assert.equal(sources.length,n)
 console.log('03:17 mock audio, starts, stops and cleanup OK',sampleRate)
}
const silent=counterAudio(undefined)
silent.take(2,1);silent.coin(0);silent.slide();silent.visitor();silent.dispose()
