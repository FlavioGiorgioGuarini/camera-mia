// A tap can finish just before the browser updates its viewport. Observe
// renderer writes and the real boat → forest transition in the same visit.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.argv[3]==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 const p=await browser.newPage({locale:'it-IT',serviceWorkers:'block',viewport:{width:393,height:852},hasTouch:true})
 const errors=[]
 p.on('pageerror',error=>errors.push(error.message))
 await p.goto(new URL('it/#domain-0',site).href,{waitUntil:'domcontentloaded'})
 await p.locator('#card[open] .primary').tap()
 const canvas=p.locator('.cr-shell > canvas[aria-label=Domain]')
 const skip=p.locator('.cr-ui:not([hidden]) .cr-skip')
 await skip.waitFor({timeout:60000})
 const count=()=>canvas.evaluate(c=>{
  const observer=new MutationObserver(()=>{})
  observer.observe(c,{attributes:true,attributeFilter:['width','height']})
  for(let i=0;i<8;i++)window.dispatchEvent(new Event('resize'))
  const writes=observer.takeRecords().length
  observer.disconnect()
  return writes
 })
 const portrait=await count()
 await p.setViewportSize({width:852,height:393})
 await p.waitForFunction(()=>{const c=document.querySelector('.cr-shell > canvas');return c.width>c.height})
 const landscape=await count()
 await skip.evaluate(button=>button.addEventListener('pointerup',()=>{
  window.dispatchEvent(new Event('orientationchange'))
  window.dispatchEvent(new Event('resize'))
 },{once:true}))
 await skip.tap()
 // Keep the response deadline below the unskipped prologue. A software GPU
 // may then need considerably longer to compile and show the actual forest.
 await p.locator('.cr-mark').filter({hasText:/\/\s*01/}).waitFor({state:'attached',timeout:20000})
 await p.locator('.cr-ui:not([hidden]) .cr-objective').filter({hasText:/Fogli/}).waitFor({timeout:60000})
 const observed={portrait,landscape,errors}
 console.log(engine.name(),observed)
 assert.deepEqual(observed,{portrait:0,landscape:0,errors:[]})
}finally{await browser.close()}
