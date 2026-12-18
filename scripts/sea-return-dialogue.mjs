// Run from the project root. Add --pcm for the optional local MP3 check.
import assert from 'node:assert/strict'
import {execFileSync} from 'node:child_process'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import {resolve} from 'node:path'
import {pathToFileURL} from 'node:url'

// Load just the dialogue controllers, without starting a renderer or a device.
const files='src/lib/crossing/'
const moduleAt=name=>import(pathToFileURL(resolve(files+name+'.ts')).href)
const {seaDubs}=await moduleAt('sea-dubs')
const {chapterDub}=await moduleAt('dub-cast')
const dialogue=JSON.parse(readFileSync(files+'dialogue.json','utf8'))
function controller(file,name){
 const src=readFileSync(new URL('../'+files+file+'.ts',import.meta.url),'utf8')
 const start=src.indexOf('function '+name+'('),end=src.indexOf('\n}',start)
 assert(start>=0&&end>start)
 const body=stripTypeScriptTypes(src.slice(start,end+2))
 return Function('dialogue','limit',body+'\nreturn '+name)(dialogue,(x,a,b)=>Math.max(a,Math.min(x,b)))
}
const ferrySpeech=controller('sea','ferrySpeech')
const earthRepair=controller('return','earthRepair')

for(const lang of Object.keys(seaDubs)){
 const length=chapterDub(7,lang).lines.home[1]
 for(const rate of [24,60,120]){
  const calls=[],dt=1/rate
  const repair=earthRepair({audio:{takeLength:key=>key==='home'?length:undefined},line:key=>calls.push(key)})
  let age=0,charge=0
  for(let i=0;i<rate*8&&charge<1;i++){
   age+=dt
   charge=repair({dt,use:true},age,charge,i===0)
   if(age<length+.12)assert(charge<1,lang)
  }
  assert.equal(charge,1)
  assert(age>=length+.12&&age<=length+.12+2.01*dt,lang)
  assert.deepEqual(calls,['home'])
 }
}
for(const mode of ['unavailable','late','skip']){
 const calls=[]
 const repair=earthRepair({audio:{takeLength:()=>mode==='unavailable'?undefined:4},line:k=>calls.push(k)})
 const delay=mode==='late'?300:0,dt=1/60
 let charge=0
 for(let i=0;i<delay+108&&charge<1;i++){
  charge=repair({dt,use:i>=delay,skip:i===12&&mode==='skip'},(i+1)*dt,charge,i===0)
  if(i<delay+95)assert(charge<1,mode)
 }
 assert.equal(charge,1,mode)
 assert.deepEqual(calls,mode==='skip'?['home','']:['home'])
}
const messages=[]
let power=0
const talk=ferrySpeech({say:t=>messages.push(t),audio:{vocalPower:()=>power}},['A','B'])
const [,end]=dialogue[0]
talk(end-.1)
assert.equal(talk(end),undefined)
assert.deepEqual(messages,['CODEX  /  A',''])
power=.7
assert.equal(talk(end+.08),undefined) // Silence has closed this line.
talk(dialogue[1][0])
assert.equal(talk(dialogue[1][1]+.1),undefined) // Player never moves the guide's mouth.
assert.equal(messages.at(-1),'B')
talk(dialogue[1][1]+.5)
assert.equal(messages.at(-1),'')
talk(dialogue[2][0])
assert.equal(talk(dialogue[2][1]+.22),power)
assert.equal(talk(dialogue[2][1]+.39),undefined)
assert.equal(messages.filter(Boolean).length,3)
console.log('PASS · chapter VII held input, late start, skip, missing audio and prologue speaker isolation')

if(process.argv.includes('--pcm')){
 const {intensity}=await moduleAt('performance')
 const rate=24000
 let tails=0
 for(const [lang,bank] of Object.entries(seaDubs)){
  const bytes=execFileSync('ffmpeg',['-v','error','-threads','1','-i','public/crossing/'+bank+'.mp3',
   '-ac','1','-ar',String(rate),'-f','f32le','pipe:1'],{maxBuffer:12e6})
  const pcm=new Float32Array(bytes.buffer,bytes.byteOffset,bytes.byteLength/4)
  const buffer={sampleRate:rate,getChannelData:()=>pcm}
  let t=0,text='',count=0
  const meter=ferrySpeech({say:v=>{text=v;if(v)count++},audio:{vocalPower:()=>intensity(buffer,t)}})
  for(const [start,end,role] of dialogue){
   t=start+.01;meter(t)
   let active=false
   for(let ms=0;ms<=400;ms+=10){
    t=end+ms/1000
    const level=meter(t)
    if(role!=='guide')assert.equal(level,undefined)
    let power=0
    const at=Math.round(t*rate),step=rate/100
    for(let i=at;i<at+step;i++)power+=pcm[i]**2
    if(power/step<.00014)continue
    active=true
    assert(text,lang+' caption cut at '+t)
    if(role==='guide')assert(level>0,lang+' mouth cut at '+t)
   }
   if(active)tails++
   assert.equal(text,'')
  }
  assert.equal(count,dialogue.length,lang)
 }
 console.log('PASS · '+Object.keys(seaDubs).length+' recorded languages, '+tails+' measured phrase endings beyond subtitle marks')
}
