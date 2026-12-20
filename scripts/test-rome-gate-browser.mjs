import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {slot} from '../src/lib/crossing/chapters.ts'

const site=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const engine=process.env.IX_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',reducedMotion:'no-preference',
  isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
 page.setDefaultTimeout(75000)
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
 await page.addInitScript(slot=>{
  localStorage.setItem('cm.graphics.1','low')
  localStorage.setItem(slot,JSON.stringify({chapter:2,data:{area:'street',food:7,meters:999999,count:0,bells:3,hp:869}}))
  const timing=window.gate={frames:0,saves:0}
  // The final noisy heel strike is queued 4.686 s ahead of the first frame.
  const play=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(at,offset){
   if(offset===.19&&at-this.context.currentTime>4.5)timing.start??=performance.now()
   return play.apply(this,arguments)
  }
  // Impose a slow display cadence only on the crossing, leaving the input,
  // audio clock, physics clamp and actual WebGL renderer intact.
  const raf=requestAnimationFrame.bind(window)
  window.requestAnimationFrame=callback=>{
   if(!timing.start||timing.saved)return raf(callback)
   return raf(function deliver(now){
    if(now-(timing.last??timing.start)<118){raf(deliver);return}
    timing.last=now;timing.frames++
    callback(now)
   })
  }
  const store=Storage.prototype.setItem
  Storage.prototype.setItem=function(key,value){
   store.call(this,key,value)
   if(key===slot&&JSON.parse(value).data?.area==='vault'){
    timing.saved??=performance.now()
    timing.saves++
   }
  }
 },slot)
 await page.goto(new URL('it/?cm-retry=1#domain-2',site).href,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').click()
 await page.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('Colosseo'))
 await page.keyboard.press('KeyE')
 await page.waitForFunction(()=>window.gate.saved,null,{timeout:35000})
 await page.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('0/12'))
 const {timing,data}=await page.evaluate(slot=>({timing:window.gate,data:JSON.parse(localStorage.getItem(slot)).data}),slot)
 const ms=Math.round(timing.saved-timing.start)
 console.log('Rome XII',engine.name(),ms,'ms to vault',JSON.stringify(timing))
 assert(ms>=5100&&ms<=7600&&timing.frames>0,JSON.stringify(timing))
 assert.equal(timing.saves,1)
 assert.deepEqual([data.area,data.meters,data.count,data.bells,data.food,data.hp],['vault',10,0,3,7,869])
 await page.keyboard.press('KeyP')
 await page.locator('[data-scene="pause"] .cr-main').click()
 await page.keyboard.down('KeyW')
 await page.locator('.cr-use.cr-live').waitFor()
 await page.keyboard.up('KeyW')
 assert.deepEqual(issues,[])
 console.log('PASS · Rome XII slow frames, one save, pause and first relic within reach',engine.name())
}finally{await browser.close()}
