import assert from 'node:assert/strict'
import {chapterDub} from '../src/lib/crossing/dub-cast.ts'
import {registerHooks} from 'node:module'
import takes from '../src/lib/crossing/takes.json' with {type:'json'}
// Run production transport, dialogue, panning and foley against a simulated
// audio thread. Stub unrelated room synths, network and local speech only.
const mocks={
 './objects-foley':'export const handling=0,passage=0',
 './award-sounds':'export const fanfare=0',
 './groove':'export const pitches=[],voice=0,panFor=0',
 './tactile':'export const tidalLoop=()=>{},movement=()=>[]',
 './catalog':'export const base=""','../catalog':'export const base=""',
 './takes.json':'export default '+JSON.stringify(takes)
}
const hooks=registerHooks({resolve(id,context,next){
 if(id in mocks)return {url:'data:text/javascript,'+encodeURIComponent(mocks[id]),shortCircuit:true}
 return next(/^\.\.?\/[a-z-]+$/.test(id)?id+'.ts':id,context)
}})
const param=()=>({value:1,setTargetAtTime(v){this.value=v},setValueAtTime(v){this.value=v},
 linearRampToValueAtTime(v){this.value=v},cancelScheduledValues(){}})
const sources=[],pans=[]
function node(){
 return {connect(o){this.out=o;return o},disconnect(){this.out=null},
  start(at,offset){this.offset=offset},stop(at){this.until=at??ctx.currentTime},
  gain:param(),pan:param(),frequency:param(),Q:param(),playbackRate:param(),
  threshold:param(),attack:param(),ratio:param(),release:param(),knee:param()}
}
function buffer(length,rate){
 const data=new Float32Array(length).fill(.1)
 return {length,duration:length/rate,sampleRate:rate,numberOfChannels:1,getChannelData:()=>data}
}
class Context {
 currentTime=1
 sampleRate=8000
 state='running'
 pending=[]
 destination=node()
 createGain=node
 createChannelSplitter=node
 createChannelMerger=node
 createAnalyser=node
 createDynamicsCompressor=node
 createWaveShaper=node
 createStereoPanner(){const n=node();pans.push(n);return n}
 createBufferSource(){const n=node();sources.push(n);return n}
 createBiquadFilter=node
 createBuffer(c,n,rate){return buffer(n,rate)}
 async decodeAudioData(bytes){
  const b=buffer(80*this.sampleRate,this.sampleRate)
  b.path=new TextDecoder().decode(bytes)
  return b
 }
 // State updates arrive after dispatch, as on a busy audio rendering thread.
 request(state){return new Promise(resolve=>this.pending.push(()=>{this.state=state;resolve()}))}
 suspend(){return this.request('suspended')}
 resume(){return this.request('running')}
 async settle(){
  for(let i=0;i<8;i++){
   this.pending.shift()?.()
   await new Promise(resolve=>setImmediate(resolve))
   if(!this.pending.length)return
  }
  assert.fail('transport retry loop')
 }
}
globalThis.AudioContext=Context
globalThis.window=new EventTarget()
globalThis.document=Object.assign(new EventTarget(),{hidden:false})
globalThis.fetch=async url=>url.endsWith('.json')?new Response(null,{status:404}):new Response(url)
const {gameContext,play,playing,transport}=await import('../src/lib/audio.ts')
const {orchestra}=await import('../src/lib/crossing/sound.ts')
hooks.deregister()
const ctx=gameContext()
function hide(hidden){
 document.hidden=hidden
 document.dispatchEvent(new Event('visibilitychange'))
}
hide(true);hide(false)
await ctx.settle()
assert.equal(ctx.state,'running','late suspension stranded a visible tab')
// A slow suspension followed by a quick return, and the inverse race.
// Complete the two requests out of order to exercise late callbacks.
for(let i=0;i<32;i++){hide(true);hide(false)}
assert.equal(ctx.pending.length,1)
await ctx.settle()
assert.equal(ctx.state,'running')
hide(true);await ctx.settle()
assert.equal(ctx.state,'suspended')
hide(false);hide(true);ctx.pending.reverse()
await ctx.settle()
assert.equal(ctx.state,'suspended','late resume woke a hidden tab')
hide(false);await ctx.settle()
assert.equal(ctx.state,'running')
const resume=ctx.resume
let denied=0
ctx.resume=async()=>{denied++;throw Error('gesture required')}
hide(true);await ctx.settle();hide(false);await ctx.settle()
assert.equal(denied,1)
ctx.resume=resume
window.dispatchEvent(new Event('pointerdown'))
await ctx.settle()
assert.equal(ctx.state,'running')
console.log('PASS · rapid visibility reversal, delayed resume and gesture retry')

