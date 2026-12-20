// Smoke the prologue, all active chapters and the won save at the theatre.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {chapters,theatreId} from '../src/lib/crossing/chapters.ts'

const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const issues=[]
const quiet=process.env.CM_COMFORT==='1'
const detail=process.env.CM_DETAIL==='1'
const evidence=process.env.CM_FRAME_DIR
async function open(chapter,won=false,floor=false){
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',
  viewport:quiet?{width:412,height:837}:{width:960,height:540},
  reducedMotion:quiet?'reduce':'no-preference',hasTouch:quiet||floor})
 page.setDefaultTimeout(45000)
 const fail=message=>issues.push(chapter+' '+message)
 page.on('pageerror',error=>fail(error.message))
 page.on('response',response=>{if(response.status()>=400)fail(response.status()+' '+response.url())})
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|Mars concert/i.test(m.text()))fail(m.text())})
 try{
  await page.addInitScript(({chapter,won,detail,floor})=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   if(floor)localStorage.setItem('cm.crossing.1',JSON.stringify({chapter,data:{stage:4}}))
   else if(chapter===2||chapter===6){
    // Keep guest clips in flight until the first playable frame. In Rome
    // release the main cast when the scene calls music('store') on entry.
    const request=window.fetch.bind(window)
    const probe=window.entryProbe={guests:0,models:[],parallel:false,expired:false}
    let built
    const scene=new Promise(resolve=>{built=resolve})
    const guests=new Promise(resolve=>{window.releaseGuests=resolve})
    window.fetch=async(input,init)=>{
     const path=new URL(input.url??input,location.href).pathname
     const concert=chapter===6&&/\/(?:orbit\/booth106|guest\/(?:shrk|dog))\.glb$/.test(path)
     if(concert||path.endsWith('/crossing/garage/giudizio.mp3')||/\/guest\/take[12]\.mp3$/.test(path)){
      if(concert)probe.models.push(path.split('/').pop())
      else probe.guests++
      init?.signal?.addEventListener('abort',()=>{probe.expired=true;window.releaseGuests()},{once:true})
      await guests
     }else if(path.includes('/crossing/dub/cast-2-it-')){
      let timeout
      probe.parallel=await Promise.race([scene,new Promise(resolve=>{timeout=setTimeout(resolve,6800,false)})])
      clearTimeout(timeout)
     }else if(path.endsWith('/crossing/store.mp3'))built(true)
     return request(input,init)
    }
   }
   localStorage.setItem('cm.graphics.1',detail?'cinematic':'low')
   if(won)localStorage.setItem('cm.crossing.1',JSON.stringify({chapter,data:{
    v:1,phase:'won',found:Array.from({length:23},(_,i)=>i+1),concertComplete:true
   }}))
   const connect=AudioNode.prototype.connect,meters=[],samples=new Float32Array(2048)
   AudioNode.prototype.connect=function(node,...args){
    if(node instanceof AudioDestinationNode){
     const analyser=this.context.createAnalyser()
     connect.call(this,analyser)
     meters.push(analyser)
    }
    return connect.call(this,node,...args)
   }
   window.peak=()=>Math.max(0,...meters.map(m=>{
    m.getFloatTimeDomainData(samples)
    return Math.max(...samples)
   }))
  },{chapter,won,detail,floor})
  const url=new URL('it/'+(won||floor?'?cm-retry=1':'')+'#domain-'+chapter,site)
  await page.goto(url.href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
  if(won){
   await page.locator('.cr-choices button').first().waitFor()
   // The onstage result already has the same text. Only leaving that
   // choice completes the campaign and retires the active checkpoint.
   assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.phase),'won')
   const overlap=await page.evaluate(()=>{
    window.dispatchEvent(new CustomEvent('cm:trophy',{detail:78}))
    const medal=document.querySelector('.medal-alert').getBoundingClientRect()
    return Array.from(document.querySelectorAll('.ix-paper,.cr-choices button,.cr-nav')).filter(e=>{
     const r=e.getBoundingClientRect()
     return medal.left<r.right&&medal.right>r.left&&medal.top<r.bottom&&medal.bottom>r.top
    }).map(e=>e.className)
   })
   assert.deepEqual(overlap,[],'theatre trophy covers letter or controls')
   await page.keyboard.press('Digit1')
   const end=page.locator('.cr-panel[data-scene="end"]')
   await end.getByText('Dieci si salvano. Due posti restano vuoti.',{exact:true}).waitFor()
   await end.locator('button.cr-mac').waitFor()
   assert.equal(await page.evaluate(()=>localStorage.getItem('cm.crossing.1')),null)
   console.log('PASS · theatre finale and completed save')
   return
  }
  await page.waitForSelector('.cr-ui:not([hidden])')
  await page.waitForTimeout(600)
  await page.waitForFunction(()=>window.peak()>1e-6,null,{timeout:12000,polling:100})
  if(floor){
   const keys=page.locator('.cr-concert .cr-choice')
   await keys.first().waitFor()
   const cdp=await page.context().newCDPSession(page)
   for(const [width,height,side] of [[390,844,0],[568,320,0],[756,308,46]]){
    await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets:{left:side,right:side,bottom:21,top:0}})
    await page.setViewportSize({width,height})
    const buttons=await page.locator('.cr-choice,.cr-pad').evaluateAll(nodes=>nodes.map(el=>{
     const r=el.getBoundingClientRect()
     const hit=document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)
     return r.width>=44&&r.height>=44&&el.contains(hit)&&nodes.every(other=>{
      if(other===el)return true
      const b=other.getBoundingClientRect()
      return r.left>=b.right||r.right<=b.left||r.top>=b.bottom||r.bottom<=b.top
     })
    }))
    assert.deepEqual(buttons,Array(6).fill(true),'concert controls at '+width)
   }
   await keys.first().tap()
   await page.locator('.cr-objective').filter({hasText:/02\s*·\s*12/}).waitFor()
   await keys.last().tap()
   await page.locator('.cr-concert').waitFor({state:'detached'})
   console.log('PASS · concert save, six separate touch targets, change track and leave')
   return
  }
  if(chapter===2||chapter===6){
   const probe=await page.evaluate(()=>{window.releaseGuests();return window.entryProbe})
   assert.equal(probe.guests,chapter===2?1:2)
   assert(!probe.expired,'Guest request timed out before the scene started')
   if(chapter===2)assert(probe.parallel,'Rome waited for the cast before constructing the shop')
   if(chapter===6)assert.deepEqual(probe.models.sort(),['booth106.glb','dog.glb','shrk.glb'])
   console.log('PASS ·',chapter,'started with guest requests still pending')
  }
  assert.equal(await page.locator('.cr-ui:not([hidden])').count(),1)
  if(quiet){
   assert(await page.evaluate(()=>matchMedia('(prefers-reduced-motion: reduce)').matches))
   const cdp=await page.context().newCDPSession(page)
   const insets={top:0,bottom:21,left:59,right:59}
   await cdp.send('Emulation.setSafeAreaInsetsOverride',{insets})
   await page.setViewportSize({width:837,height:412})
   await page.waitForFunction(()=>Array.from(document.querySelectorAll('canvas')).some(c=>{
    const r=c.getBoundingClientRect()
    return r.width>=innerWidth-1&&r.height>=innerHeight-1&&Math.abs(c.width/c.height-innerWidth/innerHeight)<.04
   }))
   assert.equal(await page.locator('.cr-ui:visible').count(),1)
   const clipped=await page.evaluate(({left,right,top,bottom})=>{
    const controls=document.querySelectorAll('.cr-nav,.cr-pad,.cr-actions button,.cr-header,.ix-clock,.cr-caption')
    const errors=Array.from(controls).filter(el=>{
     const r=el.getBoundingClientRect()
     return r.width&&r.height&&(r.left<left||r.right>innerWidth-right||r.top<top||r.bottom>innerHeight-bottom)
    }).map(el=>el.className)
    const text=document.querySelector('.cr-caption').getBoundingClientRect()
    const skip=document.querySelector('.cr-skip').getBoundingClientRect()
    if(text.height&&skip.height&&text.left<skip.right&&text.right>skip.left&&text.bottom>skip.top&&text.top<skip.bottom)
     errors.push('caption covers skip')
    return errors
   },insets)
   assert.deepEqual(clipped,[],chapter+' landscape inset, controls outside '+clipped)
  }
  if(evidence)await page.screenshot({path:evidence+'/chapter-'+chapter+'.jpg',quality:90})
  console.log('PASS ·',chapter,chapters[chapter].key,'HUD and audio signal')
 }finally{await page.close()}
}
try{
 assert.equal(theatreId,9)
 assert.equal(chapters.length,10)
 for(const i of chapters.keys())await open(i)
 await open(6,false,true)
 await open(theatreId,true)
 assert.deepEqual(issues,[])
}finally{await browser.close()}
