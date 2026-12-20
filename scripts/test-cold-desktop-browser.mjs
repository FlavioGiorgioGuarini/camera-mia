import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const base=new URL(process.argv[2]||'http://127.0.0.1:4551/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
for(const scene of ['room','sea']){
 const page=await browser.newPage({locale:'it-IT',viewport:{width:1512,height:982},deviceScaleFactor:2,serviceWorkers:'block'})
 const errors=[]
 if(process.env.CM_CPU){
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:Number(process.env.CM_CPU)})
 }
 page.on('pageerror',e=>errors.push(e.message))
 page.setDefaultTimeout(75000)
 await page.addInitScript(()=>{
  window.framesLog=[]
  window.tasks=[]
  performance.setResourceTimingBufferSize(2000)
  new PerformanceObserver(r=>window.tasks.push(...r.getEntries().map(e=>[e.startTime,e.duration]))).observe({type:'longtask',buffered:true})
  const step=t=>{window.framesLog.push(t);requestAnimationFrame(step)}
  requestAnimationFrame(step)
 })
 const room=scene==='room'
 await page.goto(new URL(room?'it/':'it/#domain-0',base).href,{waitUntil:'domcontentloaded'})
 if(room)await page.click('#macWake')
 const command=page.locator(room?'#cameraFile':'#card[open] .primary')
 await command.waitFor()
 const start=await page.evaluate(()=>performance.now())
 await command.click()
 await page.locator(room?'html:not([data-arriving]) #menu':'.cr-ui:not([hidden])').waitFor()
 const ready=await page.evaluate(()=>performance.now())
 await page.keyboard.down('ArrowLeft')
 await page.waitForTimeout(3600)
 await page.keyboard.up('ArrowLeft')
 const data=await page.evaluate(({start,ready})=>{
  const frames=window.framesLog.filter(x=>x>=ready).slice(0)
  const gaps=frames.slice(1).map((t,i)=>t-frames[i]).sort((a,b)=>a-b)
  const resources=performance.getEntriesByType('resource')
  const tasks=window.tasks
  const peak=(a,b)=>Math.max(0,...tasks.filter(([t])=>a<=t&&t<b).map(([,duration])=>duration))
  const pixels=[...document.querySelectorAll('canvas')].filter(c=>c.clientWidth>500).map(c=>c.width*c.height)
  return {msFromNavigation:Math.round(ready),msToUI:Math.round(ready-start),frames:gaps.length,
   p50:Math.round(gaps[Math.floor(gaps.length*.5)]),p95:Math.round(gaps[Math.floor(gaps.length*.95)]),pixels,
   KiB:Math.round(resources.reduce((s,e)=>s+e.transferSize,0)/1024),requests:resources.length,
   blockingMs:tasks.reduce((s,t)=>s+t[1]-50,0),longTasks:tasks.length,maxBlock:peak(0,Infinity),
   beforeCommand:peak(0,start),opening:peak(start,ready),playing:peak(ready,Infinity)}
 },{start,ready})
 console.log(scene,JSON.stringify(data))
 assert.deepEqual(errors,[])
 assert.equal(Math.max(data.beforeCommand,data.opening,data.playing),data.maxBlock)
 assert(data.frames>0&&data.pixels.length)
 await page.close()
}
}finally{await browser.close()}
