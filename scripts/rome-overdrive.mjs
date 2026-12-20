import assert from 'node:assert/strict'
import fs from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
const sceneFetch=new URL('../src/lib/crossing/scene-fetch.ts',import.meta.url).href
const source=fs.readFileSync(new URL('../src/lib/crossing/rome-overdrive.ts',import.meta.url),'utf8')
 .replace("import {base} from '../base'","const base='/camera-mia/'")
 .replace("'./scene-fetch'",JSON.stringify(sceneFetch))
const {cues,beat,overdrive}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(source)).toString('base64'))
const timeline=JSON.parse(fs.readFileSync(new URL('../public/crossing/diablo/timeline.json',import.meta.url),'utf8'))
assert.deepEqual(cues,Object.fromEntries(timeline.cuts.map(({id,time})=>[id,time])))
assert.equal(timeline.beats.length,240)
assert.equal(timeline.drop,cues.gameplay)
assert.ok(timeline.loop.start<cues.gameplay)
for(const cut of timeline.cuts)if(cut.beat)assert.equal(cut.time,timeline.beats[cut.beat])
for(const t of timeline.beats.filter(t=>t<timeline.loop.end)){
 assert.equal(beat(t),1)
 if(t>=timeline.loop.start)assert.ok(beat(t+5*(timeline.loop.end-timeline.loop.start))>.9999)
}
assert.ok(beat(.15)>0&&beat(.15)<.1)
const near=(x,y)=>assert.ok(Math.abs(x-y)<1e-8, x+' != '+y)
const flush=()=>new Promise(resolve=>setImmediate(resolve))
let gets=[],read
globalThis.fetch=async (url,options)=>{
 gets.push(url)
 assert.ok(options.signal)
 return {ok:true,arrayBuffer:async()=>url}
}
const param=()=>({value:0,cancelScheduledValues(){},setValueAtTime(v){this.value=v},
 linearRampToValueAtTime(v){this.value=v},setTargetAtTime(v){this.value=v}})
