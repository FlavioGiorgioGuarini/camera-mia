// Exercise a real Web Audio suspension with the document still visible.
// Simulate a delayed event, a delayed grant and a denied wake independently.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {slot} from '../src/lib/crossing/chapters.ts'

const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.env.IX_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',reducedMotion:'reduce',
  isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 page.setDefaultTimeout(45000)
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
 await page.addInitScript(({origin,slot})=>{
  if(location.origin!==origin||window!==window.top)return
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  localStorage.setItem('cm.stage.1',JSON.stringify({voices:0}))
  localStorage.setItem(slot,JSON.stringify({chapter:9,data:{v:1,phase:'concert',age:0}}))
  const probe=window.probe={interruptions:0,requests:0,notes:[],denied:true}
  const wall=performance.now.bind(performance)
  // Mobile JS may be parked long enough for an entire concert to elapse.
  // Advancing wall time must not manufacture a completed performance.
  performance.now=()=>wall()+(probe.interruptions===1&&probe.clock?.state==='suspended'?22000:0)
  const play=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   const value=play.apply(this,args)
   if(!probe.clock&&this.buffer?.numberOfChannels===1&&Math.abs(this.buffer.duration-.093)<.0001&&
     document.querySelector('.cr-theatre .cr-ui:not([hidden])')){
    const clock=probe.clock=this.context
    const wake=clock.resume.bind(clock)
    clock.resume=()=>{
     probe.requests++
     return probe.denied?Promise.reject(new Error('test interruption')):wake()
    }
    probe.stop=()=>{probe.interruptions++;probe.denied=true;return clock.suspend()}
    probe.release=()=>{probe.denied=false;return wake()}
    queueMicrotask(()=>probe.stop())
   }
   return value
  }
  const tone=OscillatorNode.prototype.start
  OscillatorNode.prototype.start=function(...args){
   if(this.context===probe.clock&&this.type==='custom')
    probe.notes.push({n:probe.interruptions,state:this.context.state,hz:this.frequency.value})
   return tone.apply(this,args)
  }
 },{origin:site.origin,slot})
 await page.goto(new URL('it/?cm-retry=1#domain-9',site).href,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').tap()
 const main=page.locator('.cr-panel[data-scene="pause"]:not([hidden]) .cr-main')
 const ui=page.locator('.cr-theatre .cr-ui:not([hidden])')
 const save=()=>page.evaluate(slot=>JSON.parse(localStorage.getItem(slot)).data,slot)
 await main.waitFor()
 const first=await save()
 assert.equal(first.phase,'concert')
 assert(!first.concertComplete&&first.age>=0&&first.age<15000)
 assert.equal(await page.evaluate(()=>document.hidden),false)
 assert.equal(await page.evaluate(()=>probe.clock.state),'suspended')
 const notes=await page.evaluate(()=>probe.notes.length)
 // Delayed activation must leave the entire world paused until the device runs.
 await main.tap()
 assert.equal(await main.getAttribute('aria-busy'),'true')
 assert.deepEqual(await save(),first)
 await page.evaluate(()=>probe.release())
 await ui.waitFor()
 await page.waitForFunction(count=>probe.notes.length>count,notes)
 const resumed=await page.evaluate(count=>probe.notes.slice(count),notes)
 assert(resumed.every(n=>n.state==='running'))
 await page.evaluate(()=>probe.stop())
 await main.waitFor()
 const second=await save()
 assert.equal(second.phase,'concert')
 assert(second.age>=first.age&&!second.concertComplete)
 // Losing focus during a pending wake cancels the intent to play.
 await main.tap()
 await page.evaluate(()=>{
  window.dispatchEvent(new Event('blur'))
  return probe.release()
 })
 await page.waitForFunction(()=>probe.clock.state==='running')
 assert(await main.isVisible())
 assert.equal(await main.getAttribute('aria-busy'),null)
 assert.deepEqual(await save(),second)
 // The blocked device cannot trap the user. Music can be re-enabled even
 // with the independent dialogue slider at zero.
 await page.evaluate(()=>probe.stop())
 await main.tap()
 await main.filter({hasText:'🔇'}).waitFor()
 const attempts=await page.evaluate(()=>probe.requests)
 assert(attempts>0&&attempts<13,'unbounded device wake requests')
 assert.deepEqual(await save(),second)
 await main.tap()
 await ui.waitFor()
 const retry=page.locator('.cr-retry-audio:visible')
 await retry.waitFor()
 await page.waitForFunction(()=>Number(getComputedStyle(document.querySelector('.cr-nav')).opacity)>.95)
 assert(await retry.evaluate(b=>{
  const r=b.getBoundingClientRect()
  const nav=b.closest('.cr-nav').getBoundingClientRect()
  return r.height>=44&&r.right<=innerWidth&&r.y>=nav.bottom&&nav.width<=100&&
   b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))
 }))
 assert.match(await retry.innerText(),/audio/i)
 await page.evaluate(()=>{probe.denied=false})
 await retry.tap()
 await page.waitForFunction(()=>probe.clock.state==='running')
 await retry.waitFor({state:'hidden'})
 await page.keyboard.press('KeyP')
 await main.waitFor()
 assert.deepEqual(issues,[])
 console.log('PASS IX · visible interruption, frozen clock, delayed wake, blur, denied wake, silent play and retry',
  engine.name(),{first:first.age,second:second.age,notes:resumed.length,attempts})
 await page.close()

 const baseline=process.env.ROME_BASELINE
 if(baseline){
  assert.match(baseline,/^rome\.[\w-]+\.js$/)
  const before=await collect(baseline),after=await collect()
  for(const name of ['pickup','reveal']){
   // The old cinematic ran across more adaptive resolution steps. Compare
   // every common backing size instead of two unrelated midpoint frames.
   const sizes=Object.keys(before[name]).filter(size=>after[name][size])
   assert(sizes.length,name+' must be measured at matching resolutions')
   for(const size of sizes){
    const old=before[name][size],next=after[name][size]
    assert.equal(next.size,old.size)
    assert(next.triangles<old.triangles*.8,name+' at '+size+' must submit fewer hidden triangles')
   }
   console.log('Rome matched',engine.name(),name,sizes)
  }
 }else await collect()
 assert.deepEqual(issues,[])
 console.log('PASS II · one resume and first fragment without any audio device',engine.name())
}finally{await browser.close()}

