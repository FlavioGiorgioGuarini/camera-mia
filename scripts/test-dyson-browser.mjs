import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {shot} from './qa-shot.mjs'

const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const issues=[]
try{
 const page=await browser.newPage({locale:'it-IT',viewport:{width:1152,height:648},
  reducedMotion:'no-preference',serviceWorkers:'block'})
 page.setDefaultTimeout(90000)
 page.on('pageerror',err=>issues.push(err.message))
 page.on('console',m=>{
  if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|Couldn't load texture|Dyson Hot\+Cool/i.test(m.text()))issues.push(m.text())
 })
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  window.roomFrames=0
  const gl=WebGL2RenderingContext.prototype,clear=gl.clear
  gl.clear=function(...args){
   if(this.canvas.closest?.('#world'))window.roomFrames++
   return clear.apply(this,args)
  }
 })
 const loaded=page.waitForResponse(r=>new URL(r.url()).pathname.endsWith('/room/dyson.glb')&&r.ok())
 await page.goto(site.href,{waitUntil:'domcontentloaded'})
 const locales=await page.locator('link[hreflang]').evaluateAll(nodes=>nodes.map(n=>n.hreflang))
 assert.equal(new Set(locales).size,14)
 for(const path of ['',...locales.map(lang=>lang+'/')]){
  const response=await page.request.get(new URL(path,site).href)
  assert(response.ok(),path)
  const html=await response.text()
  await response.dispose()
  assert(!/shonci|magrinho|chegou\s*3|jMcV_OP8LSw/i.test(html),'obsolete tribute in '+path)
  const entry=html.match(/<p\b[^>]*data-dyson-credit[^>]*>([\s\S]*?)<\/p>/i)?.[1]??''
  assert(/Dyson Hot\+Cool Fan/.test(entry)&&/Mr\. Max/.test(entry)&&/CC BY 4\.0/.test(entry),'Dyson credit in '+path)
 }
 console.log('PASS · Dyson attribution and retired tribute checked on root + 14 locales')
 await page.waitForSelector('html[data-arriving=ready]')
 await page.keyboard.press('Enter')
 await page.locator('#cameraFile').click()
 const menu=page.locator('html:not([data-arriving]) #visit[open]:not(.atSea) #menu')
 await menu.waitFor()
 const fan=await loaded
 assert.equal((await fan.body()).toString('ascii',0,4),'glTF')
 const room=page.locator('#visit[open] #world canvas:visible').first()
 const control=page.locator('#card[open][data-item=bed] .airControl')
 async function bed(on){
  await menu.click()
  await page.locator('#body').getByRole('button',{name:'Letto',exact:true}).click()
  await control.waitFor()
  assert.equal(await control.getAttribute('aria-pressed'),String(on))
 }
 async function reveal(name){
  await page.locator('#card[open]').waitFor({state:'hidden'})
  await room.waitFor()
  // Match the room's 60 ms simulation cap even under software WebGL.
  await page.evaluate(()=>new Promise(resolve=>{
   let previous=performance.now(),seconds=0
   const next=now=>{
    seconds+=Math.min(.06,(now-previous)/1000);previous=now
    if(seconds>1.3)resolve()
    else requestAnimationFrame(next)
   }
   requestAnimationFrame(next)
  }))
  assert(await room.evaluate(canvas=>canvas.width>0&&canvas.height>0&&window.roomFrames>0))
  assert(await menu.isVisible())
  await shot(page,name)
 }
 await bed(false)
 await page.locator('#card[open] .dismiss').click()
 await reveal('Bed')
 await bed(false)
 await control.click()
 await reveal('Dyson')
 await page.setViewportSize({width:393,height:808})
 await reveal('DysonPortrait')
 await bed(true)
 await control.click()
 await reveal('DysonStopped')
 await bed(false)
 assert.deepEqual(issues,[])
 console.log('PASS · rendered bedroom, Dyson GLB, fan on, persisted switch and off')
}catch(error){
 console.error('Bedroom diagnostics',issues.slice(0,6))
 throw error
}finally{await browser.close()}
