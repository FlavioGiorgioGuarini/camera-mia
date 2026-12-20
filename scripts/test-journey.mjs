import assert from 'node:assert/strict'
import {performance} from 'node:perf_hooks'
import {readVisit} from '../src/lib/crossing/chapters.ts'
import {recurrenceCopy} from '../src/lib/crossing/recurrence-copy.ts'
import {encounter,resumeDive} from '../src/lib/abyss-round.ts'
import {journal,beginJourney,park,advance,archive,chronicle,bosses,encounterEvent,resumeJourney,balance} from '../src/lib/crossing/journey.ts'
import {fixture,clearChapter,theatreWin} from './recurrence-dev.mjs'
const data=new Map()
let interrupt=''
globalThis.localStorage={getItem:k=>data.get(k)??null,setItem(k,v){
 if(interrupt===k)throw Error('Simulated quota')
 data.set(k,v)
}}
const start=performance.now()
const legacy={chapter:2,data:{area:'street',cups:3,garageUnlocked:true,bells:7}}
assert.deepEqual(readVisit(JSON.stringify(legacy)),legacy)
assert(!advance({chapter:9,data:theatreWin},0,[]))
assert(!beginJourney(true,[]))
const sizes=[]
let v=beginJourney(false,[1])
for(let i=0;i<12;i++){
 assert.equal(v.cycle,i)
 assert.equal(balance(i).extra,i?3:0)
 assert.equal(v.data,undefined)
 assert.deepEqual(archive().run.victories,[])
 assert(!beginJourney(true,[],v.journey))
 assert(!advance({...v,chapter:9,data:theatreWin},0,[]))
 assert(!advance({...v,preview:true},0,[]))
 let result
 for(let j=0;j<=9;j++){
  const original=v
  assert.equal(v.chapter,j)
  assert(park({...v,data:{narrativeKey:2,puzzle:'solved'}},3))
  assert.equal(resumeJourney().data.narrativeKey,2)
  if(j===2){
   assert(park({...v,data:legacy.data},0))
   assert.deepEqual(resumeJourney().data,legacy.data)
  }
  if(bosses[j]){
   assert(!advance(v,0,[]))
   assert(!encounterEvent(v,bosses[j][0],2))
   if(i)assert(!encounterEvent(v,bosses[j][0]))
   else assert(!encounterEvent(v,bosses[j][0],0))
  }
  result=clearChapter(v,true)
  assert(!advance(original,0,[]))
  assert(!park(original,7))
  v=resumeJourney()
 }
 assert.equal(v,undefined)
 assert.equal(result.ending,i<8?'meridian':'eternal')
 assert.equal(archive().profile.completed,i+1)
 assert.equal(archive().profile.seconds,(i+1)*630)
 assert.equal(archive().character.relics.length,Math.min(9,i+1))
 assert.equal(chronicle().forms.length,i?90:0)
 assert.equal(chronicle().defeated.length,i?30:0)
 assert.equal(result.reward,Math.round(100*balance(i).reward))
 sizes.push(Buffer.byteLength(data.get(journal)))
 if(i>=7)assert.deepEqual(balance(i),balance(7))
 if(i===2){
  const copy=data.get(journal)
  for(const k of [journal+'.backup',journal]){
   interrupt=k
   assert(!beginJourney(true,[],result.id))
   assert.equal(data.get(journal),copy)
  }
  interrupt=''
  data.set(journal,'truncated')
  assert.equal(archive().run.id,result.id)
 }
 assert(!beginJourney(true,[],'stale'))
 v=beginJourney(true,[1],result.id)
 assert(v&&!beginJourney(true,[],result.id))
}
const sample=fixture(8,9,theatreWin,bosses[9])
data.set(journal,sample[journal])
assert.equal(advance(resumeJourney(),0,[]).ending,'singularity')
assert.deepEqual(resumeDive(archive().run),{visit:undefined,form:0})
for(const cycle of [0,1,7,8,12]){
 const state=fixture(cycle,0,undefined,[],true)
 for(const [key,value] of Object.entries(state))data.set(key,value)
 clearChapter(resumeJourney())
 if(cycle>1)assert(chronicle().defeated.includes('fishing:0'))
 const pre=resumeDive(archive().run)
 assert.equal(pre.form,0,'older discoveries must not skip the first battle')
 clearChapter(resumeJourney())
 const v=resumeJourney()
 assert(park({...v,data:legacy.data},0))
 const {visit}=resumeDive(archive().run)
 assert.equal(visit.journey,pre.visit.journey)
 assert.equal(visit.chapter,2)
 assert(!encounterEvent(pre.visit,'fishing:0',0))
 if(!cycle){
  assert(!encounterEvent(visit,'fishing:0',0));continue
 }
 for(let form=1;form<=3;form++){
  assert(encounterEvent(visit,'fishing:0',form-1))
  assert(!encounterEvent(visit,'fishing:0',form-1))
  const entry=resumeDive(archive().run)
  assert.equal(entry.form,form)
  assert.deepEqual(resumeJourney().data,legacy.data)
  for(const reduced of [true,false]){
   const game=encounter(reduced,cycle,entry.form)
   game.rejoin()
   assert.equal(game.status(),'intro')
   assert(!game.shoot()&&!game.dodge(1)&&!game.strike(true))
   for(let f=0;f<112;f++)game.step(1/30)
   assert.equal(game.status(),'fight')
   assert.equal(game.data.form,form)
   assert.equal(game.data.hull,100)
   assert.equal(game.data.health,100)
  }
 }
 const before=archive().profile.wins
 assert(encounterEvent(visit,'fishing:0'))
 assert.equal(resumeDive(archive().run).form,0)
 assert(!encounterEvent(visit,'fishing:0'))
 assert.equal(archive().profile.wins,before+1)
}
console.log('PASS · changing chapter during preload, 24 interrupted dives, fresh replay, unchanged campaign save')
for(const i of [0,1,7,8,212]){
 const game=encounter(false,i)
 game.skip()
 for(let n=0;n<=(i?3:0);n++){
  assert.equal(game.data.form,n)
  assert.equal(game.status(),'fight')
  for(let k=0;k<32&&game.status()==='fight';k++)game.strike(true)
  if(i&&n<3){
   assert.equal(game.status(),'intro');game.skip()
   assert(!game.strike(true))
   for(let j=0;j<74;j++)game.step(.05)
  }
 }
 assert.equal(game.status(),'win')
}
for(const lang of 'it en ar es fr he ja ko pl pt-BR ru sw uk zh-Hans'.split(' ')){
 const copy=recurrenceCopy(lang)
 assert(Object.values(copy).every(Boolean))
 if(lang!=='en')assert.notEqual(copy.begin,recurrenceCopy('en').begin)
}
console.log('PASS · 120 ordered chapters, 12 campaigns, both endings, interruption, recovery, secrets, 14 locales, cap, fishing. Max bytes',Math.max(...sizes),'ms',Math.round(performance.now()-start))

