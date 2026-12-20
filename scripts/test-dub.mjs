// Run from the repository root with Node 24+. Read-only WebAudio fixture, no network or device.
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'

const base='src/lib/crossing/'
const fixture={
 './dub-cast':`
  export const chapterDub=(n,l)=>globalThis.packs.get(n+'-'+l)`,
 './dub-captions':'export const newCaption=(l,k)=>globalThis.captions[k]',
 '../audio':'export const gameContext=()=>globalThis.ctx',
 '../catalog':"export const base='/'",
 './local-voice':'export const localVoiceFor=async()=>{globalThis.synthCalls++;return undefined}',
 './takes.json':'export default '+readFileSync(base+'takes.json','utf8')
}
function url(name){
 const key=name.replace(/\.ts$/,'')
 const ts=fixture[key]??readFileSync(base+key+'.ts','utf8')
 const code=stripTypeScriptTypes(ts).replace(/from '([^']+)'/g,(_,s)=>'from '+JSON.stringify(url(s)))
 return 'data:text/javascript;base64,'+Buffer.from(code).toString('base64')
}
const packs=globalThis.packs=new Map()
const requests=[],played=[],failed=new Set(),held=new Map()
globalThis.captions={reply:'nuova risposta',first:'nuova domanda',third:'nuova terza frase',newKey:'chiave aggiunta'}
globalThis.synthCalls=0
let delay
globalThis.fetch=async(path,{signal}={})=>{
 requests.push(path)
 if(held.has(path))await new Promise(resolve=>held.set(path,{resolve,signal}))
 if(path.includes('slow'))await new Promise(r=>delay=r)
 const face=path.includes('/faces/')
 return {ok:!failed.has(path),arrayBuffer:async()=>path,json:async()=>face?JSON.parse(readFileSync('public'+path,'utf8')):{}}
}
const param=()=>({value:0,events:[],setTargetAtTime(x,t){this.events.push({x,t});this.value=x},
 setValueAtTime(x){this.value=x},cancelScheduledValues(t){this.events=this.events.filter(e=>e.t<t)}})
const node=()=>({connect(n){this.next=n;return n},disconnect(){},gain:param(),pan:param(),frequency:param(),Q:param(),
 threshold:param(),knee:param(),attack:param(),release:param(),ratio:param()})
const silent=new Float32Array(40000)
silent.fill(.25)
silent.fill(.05,3000,3400) // Softer final word in reply.
const ctx=globalThis.ctx={currentTime:0,sampleRate:1000,createGain:node,createWaveShaper:node,createStereoPanner:node,createDynamicsCompressor:node,
 createBiquadFilter:node,destination:node(),createBuffer:()=>({getChannelData:()=>new Float32Array(100)}),
 createBufferSource:()=>({...node(),start(t,at){this.at=at;played.push(this)},stop(t){this.until=t??ctx.currentTime}}),
 decodeAudioData:async path=>({path,duration:path.includes('alien-voice')?3.762:path.includes('plea')?3.43:40,
  numberOfChannels:1,sampleRate:1000,length:40000,getChannelData:()=>silent})}
