// Run against the local preview. GARAGE_ENGINE=webkit tests the WebKit
// engine on the host. This does not reproduce physical device memory limits.
import assert from 'node:assert/strict'
import {chromium,webkit,devices} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.env.GARAGE_ENGINE==='webkit'?webkit:chromium
const slowDisk=process.env.GARAGE_CACHE_CHECK==='1'
// Follow the uninterrupted phone path with normal background downloads.
const direct=process.env.GARAGE_DIRECT==='1'
const lostHistory=process.env.GARAGE_DROP_HISTORY==='1'
const profile=process.env.GARAGE_PROFILE
if(profile)assert(devices[profile]?.hasTouch&&devices[profile].defaultBrowserType===engine.name(),profile)
const phone=profile?devices[profile]:{viewport:{width:440,height:810},deviceScaleFactor:3}
assert(!(direct&&lostHistory))
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 const page=await browser.newPage({...phone,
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
 await page.addInitScript(({checkDisk,direct})=>{
  // Sample the real inspection camera without exposing a runtime test API.
  const dev=window.__THREE_DEVTOOLS__=new EventTarget()
  dev.addEventListener('observe',({detail:r})=>{
   if(!r.isWebGLRenderer)return
   const render=r.render
   r.render=function(s,c){
    if(c.isPerspectiveCamera&&c.near===.009){
     const m=c.matrixWorld.elements
     window.orbitView={yaw:Math.atan2(m[8],-m[10]),radius:Math.hypot(m[12],m[14])}
    }
    return render.apply(this,arguments)
   }
  })
  // With speculative requests off, the network log also tests load order.
  if(!direct)Object.defineProperty(navigator,'connection',{value:Object.assign(new EventTarget(),{saveData:true})})
  localStorage.setItem('cm.graphics.1','cinematic')
  if(!localStorage.getItem('cm.crossing.1'))localStorage.setItem('cm.crossing.1',JSON.stringify({
   chapter:2,data:{area:'store',food:0,cups:0,meters:0,hp:1200,count:0,bells:0}
  }))
  window.losses=0
  // The shop's 1920 × 1280 product sheet must return on Back and be
  // released again on the second descent. Check GL objects, not visibility.
  const gl=WebGL2RenderingContext.prototype,store=gl.texStorage2D,release=gl.deleteTexture
  const stock=new Set()
  gl.texStorage2D=function(kind,levels,format,w,h){
   if(kind===this.TEXTURE_2D&&w===1920&&h===1280&&this.canvas.closest('#game'))
    stock.add(this.getParameter(this.TEXTURE_BINDING_2D))
   return store.apply(this,arguments)
  }
  gl.deleteTexture=function(texture){
   stock.delete(texture)
   return release.apply(this,arguments)
  }
  window.stockSheets=()=>stock.size
  // Sample the resting position while the first unlock is still visible,
  // before a slow renderer or network can outlast the notification.
  window.addEventListener('cm:trophy',()=>queueMicrotask(()=>{
   const panel=document.querySelector('[data-rm-garage=show] .rm-panel')
   const medal=document.querySelector('.medal-alert')
   if(!panel||!medal||window.garageBadge)return
   const style=getComputedStyle(medal),top=parseFloat(style.top)
   const right=innerWidth-parseFloat(style.right),left=right-medal.offsetWidth,bottom=top+medal.offsetHeight
   const gap=element=>{
    const b=element.getBoundingClientRect()
    return Math.max(top-b.bottom,b.top-bottom,left-b.right,b.left-right)
   }
   window.garageBadge={gap:gap(panel),bottom,nav:gap(document.querySelector('.cr-nav')),paint:gap(document.querySelector('.rm-paints'))}
  }))
  window.inputLog=[]
  for(const name of ['pointerdown','pointerup','pointercancel','click']){
   window.addEventListener(name,e=>{
    const stage=document.querySelector('.cr-ui')?.dataset
    if(!stage)return
    const b=e.target.closest('button')
    window.inputLog.push([name,b?.textContent||e.target.tagName,e.pointerType,Math.round(e.timeStamp),stage.rmGarage,stage.rmBoarding].join(' '))
    if(window.inputLog.length>20)window.inputLog.shift()
   },true)
  }
  window.addEventListener('webglcontextlost',()=>window.losses++,true)
  if(checkDisk){
   const original=Cache.prototype.put
   const gate=new Promise(resolve=>{window.allowWrite=resolve})
   Cache.prototype.put=async function(key,response){
    if(!String(key).includes('/compact/v2/dodge.glb'))return original.call(this,key,response)
    window.saving=true
    await gate
    await original.call(this,key,response)
    const stored=await this.match(key)
    window.savedBytes=(await stored.arrayBuffer()).byteLength
   }
  }
 },{checkDisk:slowDisk,direct})
 async function checkLift(open=true){
  try{
   if(open)await page.locator('[data-rm-boarding=open]').waitFor()
   else await page.locator('[data-rm-boarding]').waitFor({state:'attached',timeout:12000})
  }catch(error){
   console.error('Lift trace',await page.evaluate(()=>({
    events:window.inputLog,panel:document.querySelector('.rm-panel')?.innerText,
    stage:{...document.querySelector('.cr-ui')?.dataset},objective:document.querySelector('.cr-objective')?.textContent,
    action:document.querySelector('.cr-use')?.textContent
   })),errors,garage.slice(-5))
   throw error
  }
 }
 await page.goto(new URL('en/',site).href,{waitUntil:'domcontentloaded'})
 await resume()
 await objective.filter({hasText:'0/3'}).waitFor()
 await page.keyboard.down('KeyD')
 try{await objective.filter({hasText:'GARAGE'}).waitFor()}finally{await page.keyboard.up('KeyD')}
 if(!direct){
  await page.locator('.cr-nav .cr-round').first().tap()
  await page.locator('[data-scene=pause] .cr-main').tap()
 }
 await use.tap()
 await page.locator('[data-rm-garage=pin]').waitFor()
 assert.equal(await page.evaluate(()=>window.stockSheets()),1,'shop atlas before boarding')
 // The Use button can disappear below a stationary finger. Its late
 // compatibility click must not be interpreted by the newly revealed 0.
 await option(11).evaluate(b=>b.dispatchEvent(new MouseEvent('click',{bubbles:true,detail:1})))
 // Neither a cancellation nor a release outside the button enters a digit.
 await option(2).evaluate(b=>{
  const {left,top}=b.getBoundingClientRect()
  function send(type,x=left+5){
   b.dispatchEvent(new PointerEvent(type,{pointerType:'touch',pointerId:45,isPrimary:true,clientX:x,clientY:top+5}))
  }
  send('pointerdown');send('pointercancel');send('pointerup')
  send('pointerdown');send('pointerup',left-5)
 })
 const digits=page.locator('.rm-panel strong')
 assert.equal(await digits.textContent(),'––––––',JSON.stringify(await page.evaluate(()=>window.inputLog)))
 await option(8).click()
 assert.equal(await digits.textContent(),'8–––––')
 await option(10).evaluate(b=>b.click())
 assert.equal(await digits.textContent(),'––––––')
 // The OS can consume a compatibility click after delivering pointerup.
 // Exercise this on the first repeated number, without slowing down input.
 await option(1).evaluate(b=>b.addEventListener('touchend',e=>e.preventDefault(),{once:true,passive:false}))
 for(const digit of '141103')await option(digit==='0'?11:+digit).tap()
 await checkLift(false)
 assert.equal((await saved()).garageUnlocked,true)
 if(direct){
  const {width,height}=phone.viewport
  await page.setViewportSize({width:height,height:width})
 }else{
  // Force the document interruption at the point where a phone might stop it.
  if(lostHistory)await page.evaluate(()=>history.replaceState({keep:'other-entry-data'},''))
  await page.reload({waitUntil:'domcontentloaded'})
  const warning=page.locator('#card[open] .primary')
  await warning.or(page.locator('html[data-arriving=ready] #macWake')).first().waitFor({timeout:15000})
  assert(await warning.isVisible(),'The unlocked garage must offer Continue before loading the Macintosh')
  assert.match(await warning.innerText(),/continue\s*·\s*02/i)
  // A tap scrolls a clipped control into view. Check its resting position first.
  assert(await warning.evaluate(b=>{
   const r=b.getBoundingClientRect(),card=b.closest('dialog')
   return !card.scrollTop&&r.top>=card.getBoundingClientRect().top&&r.bottom<=card.getBoundingClientRect().bottom
  }),'Continue must be visible before the first touch')
  assert.equal(await page.locator('#game[open],#visit[open]').count(),0)
  assert.equal(await page.evaluate(()=>history.state?.cmGarageAt),undefined)
  assert.equal(await page.evaluate(()=>sessionStorage.getItem('cm.garage.transfer.1')),null)
  if(lostHistory)assert.equal(await page.evaluate(()=>history.state?.keep),'other-entry-data')
  await warning.tap()
  await objective.filter({hasText:'GARAGE'}).waitFor()
  assert.equal(await page.locator('[data-rm-boarding]').count(),0)
  await use.tap()
 }
 await checkLift()
 assert(garage.includes('garage/elevator-lite.glb'))
 if(direct)await page.setViewportSize(phone.viewport)
 else assert(!garage.some(r=>/full-|factory|hellcat|compact|garage-redline/.test(r)))
 await use.tap()
 await page.locator('[data-rm-garage=show]').waitFor()
 const badge=await page.evaluate(()=>window.garageBadge)
 assert.equal(await page.evaluate(()=>window.stockSheets()),0,'shop atlas in garage')
 if(process.env.CM_FRAME_DIR)await page.screenshot({path:process.env.CM_FRAME_DIR+'/garage-'+engine.name()+'-'+phone.viewport.width+'.png'})
 assert(badge?.gap>=5&&badge.nav>=5&&badge.paint>=5&&badge.bottom<page.viewportSize().height/3,'Garage badge '+JSON.stringify(badge))
 console.log('PASS · garage badge clears vehicle details',badge)
 if(slowDisk)await page.waitForFunction(()=>window.saving)
 await page.locator('.rm-transfer').waitFor({state:'hidden'})
 assert(!/⚠/.test(await page.locator('.rm-panel').innerText()))
 if(slowDisk){
  await page.evaluate(()=>window.allowWrite())
  await page.waitForFunction(()=>window.savedBytes>0)
  assert.equal(await page.evaluate(()=>window.savedBytes),8641244)
  console.log('PASS ·',engine.name(),'Dodge ready before cache commit, verified stored bytes')
 }
 assert(garage.some(r=>r.endsWith('/dodge.glb')))
 assert(garage.some(r=>r.includes('garage-redline')))
 if(!direct)assert(!garage.some(r=>/full-|hellcat|panda|ferrari|diablo|twingo/.test(r)&&!r.includes('stills')))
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
 // The score has a five-second offline fallback. Several composited
 // frames for locator stability can outlast that window on a software
 // GPU. Check the real touch target and send exactly one tap immediately.
 async function interruptTrack(request,choice){
  await option(5).tap()
  const point=await page.waitForFunction(({request,choice})=>{
   if(window.trackRequests!==request)return false
   const b=document.querySelectorAll('.cr-choices button')[choice-1]
   if(!b||b.disabled)throw Error('Missing garage action while loading audio')
   const box=b.getBoundingClientRect(),x=box.left+box.width/2,y=box.top+box.height/2
   if(!b.contains(document.elementFromPoint(x,y)))throw Error('Garage action obstructed: '+b.textContent)
   return {x,y}
  },{request,choice},{polling:25,timeout:10000})
  const {x,y}=await point.jsonValue()
  await page.touchscreen.tap(x,y)
  assert.equal(await page.evaluate(()=>window.cancelledTracks),request)
 }
 await interruptTrack(1,6)
 await objective.filter({hasText:'GARAGE'}).waitFor()
 await page.waitForFunction(()=>window.stockSheets()===1,null,{timeout:10000})
 // A valid tap should not require pointer capture or a stable viewport.
 await use.evaluate(b=>{
  b.setPointerCapture=()=>{throw new DOMException('expired','NotFoundError')}
  b.addEventListener('pointerup',()=>{
   delete b.setPointerCapture
   window.dispatchEvent(new Event('resize'))
  },{once:true})
 })
 await use.tap()
 await checkLift()
 await use.tap()
 await page.locator('[data-rm-garage=show]').waitFor()
 await page.locator('.rm-transfer').waitFor({state:'hidden'})
 await option(3).tap()
 assert.equal(await page.evaluate(()=>window.stockSheets()),0,'shop atlas on second descent')
 await option(4).tap()
 await interruptTrack(2,7)
 await page.locator('.rm-orbit').waitFor()
 await page.waitForFunction(()=>window.orbitView)
 const [a,b,c,d,restored,ratio]=await page.locator('.rm-orbit').evaluate(async el=>{
  const r=el.getBoundingClientRect()
  const send=(type,id,x,target=el)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:id,buttons:type==='pointerdown'||type==='pointermove'?1:0,clientX:r.left+r.width*.5+x,clientY:r.top+r.height*.5}))
  const read=async()=>{
   for(let i=0;i<3;i++)await new Promise(requestAnimationFrame)
   return window.orbitView?.yaw
  }
  const a=await read()
  try{
   el.setPointerCapture=()=>{}
   send('pointerdown',41,-40);send('pointermove',41,0);send('pointercancel',41,0,document.body)
   const b=await read()
   send('pointermove',41,40)
   const c=await read()
   send('pointerdown',42,-30);send('pointercancel',42,-30,document.body)
   send('pointerdown',43,-40);send('pointermove',43,0);send('pointerup',43,0)
   const d=await read()
   el.setPointerCapture=()=>{throw new DOMException('Orbit capture unavailable','NotFoundError')}
   send('pointerdown',44,40);send('pointermove',44,0,document.body);send('pointerup',44,0,document.body)
   const restored=await read()
   send('pointerdown',45,-20);send('pointerdown',46,20)
   const before=window.orbitView.radius
   send('pointermove',46,60)
   await read()
   const ratio=window.orbitView.radius/before
   send('pointerup',45,-20);send('pointerup',46,60)
   return [a,b,c,d,restored,ratio]
  }finally{delete el.setPointerCapture}
 })
 const near=(got,want)=>assert(Math.abs(got-want)<.001,got+' vs '+want)
 near(b,a+.36);near(c,b);near(d,c+.36);near(restored,d-.36)
 assert(ratio>.45&&ratio<.87,'pinch should halve the manual zoom factor, ratio '+ratio)
 console.log('PASS · interrupted car orbit, capture denial and two-finger zoom',{a,b,c,d,restored,ratio})
 await page.keyboard.press('Digit6')
 await page.locator('.rm-orbit').waitFor({state:'detached'})
 await option(5).tap()
 await page.locator('[data-rm-garage]').waitFor({state:'detached'})
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.area==='street')
 const state=await saved()
 assert.deepEqual(state.build,{id:'dodge',paint:1,tune:1})
 assert.equal(state.garageUnlocked,undefined)
 assert.equal(await page.evaluate(()=>history.state?.cmGarageAt),undefined)
 assert.equal(await page.evaluate(()=>sessionStorage.getItem('cm.garage.transfer.1')),null)
 assert(garage.some(r=>r.endsWith('/hellcat.mp3')))
 if(slowDisk)assert.equal(garage.filter(r=>r.endsWith('/dodge.glb')).length,1)
 assert.equal(await page.evaluate(()=>window.losses),0)
 assert.deepEqual(documents,Array(direct?1:2).fill(new URL('en/',site).href),
  'Unexpected navigation during garage recovery: '+JSON.stringify(documents))
 assert(!garage.some(r=>/full-/.test(r)))
 assert.deepEqual(errors,[])
 console.log('PASS ·',engine.name(),profile||'440×810',direct?'touch, PIN, uninterrupted boarding and rotation':lostHistory?'touch, PIN, reload without history, resume':'touch, pause, PIN, explicit reload, resume',
  'lift, garage, two cancelled tracks, inspection, street')
}finally{await browser.close()}
