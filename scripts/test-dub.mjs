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
const requests=[],played=[],failed=new Set()
globalThis.captions={reply:'nuova risposta',first:'nuova domanda',third:'nuova terza frase',newKey:'chiave aggiunta'}
globalThis.synthCalls=0
let delay
globalThis.fetch=async(path)=>{
 requests.push(path)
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
o.clear()
packs.set('7-it',{bank:'dub/cast-7-it-slow',lines:{save:[2,2]}})
const waiting=o.narration(7);o.clear()
await o.narration(4)
delay();await waiting
o.resume();o.line('alone')
assert.equal(last().buffer.path,'/crossing/plea-it.mp3')
close(o.audio.takeLength(),3.43)
assert.equal(o.audio.takeLength('ada.1'),undefined)
o.clear()
packs.set('4-it',{bank:'dub/cast-4-it-new',lines:{alone:[1.2,2.99]}})
await o.narration(4);o.resume();o.line('alone')
assert.equal(last().buffer.path,'/crossing/dub/cast-4-it-new.mp3')
close(o.audio.takeLength(),2.99)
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
console.log('PASS · chapter banks, Martian greeting, cues, mute, pause, re-entry, missing audio, stale decode, face timing and published sea/flight')
