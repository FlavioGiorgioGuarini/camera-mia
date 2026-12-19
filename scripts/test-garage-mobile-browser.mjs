// Run against the local preview. GARAGE_ENGINE=webkit tests the WebKit
// engine on the host. This does not reproduce physical device memory limits.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.env.GARAGE_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 const page=await browser.newPage({viewport:{width:440,height:810},deviceScaleFactor:3,
  isMobile:true,hasTouch:true,locale:'en-US',serviceWorkers:'block',reducedMotion:'no-preference'})
 page.setDefaultTimeout(75000)
 const errors=[],garage=[],documents=[]
 page.on('pageerror',err=>errors.push(err.message))
 page.on('console',m=>{
  if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|Garage model|Garage keypad|THREE.GLTFLoader: Couldn't load/i.test(m.text()))errors.push(m.text())
 })
 page.on('request',req=>{
  if(req.isNavigationRequest()&&req.frame()===page.mainFrame())documents.push(req.url())
  if(req.url().includes('/crossing/garage'))garage.push(new URL(req.url()).pathname.split('crossing/')[1])
 })
 page.on('response',res=>{if(res.status()>=400)errors.push([res.status(),res.url()])})
 const objective=page.locator('.cr-objective'),use=page.locator('.cr-use')
 const option=n=>page.locator('.cr-choices button').nth(n-1)
 const saved=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data)
 async function resume(){
  await page.locator('html[data-arriving=ready]').waitFor()
  await page.locator('#macWake').tap()
  await page.locator('#cameraFile').tap()
  await page.locator('html:not([data-arriving]) #visit[open] #toDomain').tap()
  await page.locator('#card[open] .primary').tap()
 }
 await page.addInitScript(()=>{
  // With speculative requests off, the network log also tests load order.
  Object.defineProperty(navigator,'connection',{value:Object.assign(new EventTarget(),{saveData:true})})
  localStorage.setItem('cm.graphics.1','cinematic')
  if(!localStorage.getItem('cm.crossing.1'))localStorage.setItem('cm.crossing.1',JSON.stringify({
   chapter:2,data:{area:'store',food:0,cups:0,meters:0,hp:1200,count:0,bells:0}
  }))
  window.losses=0
  window.addEventListener('webglcontextlost',()=>window.losses++,true)
 })
 await page.goto(new URL('en/',site).href,{waitUntil:'domcontentloaded'})
 await resume()
 await objective.filter({hasText:'0/3'}).waitFor()
 await page.keyboard.down('KeyD')
 try{await objective.filter({hasText:'GARAGE'}).waitFor()}finally{await page.keyboard.up('KeyD')}
 await page.locator('.cr-nav .cr-round').first().tap()
 await page.locator('[data-scene=pause] .cr-main').tap()
 await use.tap()
 await page.locator('[data-rm-garage=pin]').waitFor()
 for(const digit of '141103')await option(digit==='0'?11:+digit).tap()
 await page.locator('[data-rm-boarding]').waitFor({state:'attached'})
 assert.equal((await saved()).garageUnlocked,true)
 // Force the document interruption at the point where a phone might stop it.
 await page.reload({waitUntil:'domcontentloaded'})
 await resume()
 await objective.filter({hasText:'GARAGE'}).waitFor()
 assert.equal(await page.locator('[data-rm-boarding]').count(),0)
 await use.tap()
 await page.locator('[data-rm-boarding=open]').waitFor()
 assert(garage.includes('garage/elevator-lite.glb'))
 assert(!garage.some(r=>/full-|factory|hellcat|compact|garage-redline/.test(r)))
 await use.tap()
 await page.locator('[data-rm-garage=show]').waitFor()
 await page.locator('.rm-transfer').waitFor({state:'hidden'})
 assert(!/⚠/.test(await page.locator('.rm-panel').innerText()))
 assert(garage.some(r=>r.endsWith('/dodge.glb')))
 assert(garage.some(r=>r.includes('garage-redline')))
 assert(!garage.some(r=>/full-|hellcat|panda|ferrari|diablo|twingo/.test(r)&&!r.includes('stills')))
 // Hold the first two race tracks while leaving the showroom and switching
 // to inspection. A later confirmed selection must still load the real mix.
 await page.evaluate(()=>{
  const original=window.fetch
  window.cancelledTracks=0
  window.trackRequests=0
  window.fetch=(url,options)=>{
   if(String(url).includes('/garage/hellcat.mp3')&&++window.trackRequests<=2){
    return new Promise((_,reject)=>{
     options.signal.addEventListener('abort',()=>{
      window.cancelledTracks++
      reject(options.signal.reason)
     },{once:true})
    })
   }
   return original.call(window,url,options)
  }
 })
 await option(5).tap()
 await page.waitForFunction(()=>window.trackRequests===1,null,{timeout:10000})
 await option(6).tap()
 assert.equal(await page.evaluate(()=>window.cancelledTracks),1)
 await objective.filter({hasText:'GARAGE'}).waitFor()
 await use.tap()
 await page.locator('[data-rm-boarding=open]').waitFor()
 await use.tap()
 await page.locator('[data-rm-garage=show]').waitFor()
 await page.locator('.rm-transfer').waitFor({state:'hidden'})
 await option(3).tap()
 await option(4).tap()
 await option(5).tap()
 await page.waitForFunction(()=>window.trackRequests===2,null,{timeout:10000})
 await option(7).tap()
 await page.locator('.rm-orbit').waitFor()
 assert.equal(await page.evaluate(()=>window.cancelledTracks),2)
 await page.keyboard.press('Digit6')
 await page.locator('.rm-orbit').waitFor({state:'detached'})
 await option(5).tap()
 await page.locator('[data-rm-garage]').waitFor({state:'detached'})
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.area==='street')
 const state=await saved()
 assert.deepEqual(state.build,{id:'dodge',paint:1,tune:1})
 assert.equal(state.garageUnlocked,undefined)
 assert(garage.some(r=>r.endsWith('/hellcat.mp3')))
 assert.equal(await page.evaluate(()=>window.losses),0)
 assert.deepEqual(documents,[new URL('en/',site).href,new URL('en/',site).href],
  'Unexpected navigation during garage recovery: '+JSON.stringify(documents))
 assert(!garage.some(r=>/full-/.test(r)))
 assert.deepEqual(errors,[])
 console.log('PASS ·',engine.name(),'touch, pause, PIN, explicit reload, resume, lift, garage, two cancelled tracks, inspection, street')
}finally{await browser.close()}
