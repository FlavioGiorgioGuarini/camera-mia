// Isolate the ocean loop by its buffer format and observe actual playback, not mixer flags.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
 const page=await browser.newPage({locale:'it-IT',viewport:{width:1024,height:576},serviceWorkers:'block',reducedMotion:'reduce'})
 const issues=[]
 page.on('pageerror',error=>issues.push(error.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  const sources=new Set(),contexts=new WeakSet()
  let sessions=0,id=0
  const proto=AudioBufferSourceNode.prototype,start=proto.start
  proto.start=function(...args){
   const result=start.apply(this,args)
   if(this.loop&&this.buffer?.duration===11&&this.buffer.sampleRate===24000){
    if(!contexts.has(this.context)){contexts.add(this.context);sessions++}
    const n=++id
    sources.add(n)
    this.addEventListener('ended',()=>sources.delete(n),{once:true})
   }
   return result
  }
  window.coast=()=>({playing:sources.size,started:id,sessions})
 })
 page.setDefaultTimeout(45000)
 await page.goto(new URL('it/',site).href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 await page.keyboard.press('Enter')
 await page.locator('#cameraFile').click()
 const room='html:not([data-arriving]) #visit[open]:not(.atSea) #menu'
 const check=async playing=>{
  await page.waitForFunction(n=>window.coast().playing===n,playing,{timeout:8500})
  assert.equal(await page.evaluate(()=>window.coast().sessions),1)
 }
 await page.waitForSelector(room)
 await check(1)
 const studio=page.locator('#world canvas').first()
 const drawing=()=>studio.evaluate(c=>[c.width,c.height])
 const initial=await drawing()
 assert(initial.every(d=>d>1))
 for(let i=0;i<5;i++){
  await page.click('#toDomain')
  await page.click('#card[open] #body details summary')
  await page.locator('#card #body details button').nth(9).click()
  await page.waitForSelector('.cr-ui:not([hidden])')
  await check(0)
  assert.equal(await page.locator('#game .cr-shell>canvas').count(),1)
  assert.deepEqual(await drawing(),[1,1])
  if(i===2){
   await page.setViewportSize({width:576,height:1024})
   await page.evaluate(()=>window.dispatchEvent(new Event('resize')))
   assert.deepEqual(await drawing(),[1,1])
  }
  if(i===2)await page.evaluate(()=>document.querySelector('#game').close())
  else if(i%2)await page.keyboard.press('Escape')
  else await page.locator('.cr-nav .cr-round').nth(1).click()
  await page.waitForSelector(room)
  await page.waitForSelector('#game .cr-shell',{state:'detached'})
  await check(1)
  const [width,height]=await drawing()
  assert(width>1&&height>1&&Math.abs(width/height-(i<2?16/9:9/16))<.01)
  assert.equal(await page.locator('#game[open],#card[open],#visit.through,#game canvas').count(),0)
 }
 assert.deepEqual(issues,[])
 console.log('PASS · five DOMAIN returns',await page.evaluate(()=>window.coast()))
}finally{await browser.close()}
