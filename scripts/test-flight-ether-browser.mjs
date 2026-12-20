import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {slot} from '../src/lib/crossing/chapters.ts'

const site=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const still=process.env.IX_ENGINE==='webkit',engine=still?webkit:chromium
const browser=await engine.launch({executablePath:still?undefined:process.env.CHROMIUM_PATH})
const dir=process.env.CM_FRAME_DIR
const full=process.env.FLIGHT_ALL==='1',problems=[]
const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',reducedMotion:still?'reduce':'no-preference',
 isMobile:true,hasTouch:true,viewport:{width:390,height:844}})
const photo=async name=>{
 if(dir)await page.screenshot({path:dir+'/margin-'+engine.name()+'-'+name+'.jpg',type:'jpeg',quality:92})
}
try{
 page.setDefaultTimeout(36000)
 page.on('pageerror',e=>problems.push(e.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|VALIDATE_STATUS/i.test(m.text()))problems.push(m.text().slice(0,200))})
 await page.addInitScript(({slot,phase})=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  localStorage.setItem(slot,JSON.stringify({chapter:4,data:{phase}}))
  Object.defineProperty(window,'DeviceOrientationEvent',{value:class extends Event{},configurable:true})
  const listen=window.addEventListener
  window.addEventListener=function(type,handler,options){
   if(type==='deviceorientation')window.sensor=options?.signal
   return listen.call(this,type,handler,options)
  }
  window.angle=20
  function move(){
   window.dispatchEvent(Object.assign(new Event('deviceorientation'),{alpha:window.angle,beta:65,gamma:0,absolute:false}))
   requestAnimationFrame(move)
  }
  requestAnimationFrame(move)
  const hold=new Promise(resolve=>window.releaseCast=resolve)
  const fetch=window.fetch
  window.fetch=async function(url,...args){
   const response=fetch.call(this,url,...args)
   if(String(url?.url??url).includes('cast-5-it-')){
    window.download=performance.now()
    await hold
   }
   return response
  }
  window.sources=[]
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   window.sources.push([this.buffer?.duration,args[1]||0,this.loopEnd])
   return start.apply(this,args)
  }
 },{slot,phase:full?0:3})
 await page.goto(new URL('it/?cm-retry=1#domain-4',site).href,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').click()
 const ui=page.locator('.cr-ui:not([hidden])')
 const use=page.locator('.cr-use.cr-live')
 const verb=s=>page.waitForFunction(s=>document.querySelector('.cr-ui:not([hidden]) .cr-use.cr-live')?.textContent.includes(s),s)
 await ui.waitFor()
 await page.waitForFunction(()=>window.sources.some(([d])=>Math.abs(d-8.32)<.02))
 if(full){
  const stick=ui.locator('.cr-left')
  const box=await stick.boundingBox()
  const touch=still?null:await page.context().newCDPSession(page)
  let down=false
  for(const path of ['→←↗↙→','↖↘↗←↙↘','←↗↖↘↙→↗']){
   for(const [index,arrow] of [...path].entries()){
    await page.waitForFunction(([count,arrow])=>document.querySelector('.cr-objective')?.textContent.endsWith(count)&&
     document.querySelector('.cr-detail')?.textContent.startsWith(arrow),[(index+1)+' / '+path.length,arrow])
    const dx='→↗↘'.includes(arrow)?1:-1,dy='↗↖'.includes(arrow)?-1:'↙↘'.includes(arrow)?1:0
    const bearing=await stick.evaluate(el=>[parseFloat(el.style.getPropertyValue('--bearing')),getComputedStyle(el,'::after').transform])
    assert(Math.abs(bearing[0]-Math.atan2(dx,-dy))<.0001)
    assert.notEqual(bearing[1],'none')
    if(!index)await photo('approach-'+path.length)
    const radius=dy ? .24 : .34,x=box.x+box.width*(.5+radius*dx),y=box.y+box.height*(.5+radius*dy)
    if(touch)await touch.send('Input.dispatchTouchEvent',{type:down?'touchMove':'touchStart',touchPoints:[{x,y}]})
    else{await page.mouse.move(x,y);if(!down)await page.mouse.down()}
    down=true
    await ui.locator('.cr-left[data-ring="lock"]').waitFor()
    if(!index)await photo('aligned-'+path.length)
   }
  }
  await page.waitForFunction(slot=>JSON.parse(localStorage.getItem(slot)).data?.phase===3,slot)
  if(touch)await touch.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
  else await page.mouse.up()
  assert.equal(await stick.getAttribute('data-ring'),null)
  assert.equal(await ui.locator('.cr-hp').textContent(),'1200 HP')
  console.log('PASS · all 18 gates, continuous stick, lock and orbit at 1200 HP')
 }
 await ui.locator('.cr-skip').tap()
 await verb('Guida')
 const elapsed=await page.evaluate(()=>Math.round(performance.now()-window.download))
 console.log('Etere',elapsed,'ms from cast request to playable scene')
 const pause=page.locator('.cr-nav .cr-round').first()
 const overlay=page.locator('.cr-panel[data-scene=pause]:not([hidden])')
 await pause.tap()
 await overlay.locator('.cm-tab[data-page=controls]').tap()
 const gyro=overlay.locator('[data-phone-look]')
 await gyro.check()
 await overlay.locator('.cr-main').tap()
 await verb('Guida')
 await page.waitForFunction(()=>window.sensor&&!window.sensor.aborted)
 await photo('start')
 const boost=ui.locator('.cr-sling')
 await boost.filter({hasText:'◆'}).tap()
 await boost.filter({hasText:'✦'}).waitFor()
 await use.tap()
 await verb('Ferma')
 await page.evaluate(()=>{window.angle=44})
 await verb('Leggi')
 await page.waitForFunction(()=>window.sensor&&!window.sensor.aborted)
 assert(elapsed>=0&&elapsed<7500,'A pending cast must not hold the archive until timeout')
 assert.equal(await page.evaluate(()=>window.sources.filter(s=>s[2]===200.5).length),1)
 await photo('arrival')
 await use.tap()
 await verb('Continua')
 const saved=()=>page.evaluate(slot=>JSON.parse(localStorage.getItem(slot)),slot)
 const visit=await saved()
 assert.equal(visit.chapter,5)
 assert.deepEqual(visit.data,{type:'margin',pages:[0],open:0,rings:[0],chain:1})
 const voice=()=>page.evaluate(()=>window.sources.filter(([d])=>Math.abs(d-6.57)<.08))
 assert.deepEqual(await voice(),[])
 await page.waitForTimeout(200)
 await page.evaluate(()=>window.releaseCast())
 await page.waitForFunction(()=>window.sources.some(([d])=>Math.abs(d-6.57)<.08))
 const line=await voice()
 assert.equal(line.length,1)
 assert(line[0][1]>.16&&line[0][1]<3.017,'late audio joins the current line')
 await photo('reading')
 await use.tap()
 await verb('Guida')
 assert.deepEqual((await saved()).data,{type:'margin',pages:[0],open:-1,rings:[0],chain:1})
 await use.tap()
 await verb('Ferma')
 await page.keyboard.down('ArrowLeft')
 await verb('Guida')
 await page.keyboard.up('ArrowLeft')
 await use.tap()
 await verb('Ferma')
 await use.tap()
 await verb('Guida')
 assert.deepEqual((await saved()).data,{type:'margin',pages:[0],open:-1,rings:[0],chain:1})
 if(process.env.ETHER_ALL==='1'){
  for(let n=2;n<=17;n++){
   await use.tap()
   await verb('Ferma')
   await page.evaluate(n=>window.angle=20+n*4,n)
   await verb('Leggi')
   if(n===8||n===17)await photo('arrival-'+n)
   await use.tap()
   await verb('Continua')
   const record=(await saved()).data
   assert.equal(new Set(record.pages).size,n)
   assert.equal(record.open,record.pages.at(-1))
   if(n===8||n===17)await photo('reading-'+n)
   await use.tap()
   await verb('Guida')
  }
  assert.equal((await voice()).length,2)
  await use.tap()
  await verb('Attraversa')
  await photo('portal')
  await use.tap()
  await page.waitForFunction(slot=>JSON.parse(localStorage.getItem(slot)).chapter===6,slot)
  console.log('PASS · all 17 pages, both lines, crossing and chapter VI checkpoint')
 }
 assert.deepEqual(problems,[])
 console.log('PASS ·',engine.name(),'orbit, gyro guidance, manual turn and stop, folio checkpoint, voice offset',line[0][1])
}catch(e){
 console.error(problems,(await page.locator('body').innerText()).slice(-450))
 await photo('failure')
 throw e
}finally{await browser.close()}