const wire=()=>({gain:param(),connect(dest){this.dest=dest},disconnect(){this.dest=null}})
function world(){
 const starts=[],musicBus=wire()
 const ctx={state:'running',currentTime:42,createGain:wire,
  createBiquadFilter:()=>({...wire(),frequency:param(),Q:param()}),
  createBufferSource:()=>({...wire(),start(at,pos){starts.push({node:this,at,pos})},stop(t){this.stopAt=t}}),
  decodeAudioData:async url=>read(url)}
 return {audio:{ctx,musicBus},starts}
}
function generated(rate=1000,duration=111.085708){
 const length=Math.round(rate*duration)
 const channels=[0,1].map(ch=>Float32Array.from({length},(_,i)=>Math.sin(i*.012+ch)))
 return {numberOfChannels:2,length,sampleRate:rate,getChannelData:i=>channels[i]}
}
const tick=(p,dt=0,finish=0)=>p.tick(dt,180,4,true,finish,true)
{
 const p=overdrive({},0)
 assert.equal(p.ready(),true)
 near(tick(p,.02),.02)
 p.skip();near(p.time(),cues.gameplay)
 p.pause();near(tick(p,153),153+cues.gameplay)
 p.skip();near(p.time(),153+cues.gameplay)
 p.dispose();near(tick(p,3),153+cues.gameplay)
 assert.equal(gets.length,0)
}
{
 gets=[]
 const b=generated(),before=[0,1].map(c=>b.getChannelData(c).slice())
 read=url=>{if(url.endsWith('opus'))throw Error('unsupported');return b}
 const w=world(),p=overdrive(w,0),ctx=w.audio.ctx
 assert.equal(p.ready(),false)
 await flush()
 assert.equal(p.ready(),true)
 assert.deepEqual(gets,['/camera-mia/crossing/diablo/linha-de-fogo.opus','/camera-mia/crossing/diablo/linha-de-fogo.m4a'])
 assert.equal(w.starts.length,0)
 near(tick(p),0)
 const {node,at,pos}=w.starts[0]
 assert.equal(node.dest.dest.dest,w.audio.musicBus)
 assert.equal(node.loop,true);near(pos,0);near(at,42)
 const start=Math.round(timeline.loop.start*1000),end=Math.round(timeline.loop.end*1000)
 near(node.loopStart,start/1000);near(node.loopEnd,end/1000)
 for(let c=0;c<2;c++){
  const a=b.getChannelData(c)
  for(let j=0;j<a.length;j++){
   const k=j-(end-6),g=k>=0&&k<6?.5-.5*Math.cos(Math.PI*k/5):0
   const expected=g?Math.fround(before[c][j]*(1-g)+before[c][start-6+k]*g):before[c][j]
   assert.equal(a[j],expected)
  }
 }
 ctx.currentTime+=.6;near(tick(p,.01),.6)
 p.skip();near(p.time(),cues.gameplay)
 assert.ok(node.stopAt>=ctx.currentTime)
 tick(p);near(w.starts[1].pos,cues.gameplay)
 ctx.currentTime+=220
 near(tick(p,.02),cues.gameplay+220)
 const previous=p.time()
 p.pause();ctx.currentTime+=7;near(p.time(),previous)
 tick(p)
 const seek=node.loopStart+(previous-node.loopStart)%(node.loopEnd-node.loopStart)
 near(w.starts[2].pos,seek)
 const a=w.starts[2].node.dest.dest.gain
 assert.ok(a.value>.3)
 tick(p,0,.98);assert.ok(a.value<.05)
 tick(p,0,1);p.skip();tick(p,2,0)
 assert.equal(w.starts.length,3)
 near(p.time(),previous)
 p.dispose()
}
{
 gets=[]
 read=()=>generated(1000,10)
 const w=world(),p=overdrive(w,7)
 await flush();assert.equal(gets.length,2)
 assert.equal(p.ready(),true)
 near(tick(p,.05),7.05)
 assert.equal(w.starts.length,0)
}
{
 let resolve
 read=()=>new Promise(r=>resolve=r)
 const w=world(),p=overdrive(w,2)
 await flush()
 near(tick(p,1),3)
 resolve(generated());await flush()
 assert.equal(w.starts.length,0)
 tick(p);near(w.starts[0].pos,3)
 w.audio.ctx.state='suspended'
 near(tick(p,.12),3.12)
 w.audio.ctx.state='running'
 tick(p);near(w.starts[1].pos,3.12)
 p.dispose()
 const q=overdrive(w,4)
 await flush();q.dispose()
 resolve(generated());await flush()
 near(tick(q,2),4)
 assert.equal(w.starts.length,2)
}
console.log('PASS 15 cues, 240 beat markers, stereo loop, 2 codecs, skip, resume, long laps, late/failed audio, interrupt, finish and dispose')
{
 gets=[]
 const drift=fs.readFileSync(new URL('../src/lib/crossing/rome-drift.ts',import.meta.url),'utf8')
  .replace("import {standard,type Score} from './rome-overdrive'","const standard={}")
  .replace("import {base} from '../base'","const base='/camera-mia/'")
  .replace("'./scene-fetch'",JSON.stringify(sceneFetch))
 const {scoreFor}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(drift)).toString('base64'))
 for(const id of ['diablo','panda','ferrari','twingo',undefined])assert(!scoreFor(id).read)
 const w=world(),local=scoreFor('dodge')
 read=()=>generated(1000,96)
 const p=overdrive(w,0,local)
 await flush()
 assert.equal(p.cues.gameplay,16)
 assert.equal(p.cues.ignition,15)
 tick(p)
 assert.equal(w.starts.length,1)
 near(w.starts[0].node.loopStart,15.985)
 near(w.starts[0].node.loopEnd,79.985)
 p.skip();near(p.time(),16)
 assert.equal(beat(16+64*8,local),1)
 assert.deepEqual(gets,['/camera-mia/crossing/garage/hellcat.mp3'])
 p.dispose()
}

{
 // The streamed download meter must reflect the actual production files.
 const fleet=fs.readFileSync(new URL('../src/lib/crossing/rome-fleet.ts',import.meta.url),'utf8')
  .replace(/^import .*$/gm,'').replace("const dir=base+","const dir='' +")
 const {partSizes}=await import('data:text/javascript;base64,'+Buffer.from(stripTypeScriptTypes(fleet+'\nexport {partSizes}')).toString('base64'))
 assert.deepEqual(Object.keys(partSizes).sort(),['diablo','dodge','ferrari','panda','twingo'])
 for(const [id,sizes] of Object.entries(partSizes)){
  const paths=['dodge','ferrari'].includes(id)?[1,2].map(n=>'full-'+id+'.glb.gz.part0'+n):[id+'.glb']
  assert.deepEqual(sizes,paths.map(name=>fs.statSync(new URL('../public/crossing/garage/'+name,import.meta.url)).size),id)
 }
 console.log('PASS · exact transfer sizes for the five Rome cars')
}