const close=(a,b)=>assert(Math.abs(a-b)<.00001,a+' != '+b)
const last=()=>played.at(-1)
const pack={bank:'dub/cast-6-it-fixture',lines:{reply:[2,1.4],first:[4,2],second:[6,1.8],afterFirst:[8,2],afterSecond:[10,1.6],newKey:[12,1],mach10:[13,.97]}}
packs.set('6-it',pack);packs.set('6-he',pack)
const {orchestra}=await import(url('./sound'))
const {faceTime}=await import(url('./dialogue-mix'))
close(faceTime(.5,2,3.75),937.5)
close(faceTime(.5,2),500)
for(const lang of ['it','he']){
 const o=orchestra(lang)
 await o.narration(6)
 assert.equal(o.audio.takeLength('reply'),1.4)
 assert.equal(o.audio.takeLength('constructor'),undefined)
 assert.equal(o.audio.takeLength('ada.1'),undefined)
 o.levels(1,true);o.resume()
 assert(o.line('tongue').includes('Orá'))
 assert.equal(last().buffer.path,'/crossing/alien-voice.mp3')
 assert.equal(o.line('reply'),'nuova risposta')
 assert.equal(last().buffer.path,'/crossing/'+pack.bank+'.mp3')
 close(last().at,2)
 const voiceLevel=seconds=>last().next.next.gain.events.findLast(e=>e.t<=ctx.currentTime+seconds).x
 const tail=voiceLevel(1.25)
 assert(tail>voiceLevel(.5))
 ctx.currentTime+=.34
 if(lang==='it')assert(o.audio.face('visitor'))
 o.pause()
 ctx.currentTime+=12
 o.resume()
 close(last().at,2.34)
 close(last().until-ctx.currentTime,1.06)
 close(voiceLevel(.91),tail)
 o.levels(1,true,true)
 assert.equal(last().next.gain.value,0)
 close(voiceLevel(.91),1)
 ctx.currentTime+=.91
 o.levels(1,true,false)
 assert.equal(last().next.gain.value,1)
 close(voiceLevel(0),tail)
 ctx.currentTime+=1.3
 const before=played.length
 o.pause();o.resume()
 assert.equal(played.length,before)
 assert.equal(o.line('first'),'nuova domanda')
 close(last().at,4)
 for(const key of ['afterFirst','second','afterSecond','newKey','mach10']){
  o.line(key);close(last().at,pack.lines[key][0])
 }
 const atEnd=played.length
 assert.equal(o.line('third'),'nuova terza frase')
 assert.equal(played.length,atEnd)
 o.line('');o.pause();o.resume()
 assert.equal(played.length,atEnd)
 o.clear()
 await o.narration(6);o.resume()
 o.line('reply');close(last().at,2)
 o.dispose()
}
assert(!requests.some(r=>/\/(voice-|duet-)/.test(r)))
assert.equal(globalThis.synthCalls,0)
const o=orchestra('it')
const bank='dub/cast-1-it-unavailable'
packs.set('1-it',{bank,lines:{first:[0,1.6]}})
failed.add('/crossing/'+bank+'.mp3')
await o.narration(1)
assert.equal(o.audio.takeLength('first'),undefined)
o.levels(1,true);o.resume()
const prev=played.length
assert.equal(o.line('first'),'nuova domanda');assert.equal(played.length,prev)
assert.equal(globalThis.synthCalls,0)
assert(o.unavailable())
failed.clear()
ctx.currentTime+=.41
await o.retryVoice()
assert(!o.unavailable())
close(last().at,.41)
close(last().until-ctx.currentTime,1.19)
o.clear()
// A delayed theatre bank must follow the latest speaker and respect pause.
const theatre='dub/cast-9-it-slow'
packs.set('9-it',{bank:theatre,lines:{first:[2,2],reply:[7,3]}})
const waitingIX=o.narration(9)
o.resume();o.line('first')
assert.equal(o.audio.linePower('first'),undefined)
assert.equal(o.audio.lineTimbre('first'),0)
ctx.currentTime+=.8
o.line('reply',.15)
ctx.currentTime+=.34
o.pause()
const paused=played.length
ctx.currentTime+=10
delay();await waitingIX
assert.equal(played.length,paused)
o.resume()
close(last().at,7.49)
close(last().until-ctx.currentTime,2.51)
assert.equal(o.audio.linePower('first'),0)
assert.equal(o.audio.lineTimbre('first'),0)
assert.equal(o.audio.linePower('reply'),1)
silent.fill(0,7350,7580)
assert.equal(o.audio.linePower('reply'),0)
silent.fill(.25,7350,7580)
o.pause()
assert.equal(o.audio.lineTimbre('reply'),0)
assert.equal(o.audio.linePower('reply'),0)
o.resume()
assert.equal(o.audio.linePower('reply'),1)
ctx.currentTime+=2.52
assert.equal(o.audio.linePower('reply'),0)
o.clear()
packs.set('7-it',{bank:'dub/cast-7-it-slow',lines:{save:[2,2]}})
const waiting=o.narration(7);o.clear()
const noVoice=requests.length,noLine=played.length
await o.narration(4)
delay();await waiting
o.resume()
assert.equal(o.line('alone'),'')
assert.equal(o.audio.takeLength(),undefined)
o.clear()
// Legacy language packs cannot revive the old speech during the escape.
packs.set('4-it',{bank:'dub/cast-4-it-new',lines:{alone:[1.2,2.99]}})
await o.narration(4);o.resume()
assert.equal(o.line('alone'),'')
assert.equal(requests.length,noVoice)
assert.equal(played.length,noLine)
o.clear()
packs.set('12-it',{bank:'dub/cast-12-it-test',lines:{'ada.1':[.16,7.4],'ada.2':[8,4.2],'ada.3':[39,5]}})
await o.narration(12);o.resume()
close(o.audio.takeLength('ada.1'),7.4)
close(o.audio.takeLength('ada.2'),4.2)
assert.equal(o.audio.takeLength('ada.3'),undefined)
o.line('ada.2')
close(last().at,8)
ctx.currentTime+=1.2;o.pause();ctx.currentTime+=30;o.resume()
close(last().at,9.2)
close(last().until-ctx.currentTime,3)
o.clear()
assert.equal(o.audio.takeLength('ada.2'),undefined)
await o.narration(0);o.resume();o.speak(2.5)
assert.match(last().buffer.path,/\/dub\/sea-it-/);close(last().at,2.5)
o.clear()
globalThis.captions['theatre.01']='Flavio · Maestro!'
packs.set('9-it',{bank:'dub/cast-9-it-fixture',lines:{'theatre.01':[4,5]}})
await o.narration(9);o.resume()
assert.equal(o.line('theatre.01',1.25),'Flavio · Maestro!')
close(last().at,5.25)
ctx.currentTime+=.25
o.pause();ctx.currentTime+=12;o.resume()
close(last().at,5.5);close(last().until-ctx.currentTime,3.5)
const beforeEnd=played.length
assert.equal(o.line('theatre.01',7),'Flavio · Maestro!')
assert.equal(played.length,beforeEnd)
o.line('theatre.01');o.line('');o.pause();o.resume()
assert.equal(played.length,beforeEnd+1)
o.clear()
const requestsBefore=requests.length
globalThis.captions.stare='Guardano!'
await o.narration(3);o.resume()
assert.equal(o.line('stare'),'Guardano!')
assert.equal(requests.length,requestsBefore)
o.dispose()

