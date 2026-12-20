// Exercise a local Astro preview with an isolated browser context and a test save.
import assert from 'node:assert/strict'
import {firefox,chromium,webkit} from 'playwright'
const engine=process.argv[2]||'firefox'
const address='http://127.0.0.1:4321/camera-mia/it/'
const browser=await ({firefox,chromium,webkit})[engine].launch({
 headless:process.env.HEADED!=='1',
 executablePath:process.env.BROWSER_PATH||undefined
})
try{
 const ctx=await browser.newContext({viewport:{width:960,height:640},reducedMotion:'reduce'})
 const p=await ctx.newPage()
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 p.on('response',r=>{if(r.status()>=400)errors.push([r.status(),new URL(r.url()).pathname])})
 p.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Error creating WebGL context/i.test(m.text()))errors.push(m.text().slice(0,160))})
 p.setDefaultTimeout(75000)
 console.log(engine,browser.version())
 await p.addInitScript(()=>{
  if(!localStorage.getItem('cm.crossing.1')){
   localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:2,data:{area:'vault',food:7,meters:16,count:0,bells:3}}))
  }
  window.roomFrames=0
  const compressor=AudioContext.prototype.createDynamicsCompressor
  AudioContext.prototype.createDynamicsCompressor=function(){
   window.mixContext=this
   return compressor.call(this)
  }
  const gl=WebGL2RenderingContext.prototype,clear=gl.clear
  gl.clear=function(...args){
   if(this.canvas.closest?.('#world'))roomFrames++
   return clear.apply(this,args)
  }
 })
 await p.goto(address+'?cm-retry=1#domain-2')
 const opened=p.locator('#card[open] .primary')
 await opened.waitFor()
 const epoch=await p.evaluate(()=>performance.timeOrigin)
 const webgl=await p.evaluate(()=>{
  const g=document.createElement('canvas').getContext('webgl2')
  if(!g)return false
  g.getExtension('WEBGL_lose_context')?.loseContext()
  return true
 })
 assert(webgl,'WebGL2 unavailable on this runner')
 await opened.click()
 await p.waitForSelector('.cr-use.cr-live')
 await p.locator('.cr-nav button').first().click()
 await p.waitForSelector('.cr-panel .cr-main')
 await p.locator('.cr-panel .cm-tab[data-page=screen]').click()
 await p.locator('.cr-panel [data-graphics]').selectOption('medium')
 await p.locator('.cr-panel .cr-main').click()
 console.log('After graphics selection',await p.evaluate(()=>({
  audio:window.mixContext?.state,visible:!document.hidden,
  active:!!document.querySelector('.cr-ui:not([hidden])'),
  waiting:!!document.querySelector('.cr-main[aria-busy]')
 })))
 await p.locator('.cr-use.cr-live').click()
 await p.waitForFunction(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.count===1)
 await p.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('1/12'))
 // On direct entry the room is built for the first time on exit. Delay
 // its module long enough to check the frame that precedes the first paint.
 const roomModule=/\/room\.[^/]+\.js(?:\?.*)?$/
 let release
 const gate=new Promise(resolve=>{release=resolve})
 await p.route(roomModule,async route=>{await gate;await route.continue()})
 await p.keyboard.press('Escape')
 try{
  await p.waitForSelector('#visit[data-returning] .bootMeter',{timeout:6000})
  assert.equal(await p.locator('#macWake').isVisible(),false)
  assert.equal(await p.locator('.signature').isVisible(),false)
  assert.equal(await p.locator('.machineStage').evaluate(el=>getComputedStyle(el).backgroundImage),'none')
 }finally{release()}
 await p.waitForSelector('html:not([data-arriving]) #visit[open] #menu')
 await p.unroute(roomModule)
 assert.equal(await p.locator('#visit[data-returning]').count(),0)
 await p.waitForFunction(()=>roomFrames>=4)
 assert.equal(await p.evaluate(()=>performance.timeOrigin),epoch)
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.count),1)
 assert.equal(await p.evaluate(()=>localStorage.getItem('cm.graphics.1')),'medium')
 console.log('Colosseum pickup, pause, quality, Esc, save and studio rendering passed')
 await p.goto(address+'?inspect=mx-master-4')
 const pad=p.locator('[data-mx-ring]'),ring=p.locator('[data-mx-radial]')
 await pad.click()
 await ring.waitFor()
 assert.equal(await ring.locator('[data-mx-action]').count(),4)
 await p.keyboard.press('Escape')
 await ring.waitFor({state:'hidden'})
 assert(await pad.isVisible())
 await pad.click()
 await p.keyboard.press('ArrowRight')
 assert.equal(await p.evaluate(()=>document.activeElement?.dataset.mxAction),'tour')
 await p.keyboard.press('Enter')
 const parts=new Set()
 for(let n=1;n<=4;n++){
  await p.waitForSelector('[data-mx-guide][data-state=manual][data-step="'+n+'"]')
  const ids=await p.locator('[data-mx-tour=detail]').evaluateAll(buttons=>buttons.map(b=>b.dataset.part))
  ids.forEach(id=>parts.add(id))
  if(n<4)await p.locator('[data-mx-tour=next]').click()
 }
 assert.equal(parts.size,12)
 await p.locator('[data-mx-tour=detail]').first().click()
 await p.keyboard.press('Escape')
 await p.waitForSelector('#card[open]',{state:'detached'})
 await p.waitForSelector('#visit[open] #menu')
 assert(await p.evaluate(()=>JSON.parse(localStorage.getItem('cm.trophies.2')).earned['room.exploded']>0))
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.count),1)
 assert.deepEqual(errors,[])
 console.log('Master 4, radial controls, four stops, twelve parts, reduced motion, trophy and Esc passed')
 // Both the pin in the room and the "String lights" button are inspections.
 const garland=p.locator('#body [data-channel="garland"] button')
 const keys=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cm.trophies.2')).earned)
 const enterLamp=async()=>{
  await p.click('#menu')
  await p.locator('#body button').filter({hasText:/^Luci dello studio$/}).click()
  await garland.waitFor()
 }
 await p.evaluate(()=>{window.lightAwards=[];window.addEventListener('cm:trophy',event=>window.lightAwards.push(event.detail))})
 await enterLamp()
 assert((await keys())['room.lamp']>0)
 assert(!Object.hasOwn(await keys(),'room.garland'))
 await p.locator('#body .lampDetail').click()
 assert(!Object.hasOwn(await keys(),'room.garland'))
 await garland.click()
 assert.equal(await garland.getAttribute('aria-pressed'),'true')
 const when=(await keys())['room.garland']
 assert(when>0,'String lights close-up did not count toward room collection')
 await garland.click()
 await garland.click()
 await p.keyboard.press('Escape')
 await enterLamp()
 await garland.click()
 assert.equal((await keys())['room.garland'],when)
 assert.deepEqual(await p.evaluate(()=>window.lightAwards),[45,47])
 await p.keyboard.press('Escape')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.count),1)
 console.log('Both light inspections counted once without unlocking the cable on lens zoom')
 // A modal change must not replay the entrance, badge spin or life bar.
 await p.emulateMedia({reducedMotion:'no-preference'})
 await p.goto(address+'?inspect=mx-master-4')
 await pad.waitFor()
 await p.keyboard.press('Escape')
 await p.click('#menu')
 await p.getByRole('button',{name:'Ableton Push 3',exact:true}).last().click()
 const banner='.medal-alert[data-trophy="32"]'
 await p.waitForFunction(selector=>{
  const el=document.querySelector(selector)
  if(!el||getComputedStyle(el).opacity!=='1')return false
  const spin=getComputedStyle(el.querySelector('svg')).transform
  return spin==='none'||new DOMMatrixReadOnly(spin).isIdentity
 },banner,{timeout:4800})
 await p.keyboard.press('Escape')
 await p.waitForSelector('#visit > '+banner,{timeout:2400})
 const resumed=await p.locator(banner).evaluate(el=>({
  visible:getComputedStyle(el).opacity,
  icon:el.querySelector('svg').getAnimations().every(a=>a.playState==='finished'),
  life:parseFloat(getComputedStyle(el,'::after').animationDelay)
 }))
 assert.equal(resumed.visible,'1')
 assert(resumed.icon)
 assert(resumed.life<0,'Progress bar started over on Escape')
 console.log('Trophy animation continued from the Push panel into the room')
 // Closing the note moves its toast out of the dialog, onto the Mac desktop.
 // Keep the 3D controls hidden there, even though the toast remains visible.
 await p.emulateMedia({reducedMotion:'reduce'})
 await p.goto(address)
 await p.waitForSelector('html[data-arriving=ready]')
 await p.keyboard.press('Enter')
 await p.click('#thanksFile')
 const thanks='.medal-alert[data-trophy="68"]'
 await p.waitForSelector('#macThanks[open] > '+thanks,{timeout:3000})
 await p.click('#macThanks header button')
 const desktopToast=p.locator('#visit > '+thanks)
 await desktopToast.waitFor({state:'visible',timeout:2500})
 assert.equal(await desktopToast.locator('strong').innerText(),'Un grazie')
 assert.equal(await p.locator('#menu').isVisible(),false)
 assert((await keys())['room.aunt']>0)
 await p.click('#cameraFile')
 await p.waitForSelector('html:not([data-arriving]) #menu')
 assert.equal(await p.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.count),1)
 console.log('Thank-you trophy stayed visible on the desktop with room controls hidden')
 assert.deepEqual(errors,[])
}finally{await browser.close()}
