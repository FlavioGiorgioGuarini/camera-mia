import assert from 'node:assert/strict'
import {sampling} from '../src/lib/crossing/quality.ts'

for(const compact of [false,true])for(const room of [false,true]){
 for(const [w,h] of [[390,780],[1280,720],[3840,2160]]){
  const area=w*h
  for(const ms of [100,249,250,450,1000]){
   const c=sampling(compact,room)
   const start=c.resize(w,h,3,'cinematic')
   for(const time of [ms,16,16,16,16,16,16,16])assert.equal(c.sample(time),start)
   for(let i=0;i<120;i++)assert.equal(c.sample(1000/30),start)
   let r
   for(let i=0;i<5;i++)r=c.sample(ms)
   assert(r<start,'persistent stall at '+ms)
   for(let i=0;i<220;i++)r=c.sample(ms)
   assert(r*r*area>=Math.min((room?.65:.7)**2*area,compact?360000:840000)-1)
   assert.equal(c.resize(h,w,3,'cinematic'),r)
   for(let i=0;i<4600;i++)r=c.sample(1000/60)
   assert(r>=start)
   assert(r*r*area<=(compact?(room?1800000:2200000):8294400)+1)
  }
  const s=sampling(compact,room)
  const initial=s.resize(w,h,2,'auto')
  for(let i=0;i<120;i++)assert.equal(s.sample(1000/30),initial)
  let result
  for(let i=0;i<70;i++)result=s.sample(45)
  assert(result<initial,'adaptive budget at '+w)
 }
}
console.log('PASS · frame stalls and recovery, stable 30 Hz, auto at 4K, room and campaign')