// Delay the actual network and decode boundaries independently. A response
// may finish even after abort, but must never trigger a stale decode.
{
 const fetchBefore=globalThis.fetch,decodeBefore=ctx.decodeAudioData
 const requests=[],decodes=[]
 globalThis.fetch=(url,{signal}={})=>{
  const task=Promise.withResolvers()
  requests.push({url,signal,finish:()=>task.resolve(new Response(url))})
  return task.promise
 }
 ctx.decodeAudioData=bytes=>{
  const task=Promise.withResolvers()
  decodes.push({finish:()=>task.resolve({duration:48,path:new TextDecoder().decode(bytes)})})
  return task.promise
 }
 const flush=()=>new Promise(resolve=>setImmediate(resolve))
 const first=play('mirror')
 await play('mirror',false)
 const again=play('mirror')
 requests[0].finish()
 await flush()
 assert.equal(decodes.length,0,'cancelled transition must not decode a late MP3')
 assert(requests[0].signal.aborted&&!requests[1].signal.aborted)
 await first
 assert(playing()&&!transport(),'a stale completion must not stop a new request')
 requests[1].finish()
 await flush()
 assert.equal(decodes.length,1)
 await play('mirror',false)
 const reopened=play('mirror')
 assert.equal(requests.length,2,'reuse an uninterruptible decode on immediate re-entry')
 decodes[0].finish()
 await Promise.all([again,reopened])
 assert.equal(sources.length,1)
 assert.equal(transport().buffer.path,'audio/mirror.mp3')
 const source=sources.at(-1),level=source.out
 await play('mirror',false)
 assert.equal(source.until,ctx.currentTime+.22+.01)
 assert.equal(source.out,level,'let the scheduled fade finish')
 source.onended()
 assert(!source.out&&!level.out&&!transport())
 const next=play('mirror')
 assert.equal(requests.length,3,'no decoded mirror remains cached')
 requests[2].finish()
 await flush()
 const home=play('home')
 decodes[1].finish()
 await next
 assert.equal(sources.length,1,'late decode must not play after Back')
 requests[3].finish()
 await flush()
 decodes[2].finish()
 await home
 const resident=transport().buffer
 await play('home',false)
 await play('home')
 assert.equal(transport().buffer,resident)
 assert.equal(requests.length,4,'keep the home cache')
 await play('home',false)
 globalThis.fetch=fetchBefore
 ctx.decodeAudioData=decodeBefore
 console.log('PASS · mirror cancellation, re-entry during decode, fade, release and home cache')
}

const langs=['it','en','fr','pt-BR','es','ja','zh-Hans','ar','he','ko','sw','pl','ru','uk']
globalThis.SpeechSynthesisUtterance=class {constructor(text){this.text=text}}
const speech=window.speechSynthesis={
 getVoices(){return langs.map(lang=>({lang,localService:true}))},
 speak(utterance){this.live=utterance;utterance.onstart()},
 cancel(){this.live=undefined}
}
let recorded=0
for(const lang of langs){
 const game=orchestra(lang),stereo=pans.at(-1)
 game.levels(.8,true);game.balance(.7,.5,.4)
 await game.narration(7)
 game.resume()
 const cast=chapterDub(7,lang)
 assert(game.line('home').length)
 const narrator=game.audio.narrator
 assert.equal(narrator.gain.value,.5)
 if(cast){
  recorded++
  assert.equal(stereo.pan.value,.19)
  assert.equal(sources.at(-1).buffer.path,'crossing/'+cast.bank+'.mp3')
  assert.equal(sources.at(-1).offset,cast.lines.home[0])
 }else{
  assert.equal(speech.live.lang,lang)
  assert.equal(speech.live.volume,.4)
 }
 ctx.currentTime+=.25
 game.sound('step',-.72)
 const effect=sources.at(-1)
 assert.equal(effect.out.pan.value,-.72)
 hide(true);game.pause();await ctx.settle()
 assert.equal(ctx.state,'suspended')
 assert.equal(effect.out.out.gain.value,0)
 assert.equal(effect.until,ctx.currentTime+.012)
 assert(!speech.live)
 const before=sources.length
 hide(false);await ctx.settle()
 ctx.currentTime+=4 // the pause menu is still open
 game.sound('step',1)
 assert.equal(sources.length,before)
 game.resume()
 if(cast){
  assert.equal(stereo.pan.value,.19)
  assert.equal(sources.at(-1).offset,cast.lines.home[0]+.25)
 }else assert(!speech.live,'do not replay a local line from the start')
 game.levels(.8,true,true)
 assert.equal(narrator.gain.value,0)
 assert.equal(stereo.pan.value,0)
 assert(!speech.live)
 game.balance(.5,0,.7);game.levels(.7,true,false)
 assert.equal(narrator.gain.value,0)
 game.balance(.5,.6,.7)
 assert.equal(narrator.gain.value,.6)
 if(cast)assert.equal(stereo.pan.value,.19)
 game.line('save')
 if(cast)assert.equal(stereo.pan.value,-.19)
 else assert.equal(speech.live.volume,.42)
 game.levels(0,true)
 assert(!speech.live)
 assert.equal(narrator.gain.value,0)
 game.levels(.8,true)
 game.line('home')
 game.clear()
 assert(!speech.live)
 await game.narration(1)
 game.resume()
 game.audio.forestMix('voice')
 assert.equal(stereo.pan.value,0,'direct narrator inherited the previous chapter pan')
 game.dispose()
}
console.log('PASS · spatial effects, pause, volume, mute and chapter change',{recorded,local:langs.length-recorded})

// Closing a context during a pending suspension can cause init() to create
// a replacement. A late completion must not send commands to either one.
hide(true)
ctx.state='closed'
hide(false)
const replacement=gameContext()
assert.notEqual(replacement,ctx)
await ctx.settle()
assert.equal(ctx.state,'suspended')
assert.equal(replacement.pending.length,0)
assert.equal(replacement.state,'running')
console.log('PASS · stale context ignored')
