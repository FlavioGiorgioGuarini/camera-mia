// Feed synthetic W3C samples through the real settings button, and measure
// the camera matrix submitted to WebGL without a production debug hook.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.env.GYRO_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
const issues=[]
try{
 const page=await browser.newPage({locale:'en-US',viewport:{width:393,height:808},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 page.setDefaultTimeout(75000)
 page.on('pageerror',err=>issues.push(err.stack||err.message))
 page.on('requestfailed',r=>{
  if(r.resourceType()==='script')console.warn('Script failed',r.failure()?.errorText,r.url())
 })
 page.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())})
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  const gl=WebGL2RenderingContext.prototype,uniform=gl.uniformMatrix4fv,lookup=gl.getUniformLocation
  const views=new WeakSet()
  gl.getUniformLocation=function(program,name){
   const loc=lookup.call(this,program,name)
   if(loc&&name==='viewMatrix')views.add(loc)
   return loc
  }
  gl.uniformMatrix4fv=function(loc,transpose,m,...args){
   if(views.has(loc)&&this.canvas.closest('#world')&&Math.abs(m[4])<.001){
    window.pose=[Math.atan2(-m[10],-m[2])*180/Math.PI,Math.asin(-m[6])*180/Math.PI]
   }
   return uniform.call(this,loc,transpose,m,...args)
  }
  window.emitAngles=(alpha,beta,gamma)=>{
   const e=new Event('deviceorientation')
   Object.assign(e,{alpha,beta,gamma,absolute:false})
   window.dispatchEvent(e)
  }
  window.permits=0
  class Motion extends Event{}
  Motion.requestPermission=async()=>++window.permits===1?'denied':'granted'
  Object.defineProperty(window,'DeviceOrientationEvent',{value:Motion,configurable:true})
 })
 await page.goto(new URL('en/',site).href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 await page.locator('#macWake').tap()
 await page.locator('#cameraFile').tap()
 const menu=page.locator('html:not([data-arriving]) #visit[open] #controls [aria-label="Settings"]')
 const toggle=page.locator('#card[open] [data-phone-look]')
 const hidden=()=>page.locator('#card[open]').waitFor({state:'hidden'})
 async function switchMotion(wasOn){
  await menu.tap()
  await toggle.waitFor()
  assert.equal(await toggle.getAttribute('aria-pressed'),String(wasOn))
  await toggle.tap();await hidden()
 }
 const pose=()=>page.evaluate(()=>window.pose)
 const settle=()=>page.evaluate(async()=>{
  let t=performance.now(),elapsed=0
  while(elapsed<360){
   const now=await new Promise(resolve=>requestAnimationFrame(resolve))
   elapsed+=Math.min(180,now-t);t=now
  }
  return window.pose
 })
 const send=(a,b,g)=>page.evaluate(args=>window.emitAngles(...args),[a,b,g])
 const expectDelta=async(before,x,y,label)=>{
  const after=await settle()
  const dx=(after[0]-before[0]+540)%360-180,dy=after[1]-before[1]
  assert(Math.abs(dx-x)<.25&&Math.abs(dy-y)<.25,label+' observed '+[dx,dy]+' expected '+[x,y])
 }
 await switchMotion(false)
 await page.locator('#tip').filter({hasText:'Motion unavailable'}).waitFor()
 await switchMotion(false)
 assert.equal(await page.evaluate(()=>window.permits),2)
 await send(2,80,0)
 const first=await settle()
 // A stationary handset may go silent for seconds between readings.
 await page.waitForTimeout(1250)
 await send(350,87,0)
 await expectDelta(first,12,7,'portrait')
 const before=await pose()
 await page.mouse.move(180,420);await page.mouse.down()
 await page.mouse.move(232,420,{steps:4})
 await send(100,50,5)
 await page.mouse.up()
 await send(280,54,0)
 await expectDelta(before,52*.0034*180/Math.PI,0,'manual offset retained')
 await menu.tap()
 await send(150,66,0)
 await page.getByRole('button',{name:'Recalibrate',exact:true}).tap()
 await hidden()
 const anchor=await pose()
 await send(150,66,0)
 await expectDelta(anchor,0,0,'recalibration')
 await menu.tap()
 const sensitivity=page.getByRole('slider',{name:'Gyroscope sensitivity · %'})
 assert.equal(await sensitivity.inputValue(),'100')
 await sensitivity.evaluate(input=>{
  input.value='50'
  input.dispatchEvent(new Event('input',{bubbles:true}))
 })
 assert.equal(await page.evaluate(()=>localStorage.getItem('cm.phoneSensitivity.1')),'50')
 await page.getByRole('button',{name:'Recalibrate',exact:true}).tap()
 await hidden()
 await send(150,66,0)
 await send(130,56,0)
 await expectDelta(anchor,10,-5,'50% gain')
 await menu.tap()
 assert.equal(await sensitivity.inputValue(),'50')
 await sensitivity.evaluate(input=>{
  input.value='100'
  input.dispatchEvent(new Event('input',{bubbles:true}))
 })
 await page.getByRole('button',{name:'Recalibrate',exact:true}).tap()
 await hidden()
 const stopped=await pose()
 await switchMotion(true)
 await send(155,74,0)
 await expectDelta(stopped,0,0,'disabled')
 await page.evaluate(()=>{delete window.DeviceOrientationEvent.requestPermission})
 await switchMotion(false)
 await page.setViewportSize({width:808,height:393})
 await page.evaluate(()=>window.dispatchEvent(new Event('orientationchange')))
 await send(90,0,-90)
 await expectDelta(stopped,0,0,'screen change')
 await send(100,0,-82)
 await expectDelta(stopped,-10,-8,'landscape')
 assert.equal(await page.evaluate(()=>window.permits),2)
 assert.deepEqual(issues,[])
 console.log('PASS ·',engine.name(),'WebGL camera, denied/granted, drag, recalibrate, 50% gain, stop, no permission API and landscape')
}finally{await browser.close()}