async function collect(previous){
 // No working output device from the outset. A manual pause must still
 // allow a one-tap return to the same pickup after changing graphics.
 const issues=[]
 const quiet=await browser.newPage({locale:'it-IT',serviceWorkers:'block',reducedMotion:'reduce',
  viewport:{width:960,height:640}})
 quiet.setDefaultTimeout(45000)
 quiet.on('pageerror',e=>issues.push(e.message))
 quiet.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
 if(previous)await quiet.route('**/_astro/rome.*.js',route=>
  route.fulfill({path:'public/_astro/'+previous,contentType:'text/javascript'}))
 if(process.env.ROME_BASELINE)await quiet.addInitScript(measure,slot)
 await quiet.addInitScript(slot=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem(slot,JSON.stringify({chapter:2,data:{area:'vault',food:7,meters:16,count:0,bells:3}}))
  Object.defineProperty(AudioContext.prototype,'state',{get:()=>'suspended'})
  AudioContext.prototype.resume=async()=>{throw new Error('test device unavailable')}
 },slot)
 await quiet.goto(new URL('it/?cm-retry=1#domain-2',site).href,{waitUntil:'domcontentloaded'})
 await quiet.locator('#card[open] .primary').click()
 const pickup=quiet.locator('.cr-use.cr-live')
 await pickup.waitFor()
 await quiet.locator('.cr-nav .cr-round').first().click()
 await quiet.locator('.cr-panel .cm-tab[data-page=screen]').click()
 await quiet.locator('.cr-panel [data-graphics]').selectOption('medium')
 if(process.env.ROME_BASELINE)await quiet.evaluate(()=>{window.romeFrames.pickup=[]})
 await quiet.locator('.cr-panel .cr-main').click()
 const before=Date.now()
 await pickup.click()
 try{
  await quiet.waitForFunction(slot=>JSON.parse(localStorage.getItem(slot)).data.count===1,slot,{timeout:10000})
  const saved=Date.now()
  await quiet.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('1/12'))
  console.log('Rome pickup and reveal, ms',engine.name(),saved-before,Date.now()-saved)
 }catch(error){
  console.error('First fragment',await quiet.evaluate(slot=>({
   count:JSON.parse(localStorage.getItem(slot)).data.count,
   objective:document.querySelector('.cr-objective')?.textContent,
   panel:document.querySelector('.cr-panel:not([hidden])')?.dataset.scene,
   visible:!document.hidden
  }),slot),issues)
  throw error
 }
 assert.deepEqual(issues,[])
 const frames=await quiet.evaluate(()=>window.romeFrames)
 await quiet.close()
 if(!frames)return
 const {pressed,saved,first,returned}=frames.timing
 assert(pressed<=saved&&saved<=first&&first<returned,JSON.stringify(frames.timing))
 const result={inputToSave:Math.round(saved-pressed),inputToDraw:Math.round(first-pressed),
  saveToChase:Math.round(returned-saved)}
 for(const name of ['pickup','reveal']){
  const shots=frames[name]
  assert(shots.length&&shots.every(x=>x.triangles>0),name)
  result[name]={}
  for(const [size,batch] of Object.entries(Object.groupBy(shots,x=>x.size))){
   batch.sort((a,b)=>a.triangles-b.triangles)
   result[name][size]=batch[Math.floor(batch.length/2)]
  }
 }
 console.log('Rome WebGL',engine.name(),previous||'candidate',JSON.stringify(result))
 return result
}

