import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.env.ARCADE_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 const locale=process.env.ARCADE_LOCALE||'it'
 const page=await browser.newPage({locale,viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const issues=[]
 page.on('pageerror',e=>issues.push(e.stack||e.message))
 page.setDefaultTimeout(45000)
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
 })
 await page.goto(new URL(locale+'/',site).href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 await page.locator('#macWake').tap()
 const icon=page.locator('#arcadeFile')
 await icon.waitFor()
 const media=()=>page.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name).filter(name=>name.includes('arcade-mac')))
 assert.deepEqual(await media(),[])
 await icon.tap()
 const modal=page.locator('#macArcade[open]')
 const back=modal.locator('.arc-back')
 const games=modal.locator('[data-machine]')
 await games.first().waitFor()
 assert.equal(await games.count(),4)
 for(const name of ['chords','patience','wire','rally']){
  await modal.locator('[data-machine='+name+']').tap()
  if(name==='patience'){
   const draw=modal.locator('[data-pile="11"] button')
   assert.equal(await draw.textContent(),'24')
   await draw.tap()
   assert.equal(await draw.textContent(),'23')
   await modal.locator('.arc-undo').tap()
   assert.equal(await draw.textContent(),'24')
  }else{
   const start=modal.locator('.arc-play')
   await start.tap()
   assert(!await start.isVisible())
   await page.keyboard.press('ArrowDown')
   await page.keyboard.press('KeyP')
   await start.waitFor()
   await start.tap()
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
   await start.waitFor()
   if(name==='rally'){
    await page.evaluate(async()=>{
     const buttons=Array.from({length:17},()=>({pressed:false,value:0,touched:false}))
     const pad={index:0,mapping:'standard',connected:true,id:'Arcade controller',axes:[0,0,0,0],buttons}
     Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>pad.connected?[pad]:[]})
     const frame=()=>new Promise(requestAnimationFrame)
     window.dispatchEvent(Object.assign(new Event('gamepadconnected'),{gamepad:pad}))
     window.dispatchEvent(new Event('focus'))
     await frame();await frame()
     buttons[9].pressed=true;buttons[9].value=1
     await frame();await frame()
     buttons[9].pressed=false;buttons[9].value=0
     await frame()
     window.disconnectPad=()=>{pad.connected=false}
    })
    await start.waitFor({state:'hidden',timeout:4000})
    await page.evaluate(()=>window.disconnectPad())
    await start.waitFor({timeout:4000})
    console.log('PASS · virtual controller start and disconnect pause')
   }
   await modal.locator('.arc-reset').tap()
  }
  for(const [width,height] of [[320,568],[844,390],[1280,790]]){
   await page.setViewportSize({width,height})
   const size=await modal.evaluate(d=>{
    const f=d.querySelector('.arc-field').getBoundingClientRect()
    return [f.width,f.height,d.scrollWidth-d.clientWidth]
   })
   assert(size[0]>180&&size[1]>142&&size[2]<3,name+' '+width+' '+size)
  }
  await back.tap()
 }
 await page.keyboard.press('Escape')
 await modal.waitFor({state:'hidden'})
 await page.locator('#arcadeFile:focus').waitFor()
 await page.locator('#resumeFile').tap()
 await page.locator('#macCV[open]').waitFor()
 assert.deepEqual(issues,[])
 console.log('PASS ·',engine.name(),locale,'desktop icon, deferred load, four games, pause, compact screens and CV after closing')
}finally{await browser.close()}
