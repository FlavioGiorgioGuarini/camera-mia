// Feed synthetic W3C samples through the real settings button, and measure
// the camera matrix submitted to WebGL without a production debug hook.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {PerspectiveCamera,Vector3} from 'three'
import {composition} from '../src/lib/framing.ts'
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
  const views=new WeakSet(),models=new WeakSet()
  gl.getUniformLocation=function(program,name){
   const loc=lookup.call(this,program,name)
   if(loc&&name==='viewMatrix')views.add(loc)
   if(loc&&name==='modelViewMatrix')models.add(loc)
   return loc
  }
  gl.uniformMatrix4fv=function(loc,transpose,m,...args){
   if(views.has(loc)&&this.canvas.closest('#world')&&Math.abs(m[4])<.001){
    window.pose=[Math.atan2(-m[10],-m[2])*180/Math.PI,Math.asin(-m[6])*180/Math.PI]
   }
   // The compact shop shaders can omit viewMatrix. Read a world-aligned
   // batch, identified by its inverse translation at the shop spawn.
   // cos(1.35) at the game's pitch stop is ~0.22. A larger cutoff
   // would keep reporting the previous frame at steep angles.
   if(models.has(loc)&&Math.abs(m[4])<.001&&m[5]>.15&&m[10]>.15&&this.canvas.closest('#game')){
    const position=i=>-(m[i]*m[12]+m[i+1]*m[13]+m[i+2]*m[14])
    if(Math.hypot(position(0),position(4)-1.64,position(8)-4.92)<.001){
     window.shopPose=[Math.atan2(-m[10],-m[2])*180/Math.PI,Math.asin(-m[6])*180/Math.PI]
    }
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
 const pose=()=>page.evaluate(()=>window.shopPose??window.pose)
 const settle=()=>page.evaluate(async()=>{
  let t=performance.now(),elapsed=0
  while(elapsed<360){
   const now=await new Promise(resolve=>requestAnimationFrame(resolve))
   elapsed+=Math.min(180,now-t);t=now
  }
  return window.shopPose??window.pose
 })
 const send=(a,b,g)=>page.evaluate(args=>window.emitAngles(...args),[a,b,g])
 async function deskLift(scene,landscape){
  const start=await settle()
  const reset=()=>page.evaluate(()=>window.dispatchEvent(new Event('orientationchange')))
  const tilt=(a,b)=>landscape?send(a+90,0,-b):send(a, b,0)
  await reset()
  await tilt(0,0)
  await tilt(0,10)
  await expectDelta(start,0,10,scene+' desk axes')
  await tilt(0,90)
  const up=await settle()
  assert(up[1]>60,scene+' missing lift '+up)
  await expectDelta(start,0,up[1]-start[1],scene+' lifted without panning')
  await tilt(30,90)
  await expectDelta(up,-30,0,scene+' upright pan after flat start')
  await tilt(0,90)
  await expectDelta(up,0,0,scene+' pan return')
  await tilt(0,0)
  await expectDelta(start,0,0,scene+' desk return')
  await reset()
  await send(350,87,0)
  console.log('PASS ·',engine.name(),scene,'flat start, lift, 30° pan at pitch limit and return')
 }
 async function checkSparseTilt(scene){
  const start=await pose()
  await send(350,95,0)
  await expectDelta(start,0,8,scene+' start past upright')
  await send(350,0,0)
  const flat=await settle()
  assert(flat[1]<-60,scene+' missing coalesced tilt '+flat[1])
  await send(350,45,0)
  await settle()
  await send(350,87,0)
  await expectDelta(start,0,0,scene+' return after coalesced tilt')
 }
 const expectDelta=async(before,x,y,label)=>{
  const after=await settle()
  const dx=(after[0]-before[0]+540)%360-180,dy=after[1]-before[1]
  assert(Math.abs(dx-x)<.25&&Math.abs(dy-y)<.25,label+' observed '+[dx,dy]+' expected '+[x,y])
 }
 async function checkStudioSwipes(){
  const badge=page.locator('#tags [data-id=cv]')
  await menu.waitFor()
  await badge.waitFor()
  const home=await settle()
  const rect=await badge.boundingBox()
  const {width,height}=page.viewportSize()
  const {back,eye,aim,offset,fov}=composition(width,height)
  const camera=new PerspectiveCamera(fov,width/height,.012,245)
  camera.position.set(back,eye,-.022)
  camera.lookAt(1.6,aim,offset)
  camera.updateMatrixWorld()
  // The second name on the 50-inch portrait screen ends at row 1599.
  const line=50*.0254*16/Math.hypot(9,16)*(.5-1599/1920)
  const point=new Vector3(1.9-.0246,1.25+line,-.68).project(camera)
  const gap=rect.y-(1-point.y)*height/2

  assert(rect.height>=44&&gap>=3,'CV button covers the surname, gap '+gap)
  // Window receives the release even when capture fails or is ignored.
  async function swipe(selector,id,fail,dx){
   await page.locator(selector).evaluate((b,[id,fail,dx])=>{
    const event=(type,x)=>new PointerEvent(type,{bubbles:true,clientX:x,clientY:167,
     button:0,buttons:type==='pointerup'?0:1,pointerId:id,pointerType:'touch'})
    b.setPointerCapture=()=>{if(fail)throw new DOMException('Denied capture','NotFoundError')}
    b.dispatchEvent(event('pointerdown',67))
    document.getElementById('menu').dispatchEvent(new FocusEvent('blur'))
    window.dispatchEvent(event('pointermove',67+dx))
    window.dispatchEvent(event('pointerup',67+dx))
    b.dispatchEvent(event('pointermove',200))
    delete b.setPointerCapture
   },[id,fail,dx])
  }
  const delta=22*.0034*180/Math.PI
  await swipe('#tags [data-id=cv]',72,false,22)
  await expectDelta(home,delta,0,'label release outside')
  await swipe('#world canvas',73,true,-22)
  await expectDelta(home,0,0,'canvas with denied capture')
  await swipe('#tags [data-id=cv]',74,true,22)
  await expectDelta(home,delta,0,'label with denied capture')
  await swipe('#world canvas',75,false,-22)
  await expectDelta(home,0,0,'canvas release outside')
  await badge.evaluate(b=>{
   const send=(type,x)=>b.dispatchEvent(new PointerEvent(type,{bubbles:true,clientX:x,clientY:120,
    button:0,buttons:1,pointerId:76,pointerType:'touch'}))
   send('pointerdown',67)
   window.dispatchEvent(new Event('blur'))
   send('pointermove',132)
  })
  await expectDelta(home,0,0,'stale marker after window blur')
  assert.deepEqual(issues,[])
  await badge.tap()
  await page.locator('#cvScreen[open] .cvBar button').tap()
  await page.locator('#cvScreen').waitFor({state:'hidden'})
  console.log('PASS ·',engine.name(),'CV name clearance',gap.toFixed(1),'px, swipes and normal tap')
 }
 await checkStudioSwipes()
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
 // Travel past the room's pitch stop, wobble at the pole, then return
 // to the same pose. Neither axis should retain a spurious offset.
 const level=await pose()
 await send(350,5,4)
 const down=await settle()
 const wobble=(down[0]-level[0]+540)%360-180
 assert(Math.abs(wobble)<.25&&down[1]<-60,'unexpected turn looking down '+[wobble,down[1]])
 await send(350,5,-4)
 await expectDelta(down,0,0,'flat handset roll')
 await send(350,87,0)
 await expectDelta(level,0,0,'pitch limit recovery')
 await checkSparseTilt('room')
 await deskLift('room',false)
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
 // Enter the shop with room motion enabled. It must not ask for permission
 // again, even if the API exists. No persistent opt-in is written.
 await page.evaluate(()=>{
  window.DeviceOrientationEvent.requestPermission=async()=>{++window.permits;return 'denied'}
  // Deliver a stationary first sample like a phone. Waiting for the test
  // driver to round-trip through the first GPU upload can outlast the
  // missing-sensor timeout on a software renderer.
  const subscribe=window.addEventListener
  window.addEventListener=function(type,...args){
   subscribe.call(this,type,...args)
   if(type==='deviceorientation'&&window.initialPose)
    queueMicrotask(()=>window.emitAngles(...window.initialPose))
  }
  window.initialPose=[2,80,0]
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:2,data:{area:'store',food:7,meters:0,cups:0,hp:834,bells:0,count:0,score:0}}))
 })
 await page.locator('#toDomain').tap()
 await page.locator('#card[open] .primary').tap()
 const hud=page.locator('.cr-ui:not([hidden])')
 await hud.waitFor()
 assert.equal(await hud.locator('.cr-hp').textContent(),'834 HP')
 await page.waitForFunction(()=>window.shopPose!==undefined)
 await send(2,80,0)
 const shop=await settle()
 await send(350,87,0)
 await expectDelta(shop,12,7,'room to shop')
 await checkSparseTilt('shop')
 await deskLift('shop',true)
 assert.equal(await page.evaluate(()=>window.permits),2)
 const pause=page.locator('.cr-nav .cr-round').first()
 const overlay=page.locator('.cr-panel[data-scene=pause]:not([hidden])')
 const controls=overlay.locator('.cm-tab[data-page=controls]')
 const gyro=overlay.locator('[data-phone-look]')
 const gain=overlay.locator('[data-phone-gain]')
 const centre=overlay.locator('.cm-center')
 const resume=overlay.locator('.cr-main')
 const paused=await pose()
 await pause.tap()
 await controls.tap()
 await page.evaluate(()=>{window.initialPose=[60,70,0]})
 assert(await gyro.isChecked())
 assert.equal(await gain.inputValue(),'100')
 await page.setViewportSize({width:320,height:568})
 assert(await resume.evaluate(el=>{
  const {top,bottom}=el.getBoundingClientRect()
  return top>=0&&bottom<=innerHeight&&el.closest('.cr-panel').scrollTop===0
 }),'resume must be visible on a compact phone')
 assert(await gain.evaluate(el=>el.clientWidth>=200),'compact slider needs room to drag')
 await page.setViewportSize({width:808,height:393})
 await send(73,24,0)
 await gain.evaluate(el=>{
  el.value='50';el.dispatchEvent(new Event('input',{bubbles:true}))
 })
 assert.equal(await page.evaluate(()=>localStorage.getItem('cm.phoneSensitivity.1')),'50')
 await centre.tap()
 await hud.waitFor()
 await send(60,70,0)
 await expectDelta(paused,0,0,'ignore motion during pause')
 await send(40,60,0)
 await expectDelta(paused,10,-5,'shop 50%')
 const levelled=await pose()
 await page.setViewportSize({width:390,height:844})
 await page.evaluate(()=>window.dispatchEvent(new Event('orientationchange')))
 await send(222,50,12)
 await expectDelta(levelled,0,0,'shop rotation')
 await pause.tap();await controls.tap()
 await gyro.tap()
 assert(!await gyro.isChecked())
 await gyro.tap()
 await overlay.getByText('Motion unavailable',{exact:false}).waitFor()
 assert(!await gyro.isChecked())
 await resume.tap()
 await hud.waitFor()
 await send(20,83,0);await send(84,62,0)
 await expectDelta(levelled,0,0,'blocked permission in shop')
 await pause.tap();await controls.tap()
 await page.evaluate(()=>{delete window.DeviceOrientationEvent.requestPermission})
 await gyro.tap()
 assert(await gyro.isChecked())
 await overlay.locator('.cm-reset').tap()
 assert(!await gyro.isChecked())
 assert.equal(await gain.inputValue(),'100')
 assert.equal(await page.evaluate(()=>window.permits),3)
 await resume.tap()
 await hud.waitFor()
 const stick=hud.locator('.cr-pad.cr-right')
 const rect=await stick.boundingBox()
 assert(rect,'right thumbstick must be visible')
 await page.mouse.move(rect.x+rect.width*.76,rect.y+rect.height*.5)
 await page.mouse.down()
 assert(await stick.evaluate(el=>el.hasAttribute('data-held')))
 await page.evaluate(()=>window.dispatchEvent(new Event('orientationchange')))
 assert(await stick.evaluate(el=>!el.hasAttribute('data-held')&&!el.querySelector('i').style.transform))
 await page.mouse.up()
 console.log('PASS ·',engine.name(),'mirror handoff, shop pitch/yaw, pause, compact layout, screen change, denied permission, sensitivity, reset and stick release')
 assert.deepEqual(issues,[])
 console.log('PASS ·',engine.name(),'WebGL camera, denied/granted, drag, recalibrate, 50% gain, stop, no permission API and landscape')
}finally{await browser.close()}
