import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {chromium,webkit} from 'playwright'
import {slot} from '../src/lib/crossing/chapters.ts'

const site=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const still=process.env.IX_ENGINE==='webkit',engine=still?webkit:chromium
const browser=await engine.launch({executablePath:still?undefined:process.env.CHROMIUM_PATH})
let loadClub
const pending=new Promise(resolve=>{loadClub=resolve})
try{
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',reducedMotion:still?'reduce':'no-preference',
  isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 page.setDefaultTimeout(45000)
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
 const photo=async name=>{
  if(process.env.CM_FRAME_DIR)await page.screenshot({path:process.env.CM_FRAME_DIR+'/club-'+engine.name()+'-'+name+'.jpg',type:'jpeg',quality:90})
 }
 await page.addInitScript(({slot,bytes,fullBytes})=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  if(!localStorage.getItem(slot))
   localStorage.setItem(slot,JSON.stringify({chapter:2,data:{area:'roof',count:12,meters:0,bells:3,food:7,hp:869}}))
  const probe=window.foyer={requests:0,models:0,bodies:0,music:[],saves:[],master:[],guests:0,
   batches:{15:0,29:0},released:0,retired:0}
  const store=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){
   store.call(this,key,value)
   if(key===slot)probe.saves.push(JSON.parse(value))
  }
  // Hold the main cast and full track until a second suspension. Leave the
  // three guests in flight until the entrance to the cinema is sealed.
  const wait=new Promise(resolve=>{window.unblock=resolve})
  const corridor=new Promise(resolve=>{window.enterHall=resolve})
  const get=window.fetch
  window.fetch=async function(input,...rest){
   const path=String(input.url??input)
   if(path.includes('/crossing/club/')&&path.endsWith('.glb')){
    probe.models++
    if(!/\/(ob-lod|biped-lite)\.glb$/.test(path)){
     const signal=rest[0].signal
     signal.throwIfAborted()
     probe.guests++
     return new Promise((_,reject)=>signal.addEventListener('abort',()=>{
      probe.guests--;reject(signal.reason)
     },{once:true}))
    }
    await wait
   }
   if(path.endsWith('/crossing/hard-core-techno-380591.mp3')){probe.requests++;await wait}
   if(path.endsWith('/audio/cine-xvii/22.mp3')){probe.hall=true;await corridor}
   return get.call(this,input,...rest)
  }
  const decode=AudioContext.prototype.decodeAudioData
  let intro,master
  AudioContext.prototype.decodeAudioData=function(data){
   const size=data.byteLength,promise=decode.apply(this,arguments)
   if(size===bytes)promise.then(b=>{intro=b;probe.duration=b.duration})
   if(size===fullBytes)promise.then(b=>{master=b;probe.length=b.duration})
   return promise
  }
  const {start,stop}=AudioBufferSourceNode.prototype
  let loop
  AudioBufferSourceNode.prototype.start=function(at,seek){
   if(intro&&this.buffer===intro){
    loop={seek,running:this.context.state,loop:this.loop,clock:this.context.currentTime}
    probe.music.push(loop)
   }
   if(master&&this.buffer===master)probe.master.push({seek,running:this.context.state,end:this.loopEnd})
   return start.apply(this,arguments)
  }
  AudioBufferSourceNode.prototype.stop=function(){
   if(loop&&this.buffer===intro)probe.position=(loop.seek+this.context.currentTime-loop.clock)%probe.duration
   if(master&&this.buffer===master)probe.fade=arguments[0]-this.context.currentTime
   return stop.apply(this,arguments)
  }
  const gl=WebGL2RenderingContext.prototype,draw=gl.drawElementsInstanced
  const programs=new WeakMap(),buffers=new WeakMap(),remove=gl.deleteBuffer
  gl.deleteBuffer=function(buffer){
   if(buffers.has(buffer)){
    if(buffers.get(buffer)===44)probe.retired++
    else probe.released++
    buffers.delete(buffer)
   }
   return remove.apply(this,arguments)
  }
  gl.drawElementsInstanced=function(mode,count,type,offset,n){
   if(probe.music.length&&(n===44||n===15||n===29)&&count>90){
    const program=this.getParameter(this.CURRENT_PROGRAM)
    if(!programs.has(program))programs.set(program,this.getAttribLocation(program,'clubRow')>=0)
    if(programs.get(program)){
     const buffer=this.getParameter(this.ELEMENT_ARRAY_BUFFER_BINDING)
     if(!buffers.has(buffer)){
      buffers.set(buffer,n)
      if(n===44)probe.bodies++
      else if(count>4000)probe.batches[n]++
     }
    }
   }
   return draw.apply(this,arguments)
  }
 },{slot,bytes:statSync('src/lib/crossing/club-intro.mp3').size,
  fullBytes:statSync('public/crossing/hard-core-techno-380591.mp3').size})
 const module='**/_astro/cinema.*.js'
 await page.route(module,async route=>{await pending;await route.continue()})
 await page.goto(new URL('it/?cm-retry=1#domain-2',site).href,{waitUntil:'domcontentloaded'})
 const start=Date.now()
 await page.locator('#card[open] .primary').click()
 const objective=page.locator('.cr-objective')
 await objective.filter({hasText:'Terrazza'}).waitFor()
 const roof=Date.now()-start
 await photo('roof')
 await page.keyboard.down('w')
 const enter=page.locator('.cr-use.cr-live')
 try{await enter.waitFor({timeout:18000})}finally{await page.keyboard.up('w')}
 await photo('door')
 const loading=page.waitForRequest(module)
 const resume=page.locator('[data-scene="pause"] .cr-main')
 await enter.tap()
 if(!still){
  await page.locator('.cr-rome .cr-skip:not([hidden])').waitFor({timeout:6000})
  await page.keyboard.press('KeyP')
  await resume.waitFor()
  await page.waitForTimeout(1930)
  assert.equal(await page.evaluate(slot=>JSON.parse(localStorage.getItem(slot)).chapter,slot),2)
  await resume.click()
  if(process.env.CM_FRAME_DIR){
   await page.waitForTimeout(800)
   await photo('passage')
  }
 }
 await loading
 const saved=()=>page.evaluate(slot=>JSON.parse(localStorage.getItem(slot)),slot)
 assert.deepEqual(await saved(),{chapter:3})
 // Simulate page eviction into the back-forward cache while import is pending.
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true})))
 const opened=Date.now()
 loadClub()
 await resume.waitFor()
 const assembled=Date.now()-opened
 await page.waitForFunction(()=>window.foyer.duration&&window.foyer.models)
 assert.deepEqual(await page.evaluate(()=>window.foyer.music),[])
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})))
 await resume.click()
 await objective.filter({hasText:'GNLC TATOO'}).waitFor()
 if(process.env.CM_FRAME_DIR){
  if(!still)await page.waitForTimeout(1990)
  await photo('floor')
 }
 await page.waitForFunction(()=>window.foyer.music.length>0&&window.foyer.bodies>0,null,{timeout:15000})
 await objective.filter({hasText:/CINE\s+XVII/}).waitFor()
 await photo('entry')
 await page.keyboard.press('KeyP')
 await resume.waitFor()
 await resume.click()
 await page.waitForFunction(()=>window.foyer.music.length>1)
 const p=await page.evaluate(()=>window.foyer)
 assert.equal(p.requests,1)
 assert(p.models>=2)
 assert.equal(p.music.length,2)
 assert.equal(p.music[0].seek,0)
 assert(p.music[1].seek>0&&p.music[1].seek<p.duration)
 assert(p.music.every(t=>t.running==='running'&&t.loop))
 assert.deepEqual(p.saves,[{chapter:3}])
 await page.waitForTimeout(260)
 await page.keyboard.press('KeyP')
 await resume.waitFor()
 await page.evaluate(()=>window.unblock())
 await page.waitForFunction(()=>window.foyer.length>181&&window.foyer.guests===2)
 assert.deepEqual(await page.evaluate(()=>window.foyer.master),[])
 await resume.click()
 await page.waitForFunction(()=>window.foyer.batches[15]===6&&window.foyer.batches[29]===3&&window.foyer.master.length)
 const live=await page.evaluate(()=>window.foyer)
 console.log('Rome → club',engine.name(),{roof,assembled,...live})
 assert.equal(live.master.length,1)
 assert.equal(live.master[0].running,'running')
 const shift=Math.abs(live.master[0].seek-live.position)
 assert(Math.min(shift,Math.abs(shift-live.duration))<.03)
 assert(Math.abs(live.master[0].end-8006103/44100)<.001)
 await photo('streamed')
 // On a software renderer each physics frame advances at most 50 ms.
 // Use the real sprint and cinematic skip rather than idling through the stare.
 await page.keyboard.down('Shift')
 await page.keyboard.down('w')
 try{
  if(!still){
   await page.locator('.cr-detail').filter({hasText:'Silenzio in sala'}).waitFor()
   await page.locator('.cr-skip:not([hidden])').tap()
  }
  await enter.filter({hasText:'Apri'}).waitFor()
 }finally{await page.keyboard.up('w');await page.keyboard.up('Shift')}
 await enter.tap()
 await page.waitForFunction(slot=>JSON.parse(localStorage.getItem(slot)).data?.cinema===1,slot)
 const exit=await page.evaluate(()=>window.foyer)
 console.log('Foyer',engine.name(),{guests:exit.guests,preview:exit.retired,meshes:exit.released,fade:exit.fade})
 assert(exit.fade>0&&exit.fade<.25)
 await page.evaluate(()=>window.enterHall())
 assert.equal(exit.guests,0)
 assert.equal(exit.released,9)
 assert.equal(live.retired,live.bodies)
 const stamps=objective.filter({hasText:'Timbri'})
 await stamps.waitFor()
 const checkpoint=await saved()
 await page.goto(new URL('it/?cm-retry=1#domain-3',site).href,{waitUntil:'domcontentloaded'})
 await page.evaluate(()=>window.enterHall())
 await page.locator('#card[open] .primary').click()
 await stamps.waitFor()
 await photo('foyer')
 const restored=await page.evaluate(()=>window.foyer)
 assert(restored.hall)
 assert.equal(restored.models+restored.requests+restored.music.length,0)
 assert.deepEqual((await saved()).data.seen,checkpoint.data.seen)
 assert.deepEqual(issues,[])
 console.log('PASS · II → III, interrupted import, 44 dancers, intro → master, foyer cleanup',engine.name())
}finally{loadClub();await browser.close()}
