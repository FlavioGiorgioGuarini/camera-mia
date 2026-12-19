import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.env.MAC_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 for(const [lang,action] of [['it','resume'],['ar','enter'],['fr','offline']]){
  const page=await browser.newPage({locale:lang,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block'})
  try{
   const errors=[],scripts=[]
   page.on('pageerror',e=>errors.push(e.message))
   await page.addInitScript(()=>{
    Object.defineProperty(navigator,'connection',{value:{saveData:true}})
    localStorage.setItem('cm.graphics.1','low')
   })
   let allowRoom
   const gate=new Promise(r=>allowRoom=r)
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
   }
   allowRoom()
   await page.waitForSelector('#cameraFile:not([aria-busy])',{state:'attached'})
   if(action==='resume'){
    assert(await page.locator('#macCV[open]').isVisible())
    assert(await page.evaluate(()=>document.activeElement?.closest('#macCV')!==null))
    await page.keyboard.press('Escape')
    await file.tap()
   }
   if(action==='offline'){
    await page.locator('#macFault[open] [data-dismiss]').tap()
    await page.locator('#letterFile').tap()
    await page.locator('#macLetter[open] article').waitFor()
   }else{
    await page.waitForSelector('html:not([data-arriving]) #visit[open] #menu')
    assert.equal(await page.locator('#world canvas').count(),1)
    assert.equal(scripts.length,1)
   }
   assert.deepEqual(errors,[])
   console.log('PASS ·',engine.name(),lang,action,'desktop after',ms,'ms with room module held')
  }finally{await page.close()}
 }
}finally{await browser.close()}
