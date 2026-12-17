import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {readFileSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {seaDubs} from '../src/lib/crossing/sea-dubs.ts'
import {flightTake,voicePlan,voicedSpans} from '../src/lib/crossing/dialogue-mix.ts'
import takes from '../src/lib/crossing/takes.json' with {type:'json'}

for(const lang of ['it','en','fr','pt-BR','es','ja','zh-Hans','ar','he','ko','sw','pl','ru','uk']){
 const recorded=Object.hasOwn(takes,lang)
 for(let chapter=0;chapter<=8;chapter++){
  const file=flightTake(chapter,lang)
  if(chapter===4&&(recorded||['ja','ko','zh-Hans','ru'].includes(lang))){
   assert.equal(file,'plea-'+lang)
   const size=statSync('public/crossing/'+file+'.mp3').size
   assert(size>30000&&size<90000)
  }else assert.equal(file,undefined)
  const plan=voicePlan(chapter,lang,recorded)
  if(chapter===0&&seaDubs[lang]){
   const bytes=readFileSync('public/crossing/'+plan.bank+'.mp3')
   assert.equal(plan.bank,'dub/sea-'+lang+'-'+createHash('sha256').update(bytes).digest('hex').slice(0,10))
  }else if(!recorded)assert.deepEqual(plan,chapter===6?{bank:'alien-voice'}:{})
  if(recorded&&[4,6,7,8].includes(chapter))assert.equal(plan.bank,'voice-'+lang)
  if(recorded&&chapter===0&&!seaDubs[lang])assert.equal(plan.bank,lang==='en'?'guide':'guide-'+lang)
  if(chapter===6&&recorded)assert.equal(plan.duet,'duet-'+lang)
  for(const name of Object.values(plan))if(name)assert(statSync('public/crossing/'+name+'.mp3').size>10000)
 }
}
for(const rate of [24000,44100,48000]){
 const samples=new Float32Array(rate*5)
 assert.deepEqual(voicedSpans(samples,rate,0,5),[])
 samples.fill(.1,rate,rate*1.3);samples.fill(.1,rate*1.5,rate*1.8)
 samples.fill(.2,rate*3,rate*4)
 const [first,second,...other]=voicedSpans(samples,rate,0,5)
 assert(first.start>.9&&first.start<1&&first.end>=1.8)
 assert(second.start>2.9&&second.end<=4.04&&!other.length)
 assert.deepEqual(voicedSpans(samples,rate,2,.8),[])
 const part=voicedSpans(samples,rate,3.55,.15)
 assert(part.length===1&&part[0].start===0&&Math.abs(part[0].end-.15)<.00001)
}
console.log('PASS · dialogue routing in 14 languages, alien isolation, phrase gaps and resumed speech')
