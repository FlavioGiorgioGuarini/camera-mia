import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {chapterDub} from '../src/lib/crossing/dub-cast.ts'
import {newCaption} from '../src/lib/crossing/dub-captions.ts'
import {seaDubs} from '../src/lib/crossing/sea-dubs.ts'
import {flightTake,voicePlan,voicedSpans} from '../src/lib/crossing/dialogue-mix.ts'
import takes from '../src/lib/crossing/takes.json' with {type:'json'}

const finale=[
 ['tide.roof'],['tide.dawn'],['ada.1','ada.2','ada.3','ada.4'],['echo.current'],
 ['echo.hour'],['echo.masks'],['filo.portal'],['filo.alone','filo.together']
]

for(const lang of ['it','en','fr','pt-BR','es','ja','zh-Hans','ar','he','ko','sw','pl','ru','uk']){
 const added=['satnav','fault','legion','bass','stare','ticket','name','hours','here','margin','erasure']
 const play=Array.from({length:10},(_,i)=>'theatre.'+String(i+1).padStart(2,'0'))
 for(const key of added)assert(newCaption(lang,key)?.trim(),lang+' '+key)
 for(const key of play)assert(newCaption(lang,key)?.includes(' · '),lang+' '+key)
 for(const bad of ['tongue','theatre.00','theatre.11','theatre.01x','constructor'])assert.equal(newCaption(lang,bad),undefined)
 const recorded=Object.hasOwn(takes,lang)
 for(let chapter=0;chapter<=17;chapter++){
  const file=flightTake(chapter,lang)
  const cast=chapterDub(chapter,lang)
  if(chapter>=10&&['it','en','es'].includes(lang))assert(cast,lang+' missing chapter '+chapter)
  if(cast){
   const plan=voicePlan(chapter,lang,recorded)
   assert.equal(file,undefined)
   assert.equal(plan.bank,cast.bank)
   assert(!plan.duet)
   if(chapter===6){
    assert.equal(plan.martian,'alien-voice')
    assert(statSync('public/crossing/alien-voice.mp3').size>10000)
    for(const key of ['first','afterFirst','second','afterSecond'])assert(cast.lines[key],lang+' '+key)
   }
   if(chapter===9)for(const key of play)assert(cast.lines[key],lang+' '+key)
   const data=readFileSync('public/crossing/'+cast.bank+'.mp3')
   assert(data.length>1000)
   assert.equal(cast.bank,'dub/cast-'+chapter+'-'+lang+'-'+createHash('sha256').update(data).digest('hex').slice(0,10))
   if(chapter>=10)assert.deepEqual(Object.keys(cast.lines),finale[chapter-10])
   let previousEnd=0
   for(const [key,[at,duration]] of Object.entries(cast.lines)){
    assert(Number.isFinite(at)&&Number.isFinite(duration)&&at>=0&&duration>0)
    if(chapter>=10){
     assert(at>=previousEnd,cast.bank+' overlapping '+key)
     previousEnd=at+duration
    }
    const caption=newCaption(lang,key)
    if(chapter>=10)assert(caption?.trim(),key)
    if(caption!==undefined)assert(caption.trim().length)
   }
   continue
  }
  if(chapter===4&&(recorded||['ja','ko','zh-Hans','ar','he','sw','pl','ru'].includes(lang))){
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
