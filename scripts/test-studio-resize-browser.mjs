import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const compact=process.env.MAC_ENGINE==='webkit',engine=compact?webkit:chromium
const b=await engine.launch({executablePath:compact?undefined:process.env.CHROMIUM_PATH})
try{
 const before=compact?{width:390,height:844}:{width:1056,height:632}
 const after=compact?{width:844,height:390}:{width:816,height:725}
 const p=await b.newPage({locale:'it-IT',viewport:before,serviceWorkers:'block',hasTouch:compact,isMobile:compact})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}))
 await p.goto(new URL('it/',process.argv[2]||'http://127.0.0.1:4321/camera-mia/').href,{waitUntil:'domcontentloaded'})
 const press=async selector=>compact?p.tap(selector):p.click(selector)
 await press('#macWake');await press('#cameraFile')
 await p.locator('html:not([data-arriving]) #menu').waitFor()
 const draw=p.locator('#world canvas')
 const count=async()=>draw.evaluate(c=>{
  const observer=new MutationObserver(()=>{})
  observer.observe(c,{attributes:true,attributeFilter:['width','height']})
  for(let i=0;i<8;i++)dispatchEvent(new Event('resize'))
  const writes=observer.takeRecords().length
  observer.disconnect()
  return writes
 })
 const idle=await count()
 await p.setViewportSize(after)
 await p.waitForFunction(({width,height})=>{
  const c=document.querySelector('#world canvas')
  return Math.abs(c.width/c.height-width/height)<.01
 },after)
 const rotated=await count()
 await press('#leave')
 await press('#cameraFile')
 await p.locator('html:not([data-arriving]) #menu').waitFor()
 const returned=await count()
 assert(await draw.evaluate(c=>c.width>1&&c.height>1&&!c.getContext('webgl2').isContextLost()))
 const result={idle,rotated,returned,errors}
 console.log(engine.name(),result)
 assert.deepEqual(result,{idle:0,rotated:0,returned:0,errors:[]})
}finally{await b.close()}
