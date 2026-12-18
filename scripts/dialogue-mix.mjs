import assert from 'node:assert/strict'
import {readFileSync,statSync} from 'node:fs'
import {createHash} from 'node:crypto'
import {chapterDub} from '../src/lib/crossing/dub-cast.ts'
import {newCaption} from '../src/lib/crossing/dub-captions.ts'
import {seaDubs} from '../src/lib/crossing/sea-dubs.ts'
import {dialogueMix,peakGuard,phraseGain,scoreLevel,flightTake,voicePlan,voicedSpans} from '../src/lib/crossing/dialogue-mix.ts'
import takes from '../src/lib/crossing/takes.json' with {type:'json'}

const retired=[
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
 for(const [i,lines] of retired.entries()){
  assert.equal(chapterDub(i+10,lang),undefined)
  assert.deepEqual(voicePlan(i+10,lang,recorded),{})
  for(const key of lines)assert.equal(newCaption(lang,key),undefined)
 }
 for(let chapter=0;chapter<=9;chapter++){
  const file=flightTake(chapter,lang)
  const cast=chapterDub(chapter,lang)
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
   if(chapter===9)assert.deepEqual(Object.keys(cast.lines),play)
   let previousEnd=0
   for(const [key,[at,duration]] of Object.entries(cast.lines)){
    assert(Number.isFinite(at)&&Number.isFinite(duration)&&at>=0&&duration>0)
    if(chapter===9){
     assert(at>=previousEnd,cast.bank+' overlapping '+key)
     previousEnd=at+duration
    }
    const caption=newCaption(lang,key)
    if(chapter===9)assert(caption?.trim(),key)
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
 assert(phraseGain(first)>1.5&&phraseGain(first)<1.8)
 assert.equal(phraseGain(second),1)
 assert.deepEqual(voicedSpans(samples,rate,2,.8),[])
 const part=voicedSpans(samples,rate,3.55,.15)
 assert(part.length===1&&part[0].start===0&&Math.abs(part[0].end-.15)<.00001)
}
// The last exchange straddles the change of score. A late decode must
// not raise the previous track while the guide is speaking.
assert.equal(scoreLevel('wave',0),scoreLevel('sea',0))
assert(scoreLevel('wave',1)<scoreLevel('sea',0))
assert.equal(scoreLevel('rave',0),.84)
function node(){
 const events=[]
 const param={events,cancelScheduledValues(t){while(events.length&&events.at(-1).t>=t)events.pop()},
  setTargetAtTime(value,t){events.push({value,t})}}
 return {connect:next=>next,frequency:{},gain:param,pan:param,Q:{},threshold:{},knee:{},ratio:{},attack:{},release:{}}
}
const ctx={currentTime:0,createGain:node,createStereoPanner:node,createDynamicsCompressor:node,createBiquadFilter:node}
const curve=peakGuard({...ctx,createWaveShaper:node},node()).curve
assert(curve.every((y,i)=>Math.abs(y)<.95&&(!i||y>=curve[i-1])))
assert.equal(curve[2048],0)
assert.equal(curve[2560],.5)
const mix=dialogueMix(ctx,node())
const pcm=new Float32Array(72000)
for(const at of [2,28,37,68])pcm.fill(.11,at*1000,(at+2)*1000)
const clip={getChannelData:()=>pcm,sampleRate:1000}
mix.play(clip,0,72)
for(const at of [2,28,37,68]){
 for(const channel of [mix.music,mix.effects]){
  const events=channel.gain.events
  assert(events.findLast(e=>e.t<=at).value<=.4)
  assert(events.findLast(e=>e.t<=at+2).value<=.4)
  assert.equal(events.findLast(e=>e.t<=at+2.5).value,1)
 }
}
ctx.currentTime=28.7
mix.reset()
for(const channel of [mix.music,mix.effects,mix.input])assert.deepEqual(channel.gain.events.at(-1),{value:1,t:28.7})
mix.play(clip,28.7,43.3)
assert(mix.music.gain.events.findLast(e=>e.t<=28.7).value<.25)
mix.speech()
for(const channel of [mix.music,mix.effects]){
 assert(channel.gain.events.at(-1).value<=.4)
 assert.equal(channel.gain.events.at(-1).t,28.7)
}
// A cast line in the middle of a bank, with a much quieter last word
// and a soft consonant below the speech detector. Ignore adjacent takes.
for(const sampleRate of [24000,44100,48000]){
 const data=new Float32Array(sampleRate*4).fill(.35)
 data.fill(.18,sampleRate,2*sampleRate)
 data.fill(.05,2*sampleRate,Math.round(2.4*sampleRate))
 data.fill(.008,Math.round(2.4*sampleRate),Math.round(2.56*sampleRate))
 data.fill(0,Math.round(2.56*sampleRate),3*sampleRate)
 const sample={getChannelData:()=>data,sampleRate}
 const mixer=dialogueMix({...ctx,currentTime:0},node())
 const target=(node,t)=>node.gain.events.findLast(e=>e.t<=t).value
 mixer.play(sample,1,2)
 const head=target(mixer.input,.7),tail=target(mixer.input,1.3)
 assert(tail>head*1.5&&tail<=head*1.58)
 assert.equal(target(mixer.input,1.55),tail)
 for(const channel of [mixer.music,mixer.effects]){
  assert(target(channel,1.55)<.4)
  assert.equal(target(channel,1.8),1)
 }
 mixer.play(sample,2.25,.75,'reply',1)
 assert.equal(target(mixer.input,0),tail)
 assert.equal(target(mixer.input,.3),tail)
 mixer.reset()
 assert.equal(target(mixer.input,.3),1)
}
console.log('PASS · dialogue routing in 14 languages, alien isolation, levelled endings, phrase gaps and resumed speech')
