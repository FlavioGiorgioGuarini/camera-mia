import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
 for(const lang of ['it','ar']){
  const page=await browser.newPage({locale:lang,hasTouch:true,viewport:{width:1280,height:768},serviceWorkers:'block',reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(m.type()==='error')errors.push(m.text().slice(-280))})
  const cdp=await page.context().newCDPSession(page)
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   localStorage.setItem('cm.graphics.1','low')
  })
  await page.goto(new URL(lang+'/',site).href,{waitUntil:'domcontentloaded'})
  await page.waitForSelector('html[data-arriving=ready]')
  await page.locator('#macWake').tap()
  await page.locator('#cameraFile').tap()
  await page.locator('html:not([data-arriving]) #visit[open] #menu').click()
  const card=page.locator('#card[open]')
  await card.getByRole('button',{name:'Ableton Push 3',exact:true}).click()
  const pad=card.locator('[data-pad="5"]')
  await pad.waitFor()
  assert.equal(await card.locator('[data-pad]').count(),64)
  // Hold a single real award while resizing an active panel on slow runners.
  const now=new Date('2026-01-01T10:00:00Z')
  await page.clock.install({time:now})
  // Installing the clock in an active WebGL page can itself take more
  // than a second. Pause well ahead of the live clock, before the tap.
  await page.clock.pauseAt(now.getTime()+120000)
  await pad.evaluate(p=>p.click())
  await page.clock.runFor(100)
  const alert=card.locator('.medal-alert')
  await alert.waitFor()
  for(const [width,height,top,bottom,side] of [[1280,768,0,0,0],[390,844,59,34,0],[844,390,0,21,59],[320,568,0,0,0]]){
   await page.setViewportSize({width,height})
   await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{top,bottom,left:side,right:side}})
   await page.clock.runFor(48)
   const result=await alert.evaluate(e=>{
    const a=e.getBoundingClientRect(),card=e.parentElement
    const overlaps=b=>b.width>0&&b.height>0&&b.top<a.bottom&&b.bottom>a.top&&b.left<a.right&&b.right>a.left
    const collisions=[...card.querySelectorAll('h2,button,p,input')].filter(el=>overlaps(el.getBoundingClientRect()))
    return {hits:collisions.map(el=>el.textContent.slice(0,22)),left:a.left,right:a.right,top:a.top,bottom:a.bottom}
   })
   console.log(lang,width,result)
   assert.deepEqual(result.hits,[])
   assert.ok(result.top>=top-.5&&result.bottom<=height-bottom+.5)
   assert.ok(result.left>=side-.5&&result.right<=width-side+.5)
  }
  assert.deepEqual(errors,[])
  await page.close()
  console.log('PASS ·',lang,'studio achievement, cutout clearance and orientation')
 }
}finally{await browser.close()}