// Neither the Rome witness nor the two Mars guests should hold the first
// frame hostage. Stall real request paths independently of the cast bank.
const settle=()=>new Promise(resolve=>setImmediate(resolve))
// Stall the same bank on first arrival and on a voiced checkpoint.
// When it arrives mid-line the take must join at its live position.
for(const wait of [false,true]){
 const test=orchestra('it')
 const name='dub/cast-9-it-overture',path='/crossing/'+name+'.mp3'
 packs.set('9-it',{bank:name,lines:{first:[2,2]}})
 held.set(path,null)
 const ready=test.narration(9,wait)
 assert.equal(await Promise.race([ready.then(()=>true),settle().then(()=>false)]),!wait)
 assert(held.get(path),'cast was never requested')
 test.levels(1,true);test.resume();test.line('first')
 ctx.currentTime+=.43
 held.get(path).resolve()
 await ready;await settle()
 close(last().at,2.43)
 assert.equal(last().buffer.path,path)
 held.delete(path)
 test.dispose()
}
for(const [chapter,id,path] of [[2,'witness','/crossing/garage/giudizio.mp3'],[6,'guest1','/guest/take1.mp3']]){
 const test=orchestra('it')
 if(chapter===2)packs.set('2-it',{bank:'dub/cast-2-it-test',lines:{reply:[2,1.4]}})
 held.set(path,null)
 const ready=test.narration(chapter)
 assert.equal(await Promise.race([ready.then(()=>true),settle().then(()=>false)]),true,
  'Guest audio blocked chapter '+chapter)
 test.levels(1,true);test.resume()
 const before=played.length
 assert(test.line(id,0,3))
 assert.equal(played.length,before)
 ctx.currentTime+=.35
 if(chapter===6){test.pause();ctx.currentTime+=17}
 held.get(path).resolve();await settle()
 if(chapter===6){assert.equal(played.length,before);test.resume()}
 assert.equal(last().buffer.path,path)
 close(last().at,.35)
 close(last().until-ctx.currentTime,2.65)
 test.clear()
 await test.narration(chapter)
 test.resume();test.line(id,0,2)
 const prior=played.length
 ctx.currentTime+=2.1
 held.get(path).resolve();await settle()
 assert.equal(played.length,prior,'Expired line revived')
 test.clear()
 await test.narration(chapter)
 test.resume();test.line(id,0,2)
 test.clear()
 assert(held.get(path).signal.aborted)
 held.get(path).resolve();await settle()
 assert.equal(played.length,prior,'Stale chapter revived')
 held.delete(path)
 test.dispose()
}
console.log('PASS · Rome and Mars enter with stalled guests, join on cue, expire and cancel')
{
 const scores=orchestra('it')
 scores.levels(1,true);scores.resume()
 const shop='/crossing/store.mp3'
 held.set(shop,null)
 scores.music('store')
 scores.music('rome')
 assert(held.get(shop).signal.aborted)
 held.get(shop).resolve()
 await settle()
 assert.equal(last().buffer.path,'/crossing/rome.mp3')
 held.delete(shop)
 scores.dispose()
 console.log('PASS · A superseded score cannot interrupt the current track')
}

