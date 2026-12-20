import assert from 'node:assert/strict'
import {statSync} from 'node:fs'
import {chromium,webkit} from 'playwright'
import {slot} from '../src/lib/crossing/chapters.ts'

const site=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const engine=process.env.IX_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 const still=engine===webkit,lang=still?'it':'en'
 const page=await browser.newPage({locale:still?'it-IT':'en-US',serviceWorkers:'block',
  reducedMotion:still?'reduce':'no-preference',isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 page.setDefaultTimeout(75000)
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
 await page.addInitScript(({slot,bytes,meters})=>{
  localStorage.setItem('cm.graphics.1','low')
  if(!localStorage.getItem(slot))localStorage.setItem(slot,JSON.stringify({chapter:2,data:{area:'vault',food:7,meters,
   count:12,bells:3,hp:869,encore:true}}))
  const timing=window.cableProbe={takes:[],saves:0,platform:[],inputs:[],captions:[]}
  for(const name of ['pointerdown','pointerup','click'])document.addEventListener(name,e=>{
   if(e.target.closest('.cr-actions'))timing.inputs.push([name,e.target.className,e.detail])
  },true)
  const decode=AudioContext.prototype.decodeAudioData
  let clip
  AudioContext.prototype.decodeAudioData=function(data){
   const match=data.byteLength===bytes
   const pending=decode.apply(this,arguments)
   if(match)pending.then(value=>{clip=value;timing.seconds=clip.duration})
   return pending
  }
  const play=AudioBufferSourceNode.prototype.start,stop=AudioBufferSourceNode.prototype.stop
  AudioBufferSourceNode.prototype.start=function(at,seek){
   if(clip&&this.buffer===clip)timing.takes.push({at:performance.now(),seek,lead:at-this.context.currentTime})
   return play.apply(this,arguments)
  }
  AudioBufferSourceNode.prototype.stop=function(){
   if(clip&&this.buffer===clip)timing.takes.at(-1).stopped=performance.now()
   return stop.apply(this,arguments)
  }
  const store=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){
   store.call(this,key,value)
   if(key!==slot)return
   const data=JSON.parse(value).data
   if(data?.area==='vault')timing.platform.push(data)
   if(data?.area==='roof'){
    timing.saved??=performance.now()
    timing.saves++
   }
  }
 },{slot,bytes:statSync('public/crossing/legion-reply.mp3').size,meters:still?999999:501})
 await page.goto(new URL(lang+'/?cm-retry=1#domain-2',site).href,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').click()
 const use=page.locator('.cr-use.cr-live')
 const detail=page.locator('.cr-detail')
 if(!still){
  // Walk the bend, then actually reload the checkpoint written by the game.
  await detail.filter({hasText:'Cable'}).waitFor()
  await page.keyboard.down('w')
  try{await use.waitFor({timeout:12000})}finally{await page.keyboard.up('w')}
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))))
  const saves=await page.evaluate(()=>window.cableProbe.platform)
  assert.deepEqual(saves,[{area:'vault',food:7,meters:504,count:12,bells:3,cups:0,hp:869,encore:true}])
  await page.reload({waitUntil:'domcontentloaded'})
  // cm-retry is consumed on first entry. On an ordinary #domain-2 reload
  // the primary button starts a new visit, so select Continue for slot 02.
  await page.locator('#card[open] button').filter({hasText:/· 02$/}).click()
  await page.locator('.cr-objective').filter({hasText:'12/12'}).waitFor({timeout:20000})
 }
 await use.waitFor()
 assert.equal(await detail.textContent(),still?'Afferra la maniglia del cavo':'Grab the zipline handle')
 assert.doesNotMatch(await page.locator('.cr-caption').textContent(),/Sali entrambe|Climb both/)
 await page.waitForFunction(()=>window.cableProbe.seconds)
 // Pause at the first paint of the spoken line instead of polling a
 // short-lived caption from another process on a software GPU.
 await page.evaluate(()=>{
  const probe=window.cableProbe,caption=document.querySelector('.cr-caption')
  const skip=document.querySelector('.cr-skip')
  const orphan=new MutationObserver(()=>{
   if(skip.hidden)return
   orphan.disconnect()
   // Compatibility click delivered at the new location without a down.
   skip.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1}))
   probe.retargeted=true
  })
  orphan.observe(skip,{attributes:true,attributeFilter:['hidden']})
  new MutationObserver(()=>{
   const words=caption.querySelector('.cm-words')?.textContent
   if(!words)return
   probe.captions.push(words)
   if(probe.captions.length===1)requestAnimationFrame(()=>{
    window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP'}))
    window.dispatchEvent(new KeyboardEvent('keyup',{code:'KeyP'}))
   })
  }).observe(caption,{childList:true})
 })
 await use.tap()
 const expected=still?'VAFFANCULO!':'FUCK YOU!'
 const caption=page.locator('.cm-words').filter({hasText:expected})
 const resume=page.locator('[data-scene="pause"] .cr-main')
 try{
  await resume.waitFor({timeout:15000})
  assert.equal(await caption.count(),1)
 }catch(error){
  console.error('Cable failure',engine.name(),JSON.stringify(await page.evaluate(()=>({
   probe:window.cableProbe,lang:document.documentElement.lang,
   objective:document.querySelector('.cr-objective')?.textContent,
   caption:document.querySelector('.cr-caption')?.textContent
  }))),issues)
  throw error
 }
 await page.waitForTimeout(1450)
 assert.equal(await page.evaluate(()=>window.cableProbe.saves),0)
 await resume.click()
 await page.waitForFunction(()=>window.cableProbe.saved,null,{timeout:16000})
 const {timing,data}=await page.evaluate(slot=>({timing:window.cableProbe,data:JSON.parse(localStorage.getItem(slot)).data}),slot)
 console.log('Rome cable',engine.name(),lang,JSON.stringify(timing))
 assert.equal(timing.saves,1)
 assert.deepEqual(timing.platform,[])
 assert(timing.retargeted)
 assert.equal(timing.takes.length,2)
 const [first,second]=timing.takes
 assert.equal(first.seek,0)
 assert(Math.abs(first.lead-(still?1.08:2.26))<.08)
 assert(second.seek>0&&second.seek<timing.seconds)
 assert(second.at-first.stopped>=1400)
 const active=timing.saved-second.at+first.stopped-first.at
 assert(active>=(still?3750:5750)&&active<(still?5600:7600))
 assert.deepEqual([data.area,data.meters,data.count,data.bells,data.food,data.hp,data.encore],['roof',0,12,3,7,869,true])
 await page.waitForFunction(label=>document.querySelector('.cr-objective')?.textContent===label,still?'Terrazza':'Rooftop')
 assert.equal(await caption.count(),0)
 assert.deepEqual(issues,[])
 console.log('PASS · Rome XII cable, subtitle, pause, spoken resume and single landing',engine.name(),Math.round(active),'ms',still?'legacy save':'platform reload')
}finally{await browser.close()}
