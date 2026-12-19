// Isolated profiles. Check interrupted links and real WebGL context loss.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {slot,theatreSlot,theatreId} from '../src/lib/crossing/chapters.ts'

const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.env.RECOVERY_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
const store={chapter:2,data:{area:'store',food:3,cups:1,hp:834,meters:0,bells:0,count:0,garageUnlocked:true}}
const errors=[]
async function shortScreen(){
 const page=await browser.newPage({viewport:{width:568,height:308},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 page.on('pageerror',e=>errors.push(e.message))
 try{
  await page.addInitScript(({slot,store})=>{
   localStorage.setItem(slot,JSON.stringify(store))
   history.replaceState({cmGarageAt:Date.now()},'')
  },{slot,store})
  const langs=['it','en','fr','pt-BR','es','ja','zh-Hans','ar','he','ko','sw','pl','ru','uk']
  for(const lang of langs){
   await page.goto(new URL(lang+'/',site).href,{waitUntil:'domcontentloaded'})
   const action=page.locator('#card[open] .primary')
   await action.waitFor()
   const result=await action.evaluate(async button=>{
    await document.fonts.ready
    const dialog=button.closest('dialog'),r=button.getBoundingClientRect()
    const padding=dialog.getBoundingClientRect().bottom-r.bottom
    const previous=button.previousElementSibling
    return {padding,scroll:dialog.scrollTop,warning:previous?.matches('p')&&previous.getBoundingClientRect().bottom<=r.top,
     reachable:button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
   })
   assert(result.warning&&result.reachable&&!result.scroll&&result.padding>=0,lang+' '+JSON.stringify(result))
   assert.match(await action.textContent(),/02\s*·\s*GARAGE/)
  }
  console.log('PASS ·',engine.name(),langs.length,'return buttons visible after warnings before scrolling')
 }finally{await page.close()}
}
async function directReturn(){
 // Return to the exact chapter once, only when it was actually unlocked.
 for(const [chapter,unlocked,resume] of [[2,true,true],[2,false,false],[1,true,false]]){
  const page=await browser.newPage({locale:'en-US',hasTouch:true,serviceWorkers:'block'})
  page.on('pageerror',e=>errors.push(e.message))
  try{
   await page.addInitScript(({slot,store,unlocked})=>{
    Object.defineProperty(navigator,'connection',{value:{saveData:true}})
    store.data.garageUnlocked=unlocked
    localStorage.setItem(slot,JSON.stringify(store))
    if(!sessionStorage.started){
     sessionStorage.started='1'
     history.replaceState({cmGarageAt:Date.now()},'')
    }
   },{slot,store,unlocked})
   await page.goto(new URL('en/#domain-'+chapter,site).href,{waitUntil:'domcontentloaded'})
   const first=page.locator('#card[open] .primary')
   assert.equal(/continue\s*·\s*02/i.test(await first.innerText()),resume)
   assert.equal(await page.locator('#game[open],#visit[open]').count(),0)
   if(resume){
    await page.reload({waitUntil:'domcontentloaded'})
    assert.doesNotMatch(await first.innerText(),/continue/i)
   }
   // Simulate another boarding where history kept an obsolete timestamp.
   // Refresh only the tab hint and preserve unrelated router state.
   await page.evaluate(()=>{
    history.replaceState({keep:17,cmGarageAt:Date.now()-360000},'')
    sessionStorage.setItem('cm.garage.transfer.1',Date.now()+'|'+location.pathname)
   })
   await page.reload({waitUntil:'domcontentloaded'})
   assert.equal(/continue\s*·\s*02/i.test(await first.innerText()),resume)
   assert.deepEqual(await page.evaluate(()=>[history.state,sessionStorage.getItem('cm.garage.transfer.1')]),[{keep:17},null])
   if(resume){
    await page.reload({waitUntil:'domcontentloaded'})
    assert.doesNotMatch(await first.innerText(),/continue/i)
   }
  }finally{await page.close()}
 }
 console.log('PASS ·',engine.name(),'interrupted lift, stale history, locked garage, independent chapter and one-time offer')
}
async function exercise(phase){
 const page=await browser.newPage({viewport:{width:414,height:810},isMobile:true,hasTouch:true,locale:'it-IT',serviceWorkers:'block'})
 page.setDefaultTimeout(55000)
 let docs=0
 page.on('request',req=>{if(req.isNavigationRequest()&&req.frame()===page.mainFrame())docs++})
 page.on('pageerror',e=>errors.push(e.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|THREE.WebGLProgram/i.test(m.text()))errors.push(m.text())})
 try{
  const chapter=phase==='garage'?2:theatreId
  await page.addInitScript(({slot,theatreSlot,store,phase,chapter})=>{
   Object.defineProperty(navigator,'connection',{value:Object.assign(new EventTarget(),{saveData:true})})
   localStorage.setItem('cm.graphics.1','low')
   localStorage.setItem(slot,JSON.stringify(store))
   if(phase!=='garage')localStorage.setItem(theatreSlot,JSON.stringify({chapter,data:{
    v:1,phase,remaining:85000,concertComplete:true,
    found:phase==='won'?Array.from({length:23},(_,i)=>i+1):[3,5,7]
   }}))
   window.losses=0
   window.addEventListener('webglcontextlost',e=>{if(e.target.matches('.cr-shell>canvas'))window.losses++},true)
  },{slot,theatreSlot,store,phase,chapter})
  const read=key=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)),key)
  const game=page.locator('#game[open]'),canvas=game.locator('.cr-shell>canvas')
  const pause=game.locator('.cr-panel[data-scene=pause]:not([hidden])')
  const play=game.locator('.cr-ui:not([hidden])')
  const end=game.locator('.cr-panel[data-scene=end]')
  await page.goto(new URL('it/?cm-retry=1#domain-'+chapter,site).href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').tap()
  await play.waitFor()
  const interrupt=restore=>canvas.evaluate(async(c,restore)=>{
   const gl=c.getContext('webgl2'),ext=gl.getExtension('WEBGL_lose_context')
   if(!ext)throw Error('WEBGL_lose_context unavailable')
   async function cycle(event,act){
    await new Promise((resolve,reject)=>{
     const timer=setTimeout(()=>reject(Error(event+' timeout')),10000)
     c.addEventListener(event,()=>{clearTimeout(timer);resolve()},{once:true})
     act()
    })
   }
   await cycle('webglcontextlost',()=>ext.loseContext())
   if(restore){
    await new Promise(resolve=>setTimeout(resolve,100))
    await cycle('webglcontextrestored',()=>ext.restoreContext())
   }
  },restore)
  if(phase==='won'){
   await game.locator('.cr-choices button').first().tap()
   await end.locator('.cr-mac').waitFor()
   assert.equal(await read(theatreSlot),null)
   await interrupt(true)
   assert.equal(await end.isVisible(),true,'context restore reopened finished chapter')
   assert.equal(await read(theatreSlot),null)
  }else if(phase==='search'){
   await game.locator('.ix-clock').waitFor()
   await game.locator('.cr-nav .cr-round').first().tap()
   await pause.waitFor()
   const before=await read(theatreSlot)
   assert.deepEqual(before.data.found,[3,5,7])
   await interrupt(true)
   await pause.or(play).waitFor()
   assert.equal(await pause.isVisible(),true,'context restore resumed a paused countdown')
   assert.deepEqual(await read(theatreSlot),before)
   await pause.locator('.cr-main').tap()
   await game.locator('.ix-clock').waitFor()
   await game.locator('.cr-nav .cr-round').first().tap()
   await pause.waitFor()
   const after=await read(theatreSlot)
   assert(after.data.remaining<before.data.remaining)
   assert.deepEqual(after.data.found,before.data.found)
  }else{
   const access=game.locator('.cr-objective').filter({hasText:'GARAGE'})
   await access.waitFor()
   await game.locator('.cr-use').tap()
   await game.locator('[data-rm-boarding]').waitFor({state:'attached'})
   await interrupt(true)
   await play.waitFor()
   await access.waitFor()
   assert.equal(await game.locator('[data-rm-boarding]').count(),0)
   // The device is also allowed never to send webglcontextrestored.
   const oldCanvas=await canvas.elementHandle()
   await interrupt(false)
   const retry=game.locator('[data-scene=lost] .cr-main')
   await retry.waitFor({timeout:5000})
   for(const [width,height] of [[320,568],[740,360],[414,810]]){
    await page.setViewportSize({width,height})
    const box=await retry.boundingBox()
    assert(box && box.width>=44 && box.height>=44 && box.y>=0 && box.y+box.height<=height && box.x>=0 && box.x+box.width<=width)
    assert(await retry.evaluate(b=>{
     const r=b.getBoundingClientRect()
     return b.previousElementSibling.getBoundingClientRect().bottom<=r.top &&
      [r.left+12,r.right-12].every(x=>document.elementFromPoint(x,r.top+r.height/2)===b)
    }),'Retry must follow the heading and remain tappable on both sides')
    if(process.env.CM_FRAME_DIR)await page.screenshot({path:process.env.CM_FRAME_DIR+'/recovery-'+engine.name()+'-'+width+'.png'})
   }
   await retry.tap()
   await play.waitFor()
   await access.waitFor()
   assert.equal(await oldCanvas.evaluate(c=>c.isConnected),false)
   assert.equal(await canvas.evaluate(c=>c.getContext('webgl2').isContextLost()),false)
   await game.locator('.cr-use').tap()
   await game.locator('[data-rm-boarding=open]').waitFor()
  }
  assert.equal(await canvas.count(),1)
  assert.equal(await page.evaluate(()=>window.losses),phase==='garage'?2:1)
  assert.deepEqual(await read(slot),store)
  assert.equal(docs,1)
  console.log('PASS ·',engine.name(),phase,'with preserved checkpoints and a single document')
 }finally{await page.close()}
}
try{
 await directReturn()
 await shortScreen()
 for(const phase of ['search','won','garage']){
  try{await exercise(phase)}catch(error){errors.push([phase,error.message]);console.error(phase,error.message)}
 }
 assert.deepEqual(errors,[])
}finally{await browser.close()}