// Use the real offline voice selector, with no browser or network.
delete fixture['./local-voice']
const {orchestra:stage}=await import(url('./sound'))
const spoken=[]
const polish={name:'speaker',localService:true,lang:'pl-PL'}
const system=Object.assign(new EventTarget(),{
 voices:[polish],getVoices(){return this.voices},
 speak(u){this.active=u;spoken.push(u);u.onstart()},
 cancel(){this.active=undefined}
})
globalThis.SpeechSynthesisUtterance=class{constructor(text){this.text=text}}
const key='theatre.03',reply='theatre.04'
const label='Pierwsza maska · raz dwa trzy cztery pięć sześć siedem osiem'
globalThis.captions[key]=label
globalThis.captions[reply]='Druga maska · nowa kwestia'
const italian='dub/cast-9-it-test',recording='/crossing/'+italian+'.mp3'
packs.set('9-it',{bank:italian,lines:{[key]:[2,8],[reply]:[15,5]}})

// The recorded locale takes priority. FX and score automation cannot
// overwrite their own user trims, and muted voices cannot trigger ducking.
globalThis.window={speechSynthesis:system}
packs.set('9-pl',{bank:'dub/cast-9-pl-test',lines:{[key]:[1,8]}})
const recorded=stage('pl')
await recorded.narration(9)
recorded.levels(.9,true);recorded.resume()
recorded.balance(.37,.45,.82)
recorded.line(key,1,7)
assert.equal(last().buffer.path,'/crossing/dub/cast-9-pl-test.mp3')
assert(!recorded.audio.italianCast())
assert.equal(spoken.length,0)
const effect=recorded.audio.fx.next,score=recorded.audio.musicBus.next,voice=last().next
recorded.levels(.6,false)
close(effect.gain.value,.37);close(score.gain.value,.82);close(voice.gain.value,.45)
close(recorded.audio.musicBus.gain.value,0)
recorded.balance(-1,0,3)
close(effect.gain.value,0);close(score.gain.value,1);close(voice.gain.value,0)
close(effect.next.gain.value,1);close(score.next.gain.value,1)
ctx.currentTime+=.25
const same=last()
recorded.balance()
assert.equal(last(),same)
close(voice.gain.value,1);close(effect.gain.value,1);close(score.gain.value,1)
assert(effect.next.gain.events.some(e=>e.t===ctx.currentTime&&e.x===.38))
recorded.dispose()
packs.delete('9-pl')

// The forest uses the same sidechain, preserving the user's three independent trims.
const forest=stage('it')
forest.levels(.9,true);forest.resume();forest.balance(.37,.45,.82)
const musicTrim=forest.audio.musicBus.next,fxTrim=forest.audio.fx.next
forest.audio.forestMix('voice')
close(musicTrim.next.gain.value,.24);close(fxTrim.next.gain.value,.45)
forest.audio.forestMix('strike')
close(musicTrim.next.gain.value,.55);close(fxTrim.next.gain.value,1)
forest.audio.forestMix('reset')
close(musicTrim.next.gain.value,1);close(fxTrim.next.gain.value,1)
close(musicTrim.gain.value,.82);close(fxTrim.gain.value,.37)
forest.balance(1,0,1);forest.audio.forestMix('voice')
close(musicTrim.next.gain.value,1);close(fxTrim.next.gain.value,1)
forest.dispose()

