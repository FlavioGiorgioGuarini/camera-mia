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
 await page.addInitScript(({slot,bytes})=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  localStorage.setItem(slot,JSON.stringify({chapter:2,data:{area:'roof',count:12,meters:0,bells:3,food:7,hp:869}}))
  const probe=window.foyer={requests:0,models:0,bodies:0,music:[],saves:[]}
  const store=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){
   store.call(this,key,value)
   if(key===slot)probe.saves.push(JSON.parse(value))
  }
  // Withhold the large meshes and full track. Only the embedded cast and
  // sixteen-beat master can reach the renderer and music bus in this test.
  const wait=new Promise(resolve=>{window.unblock=resolve})
  const get=window.fetch
  window.fetch=async function(input,...rest){
   const path=String(input.url??input)
   if(path.includes('/crossing/club/')&&path.endsWith('.glb')){probe.models++;await wait}
   if(path.endsWith('/crossing/hard-core-techno-380591.mp3')){probe.requests++;await wait}
   return get.call(this,input,...rest)
  }
  const decode=AudioContext.prototype.decodeAudioData
  let intro
  AudioContext.prototype.decodeAudioData=function(data){
   const match=data.byteLength===bytes,promise=decode.apply(this,arguments)
   if(match)promise.then(b=>{intro=b;probe.duration=b.duration})
   return promise
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(at,seek){
   if(intro&&this.buffer===intro)probe.music.push({seek,running:this.context.state,loop:this.loop})
   return start.apply(this,arguments)
  }
  const gl=WebGL2RenderingContext.prototype,draw=gl.drawElementsInstanced
  const programs=new WeakMap()
  gl.drawElementsInstanced=function(mode,count,type,offset,n){
   if(probe.music.length&&n===44&&count>90){
    const program=this.getParameter(this.CURRENT_PROGRAM)
    if(!programs.has(program))programs.set(program,this.getAttribLocation(program,'clubRow')>=0)
    if(programs.get(program))probe.bodies++
   }
   return draw.apply(this,arguments)
  }
 },{slot,bytes:statSync('src/lib/crossing/club-intro.mp3').size})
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
 console.log('Rome → club',engine.name(),{roof,assembled,...p})
 assert.equal(p.requests,1)
 assert(p.models>=2)
 assert.equal(p.music.length,2)
 assert.equal(p.music[0].seek,0)
 assert(p.music[1].seek>0&&p.music[1].seek<p.duration)
 assert(p.music.every(t=>t.running==='running'&&t.loop))
 assert.deepEqual(p.saves,[{chapter:3}])
 assert.deepEqual(issues,[])
 await page.evaluate(()=>window.unblock())
 console.log('PASS · II → III, interrupted import, 44 dancers, intro and resume',engine.name())
}finally{loadClub();await browser.close()}
