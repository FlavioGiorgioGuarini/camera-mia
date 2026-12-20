import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.env.MAC_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 for(const [lang,action] of [['it','resume'],['ar','enter'],['fr','offline']]){
  const page=await browser.newPage({locale:lang,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block'})
  try{
   const errors=[],scripts=[],art=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{
    Object.defineProperty(navigator,'connection',{value:{saveData:true}})
    localStorage.setItem('cm.graphics.1','low')
   })
   let allowRoom
   const gate=new Promise(r=>allowRoom=r)
   // A missing cosmetic asset used to abort the entire studio after the
   // visitor had already clicked the file. The relief ships with the room.
   if(action==='enter')await page.route('**/art/visionoir.svg',route=>{
    art.push(route.request().url())
    return route.abort('failed')
   })
   await page.route('**/_astro/room.*.js',async route=>{
    scripts.push(route.request().url())
    await gate
    if(action==='offline')await route.abort()
    else await route.continue()
   })
   await page.goto(new URL(lang+'/',site).href,{waitUntil:'domcontentloaded'})
   await page.locator('html[data-arriving=active] #macWake').tap()
   const start=Date.now(),file=page.locator('#cameraFile')
   await file.waitFor({timeout:4500})
   const ms=Date.now()-start
   assert.equal(await file.getAttribute('aria-busy'),'true')
   assert.equal(scripts.length,1)
   await file.tap()
   if(action==='resume'){
    await page.locator('#resumeFile').tap()
    await page.locator('#macCV[open] .paperText').waitFor()
    // Interrupt the renderer before the asynchronously furnished room
    // has finished installing its regular loss/recovery listeners.
    await page.route('**/room/dyson.glb',async route=>{
     await page.waitForFunction(()=>window.earlyLoss)
     await route.continue()
    })
    await page.evaluate(()=>{
     const world=document.querySelector('#world')
     const observer=new MutationObserver(()=>{
      const canvas=world.querySelector('canvas')
      if(!canvas)return
      observer.disconnect()
      const gl=canvas.getContext('webgl2')
      const ext=gl.getExtension('WEBGL_lose_context')
      if(!ext)throw Error('Missing WEBGL_lose_context')
      canvas.addEventListener('webglcontextlost',()=>{window.earlyLoss=true},{once:true})
      window.restoreEarly=()=>new Promise((resolve,reject)=>{
       const timer=setTimeout(()=>reject(Error('Mac restore timeout')),10000)
       canvas.addEventListener('webglcontextrestored',()=>{
        clearTimeout(timer);resolve()
       },{once:true})
       ext.restoreContext()
      })
      ext.loseContext()
     })
     observer.observe(world,{childList:true})
    })
   }
   if(action==='enter')await page.evaluate(()=>{
    window.dispatchEvent(new PageTransitionEvent('pagehide',{persisted:true}))
    // When the faster Finder beats window.load, the initial pageshow can
    // arrive after the simulated suspension. It is not a cache restore.
    window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:false}))
   })
   allowRoom()
   await page.waitForSelector('#cameraFile:not([aria-busy])',{state:'attached'})
   if(action==='enter'){
    assert.equal(await page.locator('html').getAttribute('data-arriving'),'desktop')
    assert.equal(await page.evaluate(()=>document.activeElement?.id),'cameraFile')
    await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})))
   }
   if(action==='resume'){
    await page.waitForFunction(()=>window.earlyLoss)
    assert(await page.locator('#macCV[open]').isVisible())
    assert(await page.evaluate(()=>document.activeElement?.closest('#macCV')!==null))
    await page.keyboard.press('Escape')
    await file.tap()
    await page.waitForSelector('#macFault[open],html:not([data-arriving]) #visit[open] #menu')
    assert.equal(await page.locator('#macFault[open]').count(),1,'opened the studio with a lost renderer')
    await page.locator('#macFault [data-dismiss]').tap()
    assert(await file.isVisible())
    await page.evaluate(()=>window.restoreEarly())
    await file.tap()
   }
   if(action==='offline'){
    await page.locator('#macFault[open] [data-dismiss]').tap()
    await page.locator('#letterFile').tap()
    await page.locator('#macLetter[open] article').waitFor()
   }else{
    await page.waitForSelector('html:not([data-arriving]) #visit[open] #menu, #macFault[open]')
    assert.equal(await page.locator('#macFault[open]').count(),0,'studio unavailable after '+action+' · '+art)
    assert.deepEqual(art,[],'standalone artwork request during startup')
    assert(await page.locator('#world canvas').evaluate(c=>!c.getContext('webgl2').isContextLost()&&c.width>1&&c.height>1))
    assert.equal(await page.locator('#world canvas').count(),1)
    assert.equal(scripts.length,1)
   }
   assert.deepEqual(errors,[])
   console.log('PASS ·',engine.name(),lang,action,'desktop after',ms,'ms with room module held')
  }finally{await page.close()}
 }
}finally{await browser.close()}
