// Run against the built site with node scripts/test-hud-browser.mjs <base URL>.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
 {
  const page=await browser.newPage({locale:'ar',viewport:{width:390,height:844},serviceWorkers:'block'})
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   localStorage.setItem('cm.graphics.1','low')
   localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:2,data:{area:'vault',food:7,meters:13,hp:1200,count:0,bells:0}}))
  })
  await page.goto(new URL('ar/?cm-retry=1#domain-2',site).href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
  await page.waitForSelector('.cr-ui:not([hidden]) .cr-caption:not(:empty)')
  assert.equal(await page.locator('.cr-tip').isVisible(),false)
  // Time the first vault instruction in active media time, including on
  // software-rendered CI. Fail early if the overlay blocks the keyboard.
  const timing=await page.evaluate(()=>new Promise(resolve=>{
   const caption=document.querySelector('.cr-caption'),tip=document.querySelector('.cr-tip')
   const start=performance.now()
   let last=start,seconds=0,frames=0
   function sample(now){
    frames++;seconds+=Math.min(.25,Math.max(0,now-last)/1000);last=now
    const visible=!tip.hidden&&tip.getBoundingClientRect().height>0
    if(visible||seconds>4.5||document.hidden)resolve({frames,seconds,visible,empty:!caption.firstChild})
    else requestAnimationFrame(sample)
   }
   requestAnimationFrame(sample)
   setTimeout(()=>resolve({frames,seconds,timeout:true}),30000)
  }))
  assert.ok(timing.visible&&timing.empty&&timing.seconds<=4.5,JSON.stringify(timing))
  assert.equal(await page.locator('.cr-caption:empty ~ .cr-tip:not([hidden])').isVisible(),true)
  console.log('Vault hint',timing)
  await page.close()
  console.log('PASS · vault Arabic keyboard hint follows the subtitle in portrait')
 }
 for(const chapter of [2,9]){
  const page=await browser.newPage({locale:'it-IT',viewport:{width:960,height:540},serviceWorkers:'block'})
  const issues=[]
  page.on('pageerror',err=>issues.push(err.message))
  await page.addInitScript(chapter=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   const data=chapter===2?{area:'store',food:7,meters:0,cups:0,hp:834,bells:0,count:0,score:0}:
    {v:1,phase:'alarm',age:0,concertComplete:true,pose:{x:0,y:0,z:1,yaw:0,pitch:0}}
   localStorage.setItem('cm.crossing.1',JSON.stringify({chapter,data}))
  },chapter)
  await page.goto(new URL('it/?cm-retry=1#domain-'+chapter,site).href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
  const ready=()=>page.waitForSelector('.cr-ui:not([hidden])')
  const pressed=(cls,value)=>page.waitForSelector('.cr-'+cls+'[aria-pressed="'+value+'"]',{state:'attached',timeout:30000})
  await ready()
  await pressed('light',true)
  assert.equal(await page.locator('.cr-hp').textContent(),chapter===2?'834 HP':'1200 HP')
  const changes=await page.evaluate(async()=>{
   const mutations=[]
   const observer=new MutationObserver(list=>{
    for(const entry of list)mutations.push([entry.target.className,entry.attributeName])
   })
   for(const node of document.querySelectorAll('.cr-light,.cr-run,.cr-hp,.ix-clock,.ix-slip,.ix-paper,.ix-arrow'))
    observer.observe(node,{attributeFilter:['aria-pressed','hidden'],childList:true})
   for(let i=0;i<20;i++)await new Promise(r=>requestAnimationFrame(r))
   observer.disconnect()
   return mutations
  })
  assert.deepEqual(changes,[])
  await page.keyboard.press('KeyF')
  await pressed('light',false)
  await page.keyboard.down('ShiftLeft')
  await pressed('run',true)
  await page.keyboard.press('KeyP')
  await page.keyboard.up('ShiftLeft')
  await page.locator('[data-scene="pause"] .cr-main').click()
  await ready()
  await pressed('run',false)
  await pressed('light',false)
  await page.keyboard.press('KeyF')
  await pressed('light',true)
  assert.deepEqual(issues,[])
  await page.close()
  console.log('PASS · chapter',chapter,'HUD stability, HP, lamp, sprint, pause and resume')
 }
 for(const lang of ['it','ar']){
  // Restore an actual search so that both sticks and the countdown
  // are visible together, including while the device rotates.
  const search=await browser.newPage({locale:lang,hasTouch:true,viewport:{width:390,height:844},serviceWorkers:'block'})
  await search.addInitScript(()=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   localStorage.setItem('cm.graphics.1','low')
   localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:9,data:{
    v:1,phase:'search',pose:{x:.04,y:0,z:6.61,yaw:Math.PI,pitch:-.638},found:[10],concertComplete:true
   }}))
  })
  await search.goto(new URL(lang+'/?cm-retry=1#domain-9',site).href,{waitUntil:'domcontentloaded'})
  await search.locator('#card[open] .primary').click()
  await search.waitForSelector('.cr-ui:not([hidden]) .ix-clock:not([hidden])')
  const cdp=await search.context().newCDPSession(search)
  for(const [width,height,top,bottom,left,right] of [[390,844,59,34,0,0],[844,390,0,21,59,59],[667,375,0,21,44,0],[568,320,0,0,0,0],[320,568,0,0,0,0]]){
   await search.setViewportSize({width,height})
   const insets={top,bottom,left,right}
   await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets})
   if(width===390){
    await search.locator('.cr-use').tap()
    await search.waitForSelector('.ix-slip:not([hidden])')
    const lines=await search.locator('.ix-serial').evaluate(el=>el.offsetHeight/parseFloat(getComputedStyle(el).lineHeight))
    assert.equal(lines,1,'fragment number must fit on one line')
   }
   const errors=await search.evaluate(({left,right,top,bottom})=>{
    const errors=[],boxes=[]
    for(const s of ['.cr-nav','.ix-clock','.cr-objective','.cr-detail','.ix-arrow','.cr-left','.cr-right','.cr-run']){
     const a=document.querySelector(s).getBoundingClientRect()
     if(!a.width||!a.height||a.left<left||a.top<top||a.right>innerWidth-right||a.bottom>innerHeight-bottom)errors.push(s+' clipped')
     for(const [name,b] of boxes){
      if(a.left<b.right&&a.right>b.left&&a.top<b.bottom&&a.bottom>b.top)errors.push(s+' overlaps '+name)
     }
     boxes.push([s,a])
    }
    if(innerWidth===568){
     const clock=document.querySelector('.ix-clock').getBoundingClientRect()
     const arrow=document.querySelector('.ix-arrow').getBoundingClientRect()
     if(arrow.top<clock.bottom||arrow.right>clock.right)errors.push('arrow in translated text area')
    }
    return errors
   },insets)
   assert.deepEqual(errors,[],lang+' '+width+' '+errors.join(', '))
  }
  await search.close()
  console.log('PASS ·',lang,'theatre clock, both sticks and controls within safe area')
  const page=await browser.newPage({locale:lang,hasTouch:true,viewport:{width:375,height:720},
   reducedMotion:'reduce',serviceWorkers:'block'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  const origin=Date.UTC(2026,0,1)
  await page.clock.install({time:origin})
  await page.addInitScript(()=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   localStorage.setItem('cm.graphics.1','low')
   localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:2,data:{area:'store',food:7,meters:0,cups:0,hp:834,bells:0,count:0,score:0}}))
  })
  await page.goto(new URL(lang+'/?cm-retry=1#domain-2',site).href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
  // Measure both orientations during the same 2.3 s receipt. On a
  // software GPU the two resize operations alone can outlast the text.
  await page.waitForSelector('.cr-ui:not([hidden]) .cr-caption:not(:empty)',{state:'attached'})
  await page.clock.pauseAt(origin+120000)
  const receipt=await page.locator('.cr-caption').innerText()
  assert.ok(receipt.trim())
  for(const [width,height,id] of [[375,720,21],[660,350,68]]){
   await page.setViewportSize({width,height})
   await page.evaluate(id=>window.dispatchEvent(new CustomEvent('cm:trophy',{detail:id})),id)
   await page.clock.runFor(48)
   // The fake clock advances the game, not Chromium's layout cycle.
   // Sample at the first native resize delivery, after the toast observer
   // has had its turn to replace the inline portrait offset.
   await page.locator('.medal-alert').evaluate(el=>new Promise(resolve=>{
    const observer=new ResizeObserver(()=>{observer.disconnect();resolve()})
    observer.observe(el)
   }),undefined,{timeout:10000})
   assert.equal(await page.locator('.medal-alert').isVisible(),true)
   assert.equal(await page.locator('.cr-caption').innerText(),receipt)
   const collisions=await page.evaluate(()=>{
    const hits=[]
    function check(a,list){
     const r=document.querySelector(a).getBoundingClientRect()
     if(!r.height||r.bottom>innerHeight||r.top<0)hits.push(a+' offscreen '+JSON.stringify(r))
     for(const e of document.querySelectorAll(list)){
      const b=e.getBoundingClientRect()
      if(b.width&&b.height&&b.top<r.bottom&&b.bottom>r.top&&b.right>r.left&&b.left<r.right)
       hits.push(a+' overlaps '+e.className+' '+JSON.stringify([r,b]))
     }
    }
    check('.medal-alert','.cr-header,.cr-nav,.cr-objective,.cr-detail,.cr-caption,.cr-actions')
    check('.cr-caption','.cr-actions,.cr-pad')
    return hits
   })
   assert.deepEqual(collisions,[],lang+' '+width+' '+collisions.join(', '))
  }
  assert.deepEqual(errors,[])
  await page.close()
  console.log('PASS ·',lang,'touch HUD, trophy, task, subtitles and landscape controls')
 }
}finally{await browser.close()}
