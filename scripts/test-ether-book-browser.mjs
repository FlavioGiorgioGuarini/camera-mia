import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const root=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const dir=process.env.CM_FRAME_DIR
const issues=[]
try{
 for(const touch of [false,true]){
  const locale=touch?'ar':'it'
  const p=await browser.newPage({locale,hasTouch:touch,serviceWorkers:'block',
   viewport:touch?{width:390,height:844}:{width:960,height:540},reducedMotion:touch?'reduce':'no-preference'})
  p.on('pageerror',e=>issues.push(e.message))
  p.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
  p.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
  await p.addInitScript(()=>{
   if(location.protocol==='about:')return
   window.folioCaptures=0
   const lock=HTMLCanvasElement.prototype.requestPointerLock
   if(lock)HTMLCanvasElement.prototype.requestPointerLock=function(...args){
    if(document.querySelector('[data-folio]'))window.folioCaptures++
    return lock.apply(this,args)
   }
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   localStorage.setItem('cm.graphics.1','cinematic')
   if(!localStorage.getItem('cm.crossing.1'))localStorage.setItem('cm.crossing.1',JSON.stringify({
    chapter:5,data:{type:'margin',pages:[0,1,2],open:2}
   }))
  })
  const load=async()=>{
   await p.goto(new URL(locale+'/?cm-retry=1#domain-5',root).href,{waitUntil:'domcontentloaded'})
   const primary=p.locator('#card[open] .primary')
   await primary.click()
   try{await p.locator('.cr-ui:not([hidden]) .cr-objective').filter({hasText:'3 / 17'}).waitFor()}
   catch(error){
    console.error({issues,url:p.url(),ui:await p.locator('#game').innerText({timeout:1500}).catch(()=>null)})
    throw error
   }
  }
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data)
  async function checkPointer(){
   const input=await p.locator('.cr-actions .cr-use').evaluate(b=>{
    const r=b.getBoundingClientRect()
    return {locked:!!document.pointerLockElement||window.folioCaptures>0,hit:b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))}
   })
   assert.deepEqual(input,{locked:false,hit:true},'the folio must release mouse capture for the Continue button')
  }
  const snap=async label=>{if(dir){
   await p.waitForTimeout(640)
   await p.screenshot({path:dir+'/book-'+locale+'-'+label+'.jpg',quality:94})
  }}
  await load()
  const objective=p.locator('.cr-ui .cr-objective')
  assert.match(await objective.innerText(),/03/)
  await checkPointer()
  if(!touch){
   // A trusted press must not lock even if loading outlasted the initial
   // activation window on a slow GPU.
   await p.mouse.click(852,270)
   await p.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(()=>r()))))
   await checkPointer()
  }
  await snap('read')
  await p.keyboard.press(touch?'ArrowLeft':'KeyA')
  await objective.filter({hasText:'02'}).waitFor()
  assert.deepEqual(await save(),{type:'margin',pages:[0,1,2],open:1})
  await p.goto('about:blank')
  await load()
  assert.match(await objective.innerText(),/02/)
  await checkPointer()
  assert.equal(await p.locator('.cr-aim').isVisible(),false)
  assert.equal(await p.locator('.cr-tip').isVisible(),false)
  const nav=await p.locator('.cr-nav').boundingBox()
  const detail=await p.locator('.cr-detail').boundingBox()
  assert(detail.x+detail.width<=nav.x||detail.y>=nav.y+nav.height,'text behind pause')
  if(!touch)assert.equal(await p.locator('.cr-detail').evaluate(d=>d.getBoundingClientRect().right<=innerWidth*.38),true)
  await snap('restore')
  await p.locator('.cr-actions .cr-use').click()
  await p.waitForFunction(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.open===-1)
  assert.equal(await p.locator('[data-folio]').count(),0)
  await snap('flight')
  await p.close()
  console.log('PASS ·',locale,'03 → 02 → restore 02 → flight')
 }
 assert.deepEqual(issues,[])
}finally{await browser.close()}