// A checkpoint starts in the middle of the spoken text. No speaker label,
// repeated words, stale end/error callbacks, or queued lines survive a cut.
const local=stage('pl')
const beforeLocal=requests.length
await local.narration(9)
assert(!local.audio.italianCast())
local.levels(.8,true);local.balance(1,.5,1);local.resume()
assert.equal(local.line(key,2,6),label)
assert.equal(system.active.text,'trzy cztery pięć sześć siedem osiem')
close(system.active.volume,.4)
assert.equal(system.active.voice,polish)
const partial=system.active
partial.onboundary({name:'word',charIndex:5})
ctx.currentTime+=.9
local.pause();assert(!system.active)
ctx.currentTime+=18;local.resume()
assert.equal(system.active.text,'pięć sześć siedem osiem')
const resumed=system.active
partial.onerror();partial.onend()
assert.equal(system.active,resumed);assert(!local.audio.italianCast())
local.levels(.8,true,true);assert(!system.active)
ctx.currentTime+=2.2;local.levels(.8,true)
assert.equal(system.active.text,'sześć siedem osiem')
local.balance(1,0,1);assert(!system.active)
ctx.currentTime+=1;local.balance(1,.8,1)
assert.equal(system.active.text,'siedem osiem')
const calls=spoken.length
local.levels(.8,true);local.resume();local.balance(.6,.7,.9)
assert.equal(spoken.length,calls)
local.line(reply,0,3)
assert.equal(system.active.text,'nowa kwestia')
const finished=system.active
finished.onend();local.pause();local.resume()
assert.equal(spoken.length,calls+1)
local.levels(0,true);local.line(key,1,7)
ctx.currentTime+=3;local.levels(.7,true)
assert.equal(system.active.text,'pięć sześć siedem osiem')
local.line('');assert(!system.active)
local.pause();local.resume();assert(!system.active)
assert.equal(requests.length,beforeLocal)
local.dispose()

// No synthesis API, a remote-only voice or runtime failure selects Italian
// audio for IX alone, while preserving the original caption and seek.
delete globalThis.window
const none=stage('uk')
await none.narration(9)
assert(none.audio.italianCast())
none.levels(1,true);none.resume()
assert.equal(none.line(key,2,6),label)
assert.equal(last().buffer.path,recording);close(last().at,4)
none.clear();assert(!none.audio.italianCast())
await none.narration(3);assert(!none.audio.italianCast())
none.dispose()
globalThis.window={speechSynthesis:system}
system.voices=[{...polish,localService:false}]
const remote=stage('pl')
await remote.narration(9);assert(remote.audio.italianCast())
remote.dispose()
const stale=stage('pl')
const delayed=stale.narration(9)
stale.clear();system.voices=[polish];system.dispatchEvent(new Event('voiceschanged'))
await delayed;stale.levels(1,true);stale.resume();stale.line(key,0,8)
assert(!system.active);assert(!stale.audio.italianCast())
stale.dispose()
const broken=stage('pl')
await broken.narration(9);broken.levels(1,true);broken.resume()
broken.line(key,1,7);ctx.currentTime+=.5
const failedLine=system.active
failedLine.onerror();await broken.retryVoice()
assert(broken.audio.italianCast())
assert.equal(last().buffer.path,recording);close(last().at,3.5)
broken.line(reply,0,5);failedLine.onerror();failedLine.onend()
close(last().at,15)
broken.dispose()

// Exercise the real ten lines in every locale without its own stage bank.
const script=JSON.parse(readFileSync(base+'theatre-text.json','utf8'))
const {chapterDub}=await import('../src/lib/crossing/dub-cast.ts')
for(const [lang,book] of Object.entries(script)){
 if(chapterDub(9,lang))continue
 system.voices=[{lang,localService:true,name:'offline'}]
 const test=stage(lang)
 await test.narration(9);test.levels(1,true);test.resume()
 assert.equal(book.lines.length,10)
 for(const [i,text] of book.lines.entries()){
  const id='theatre.'+String(i+1).padStart(2,'0')
  globalThis.captions[id]=text
  const previous=spoken.length
  assert.equal(test.line(id,0,8),text)
  assert.equal(spoken.length,previous+1)
  assert.equal(system.active.lang,lang)
  assert.equal(system.active.text,text.slice(text.indexOf(' · ')+3).trim().replace(/\s+/gu,' '))
 }
 test.dispose();assert(!system.active)
}
console.log('PASS · chapter banks, local and Italian theatre, mute, pause, checkpoints, late events, mixer trims, face timing and sea and speech-free flight')
