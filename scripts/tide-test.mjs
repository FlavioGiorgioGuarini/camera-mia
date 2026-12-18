import assert from 'node:assert/strict'
import {existsSync} from 'node:fs'
const root=existsSync(new URL('./tide-state.ts',import.meta.url))?'./':'../src/lib/crossing/'
const {crossing,calls,lanes,gateDistance,mark,readMark,printShift,instant,choices,bindery}=await import(root+'tide-state.ts')
const {tideText,tideCaption}=await import(root+'tide-copy.ts')
for(const lang of ['it','en','fr','es','ja','uk','ru','pl','pt-BR','ar','he','zh-Hans','ko','sw']){
 const {titles,water,press,objects,lines}=tideText(lang)
 assert.deepEqual([titles.length,water.length,press.length,objects.length,lines.length],[3,5,6,11,4])
 for(const group of [titles,water,press,objects,lines])assert(group.every(v=>v.trim()))
 for(let i=0;i<4;i++)assert.equal(tideCaption(lang,'ada.'+(i+1)),lines[i])
 assert.equal(tideCaption(lang,'ada.5'),undefined)
}
for(const bad of [{chapter:9,v:1,index:3},null,'',{}, {chapter:10,v:1,index:5.5},{chapter:10,v:1,index:-1}]){
 assert.equal(readMark(bad,10,5),0)
}
for(const hz of [20,30,60,120])for(const assist of [true,false]){
 const dt=1/hz
 let voyage=crossing()
 for(let n=0;n<5;n++){
  const {s,step}=voyage
  assert.equal(s.count,n)
  const replies=[]
  for(let f=0;f<hz*6;f++)step(dt,0,1,false,assist)
  assert(s.z<gateDistance(n))
  for(let f=0;f<hz*6;f++){
   const r=step(dt,0,0,!f,assist)
   if(r.reply>=0)replies.push(r.reply)
  }
  assert.deepEqual(replies,calls[n])
  for(let f=0;f<hz*10&&s.count===n;f++){
   const dx=lanes[replies[4]]-s.x
   step(dt,dx,1,false,assist)
  }
  assert.equal(s.count,n+1)
  voyage=crossing(mark(10,s.count))
 }
 assert.equal(voyage.s.count,5)
 const {s,step}=printShift()
 for(let f=0;f<hz*50&&s.count<4;f++){
  const on=instant(s.count)===s.clock
  step(dt,true,!on||Math.abs(s.phase-.5)<.055,assist)
  assert.equal(printShift(mark(11,s.count)).s.count,s.count)
 }
 assert.equal(s.count,4)
 const wrong=printShift()
 assert.equal(wrong.step(.02,true,true,assist).outcome,'miss')
 assert.equal(wrong.s.count,0)
}
const book=bindery()
for(let n=0;n<3;n++)for(const tool of [false,true]){
 const order=choices[2*n+Number(tool)]
 assert.equal(book.choose(-2),'none')
 assert.equal(book.choose(order.indexOf((n+1)%3)),'miss')
 assert.equal(book.choose(order.indexOf(n)),tool?'lift':'tool')
 assert.equal(bindery(mark(12,book.s.count)).s.count,book.s.count)
}
assert.equal(book.s.count,3)
assert.equal(book.choose(1),'none')
console.log('PASS · X–XII, 14 languages, full progress, both assistance settings, 20/30/60/120 Hz, wrong inputs and checkpoint restore')
