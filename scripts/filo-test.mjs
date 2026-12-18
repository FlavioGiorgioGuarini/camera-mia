// Run from the site's root with Node 24. No renderer, browser, network or disk saves.
import {strict as assert} from 'node:assert'
import {readFileSync,existsSync} from 'node:fs'
import {stripTypeScriptTypes,createRequire} from 'node:module'
import {pathToFileURL} from 'node:url'
const here=new URL('./',import.meta.url)
const dir=existsSync(new URL('filo-16.ts',here))?here:new URL('../src/lib/crossing/',here)
const require=createRequire(process.cwd()+'/package.json')
const three=pathToFileURL(require.resolve('three').replace('three.cjs','three.module.js')).href
const T=await import(three)
const modules=new Map()
function load(key){
 if(modules.has(key))return modules.get(key)
 const src=readFileSync(new URL(key+'.ts',dir),'utf8')
 const js=stripTypeScriptTypes(src).replace("import './filo-ui.css'",'').replace(/from '([^']+)'/g,(_,name)=>{
  const spec=name==='three'?three:name.startsWith('./filo-')?load(name):pathToFileURL(require.resolve(name)).href
  return 'from '+JSON.stringify(spec)
 })
 const id='data:text/javascript;base64,'+Buffer.from(js).toString('base64')
 modules.set(key,id)
 return id
}
async function test(){
 const {signature,echo,isTrace,isMemory,phrases,restore16,restore17,readMemory,memoryKey,traceKey,lastTrace,beatLength}=await import(load('./filo-memory'))
 const {create:sixteen}=await import(load('./filo-16'))
 const {create:seventeen}=await import(load('./filo-17'))
 const {libretto}=await import(load('./filo-copy'))
 const {replay}=await import(load('./filo-score'))
 const direct=signature()
 assert(!isTrace(null));assert(!isTrace({...direct,delays:[1,2,3,4]}))
 assert(!isTrace({...direct,notes:[1,2,3,3]}));assert(!isMemory({...direct,ending:'duo'}))
 assert.equal(restore16({trace:direct,stage:4},direct).stage,0)
 assert.equal(restore17({trace:direct,stage:99},direct).stage,0)
 for(const h of [[],[1,6],[4,2,11],[15,64,7]]){
  const t=signature(h)
  assert(isTrace(t))
  for(let n=0;n<4;n++){
   const hit=echo(t,n,0)
   assert(hit.before<hit.beat&&hit.beat<hit.after&&hit.after<hit.ask)
   assert.notEqual(hit.real,echo(t,n,1).real)
   assert(beatLength(t,n)>.4&&beatLength(t,n)<1.17)
  }
 }
 for(const lang of 'it en fr pt-BR es ja zh-Hans ar he ko sw pl ru uk'.split(' ')){
  const text=libretto(lang)
  assert(Object.values(text).flat().every(v=>typeof v==='string'&&v.trim()))
  if(lang!=='en')assert.notEqual(text.which,libretto('en').which)
 }
 const events=[],store=new Map()
 globalThis.window=new EventTarget()
 globalThis.localStorage={getItem:k=>store.get(k)??null,setItem:(k,v)=>store.set(k,v)}
 window.addEventListener('cm:filo',ev=>events.push(ev.detail))
 function session(create,fps,save,portrait=false){
  const dt=1/fps
  let time=0,result=0,checkpoint
  const w={lang:portrait?'ar':'it',scene:new T.Scene(),camera:new T.PerspectiveCamera(60,portrait?.47:1.75,.04,350),
    high:!portrait,reduced:portrait,mild:portrait,touch:portrait,actions:undefined,
    done(){result++},checkpoint(x){checkpoint=structuredClone(x)},music(){},sound(){},
    hud(...fields){assert(!fields.join('').includes('undefined'))}}
  const instance=create(w,save)
  function tick(pressed=false){
   time+=dt;instance.tick({time,dt,pressed})
   assert(w.camera.position.toArray().every(Number.isFinite))
  }
  function waitUntil(check){
   for(let i=0;i<fps*30&&!check();i++)tick()
   assert(check(),'stalled at '+time+' s')
  }
  function choose(n){
   assert(w.actions?.[n],'missing action '+n+' at '+time)
   w.actions[n].run();tick()
  }
  function tap(n,count){
   w.camera.updateMatrixWorld()
   const p=new T.Vector3((n-(count-1)/2)*(count===2?1.37:.587),1.061,.26).project(w.camera)
   assert(Math.abs(p.x)<1&&Math.abs(p.y)<1)
   const width=portrait?390:1400,height=width/w.camera.aspect
   assert(w.gaze.signal>=0&&w.gaze.hit((p.x+1)*width/2,(1-p.y)*height/2,width,height))
   tick();tick();tick(true)
  }
  w.scene.traverse(obj=>{
   if(obj.isMesh)for(const a of Object.values(obj.geometry.attributes))assert(a.array.every(Number.isFinite))
  })
  return {w,tick,waitUntil,choose,tap,checkpoint:()=>checkpoint,done:()=>result,dispose:()=>instance.dispose(),pause:()=>instance.pause?.()}
 }
 for(const fps of [20,60,120]){
  store.clear()
  const count=events.length
  // Direct route with score, one mistake and one replay per phrase.
  let run=session(seventeen,fps,undefined,true)
  const score=phrases(direct)
  for(const [j,seq] of score.entries()){
   run.waitUntil(()=>run.w.actions?.length===5);run.choose(4)
   run.waitUntil(()=>run.w.actions?.length===5);run.choose((seq[0]+1)%4)
   run.waitUntil(()=>run.w.actions?.length===5)
   for(const n of seq)run.choose(n)
   assert.equal(run.checkpoint().stage,j+1)
   const save=run.checkpoint();run.dispose();run=session(seventeen,fps,save,true)
  }
  assert.equal(events.length,count);assert.equal(run.done(),0)
  run.choose(0);run.waitUntil(()=>run.w.actions?.length===4)
  run.choose(2);assert.equal(events.length,count);assert(!store.has(memoryKey))
  run.tap(0,4);run.waitUntil(()=>run.done());run.tick();assert.equal(run.done(),1)
  assert.equal(readMemory().ending,'solo');run.dispose()
  run=session(sixteen,fps)
  let t=direct
  for(let stage=0;stage<4;stage++){
   run.choose(0);run.waitUntil(()=>run.w.actions?.length===3)
   const answer=echo(t,stage,0).real
   run.choose(2);run.waitUntil(()=>run.w.actions?.length===3)
   run.choose(1-answer);run.waitUntil(()=>run.w.actions?.length===1)
   assert(!store.has(traceKey))
   run.choose(0);run.waitUntil(()=>run.w.actions?.length===3);run.pause()
   run.tap(1-answer,2)
   if(stage<3){
    const save=run.checkpoint()
    assert.equal(save.stage,stage+1)
    t=save.trace;run.dispose();run=session(sixteen,fps,save)
   }
  }
  run.waitUntil(()=>run.done());assert(isTrace(JSON.parse(store.get(traceKey))))
  run.dispose()
  run=session(seventeen,fps)
  for(const seq of phrases(lastTrace())){
   run.waitUntil(()=>run.w.actions?.length===5)
   for(const n of seq)run.choose(n)
  }
  run.choose(1);run.waitUntil(()=>run.w.actions?.length===4)
  run.choose(lastTrace().notes[0]);run.waitUntil(()=>run.done())
  assert.equal(readMemory().ending,'choir')
  assert.equal(events.length,count+2)
  assert.deepEqual(JSON.parse(store.get(memoryKey)),events.at(-1))
  assert.deepEqual(events.slice(-2).map(e=>e.ending),['solo','choir'])
  assert.deepEqual(readMemory().notes,lastTrace().notes)
  run.dispose()
 }
 const osc=[],connectable=()=>({connect(){},disconnect(){}})
 const ctx={state:'running',currentTime:42,createOscillator(){
  const o={...connectable(),frequency:{setValueAtTime(){},linearRampToValueAtTime(){}},start(t){osc.push(t)},stop(){}}
  return o
 },createGain:()=>({...connectable(),gain:{setValueAtTime(){},linearRampToValueAtTime(){},exponentialRampToValueAtTime(){}}}),
 createStereoPanner:()=>({...connectable(),pan:{value:0}})}
 const stop=replay(readMemory(),ctx,{})
 assert.equal(new Set(osc).size,12);stop()
 console.log('XVI / XVII: 20, 60, 120 fps, 14 locales, 2 endings, direct play, retry, checkpoint, 12 replay beats. No renderer.')
}
test().catch(error=>{console.error(error.message,String(error.stack).split('\n').slice(1,4).map(s=>s.slice(-144)));process.exitCode=1})
