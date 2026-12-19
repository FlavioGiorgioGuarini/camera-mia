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
   await p.locator('.cr-ui:not([hidden]) .cr-objective').filter({hasText:'3 / 17'}).waitFor()
  }
  const save=()=>p.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data)
  const snap=async label=>{if(dir){
   await p.waitForTimeout(640)
   await p.screenshot({path:dir+'/book-'+locale+'-'+label+'.jpg',quality:94})
  }}
  await load()
  const objective=p.locator('.cr-ui .cr-objective')
  assert.match(await objective.innerText(),/03/)
  await snap('read')
  await p.keyboard.press(touch?'ArrowLeft':'KeyA')
  await objective.filter({hasText:'02'}).waitFor()
  assert.deepEqual(await save(),{type:'margin',pages:[0,1,2],open:1})
  await p.goto('about:blank')
  await load()
  assert.match(await objective.innerText(),/02/)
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