// Instrument the test tab only. Count actually submitted triangles, including
// instances, at the same save point before and after the camera turns.
function measure(slot){
 const gl=WebGL2RenderingContext.prototype
 let triangles=0,draws=0,size=''
 // Browser-local timestamps exclude Playwright's actionability checks and
 // protocol round trips. Draw is CPU submission, not display presentation.
 const timing={}
 window.romeFrames={pickup:[],reveal:[],timing}
 document.addEventListener('pointerdown',e=>{
  if(e.target.closest('.cr-use.cr-live'))timing.pressed=performance.now()
 },true)
 const set=Storage.prototype.setItem
 Storage.prototype.setItem=function(key,value){
  set.call(this,key,value)
  if(key===slot&&JSON.parse(value).data?.count===1)timing.saved??=performance.now()
 }
 for(const key of ['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']){
  const draw=gl[key],index=key.includes('Elements')?1:2
  gl[key]=function(...args){
   if(args[0]===this.TRIANGLES&&this.canvas.getAttribute?.('aria-label')==='Domain'){
    triangles+=args[index]/3*(key.endsWith('Instanced')?args.at(-1):1)
    draws++
    if(draws===1){
     size=this.canvas.width+'x'+this.canvas.height
     const title=document.querySelector('.cr-objective')?.textContent||''
     if(title.includes('Il primo osso'))timing.first??=performance.now()
     if(title.includes('1/12'))timing.returned??=performance.now()
    }
   }
   return draw.apply(this,args)
  }
 }
 requestAnimationFrame(function finish(){
  const hud=document.querySelector('.cr-objective')?.textContent||''
  const shot=hud.includes('0/12')?'pickup':hud.includes('Il primo osso')?'reveal':''
  if(shot&&triangles)window.romeFrames[shot].push({triangles,draws,size})
  triangles=draws=0
  if(!hud.includes('1/12'))requestAnimationFrame(finish)
 })
}