const {lastStand}=await import('../src/lib/crossing/last-stand.ts')
const {Group}=await import('three')
const {recital}=await import('../src/lib/crossing/recitals.ts')
const names=[...Object.values(bosses).flat(),'fishing:0'].flatMap(id=>[0,1,2].map(n=>recital(id,n)))
assert(names.every(Boolean));assert.equal(new Set(names).size,90)
for(const kind of ['forest','rome'])for(const cycle of [1,2,4,7,8,212])for(const resume of [0,1,2]){
 const anchor=new Group(),seen=[],saved=[],wins=[]
 let cue='',done=false,frame=0
 const w={cycle,hp:1200,mild:cycle%2===0,touch:cycle===4,reduced:cycle===2,
  sound(){},music(){},hud:(_,line)=>cue=line,
  form:(_,n)=>seen.push(n),victory:key=>wins.push(key),hurt:()=>assert.fail('unavoidable hit')}
 const duel=lastStand(w,kind,anchor,resume,()=>{},n=>saved.push(n))
 while(!done&&frame++<3600){
  done=duel.tick({dt:1/30,time:frame/30,right:cue.includes('→')?1:cue.includes('←')?-1:0,pressed:cue.includes('◈')&&frame%5===0})
  assert.equal(wins.length,Number(done))
 }
 assert(done);assert.deepEqual(wins,[kind+':0'])
 assert.deepEqual(seen,[0,1,2].slice(resume));assert.deepEqual(saved,seen)
 duel.dispose();assert.equal(anchor.children.length,0)
}
console.log('PASS · 36 pursuit replays, 90 unique names, late unlock, safe inputs, disposal')
