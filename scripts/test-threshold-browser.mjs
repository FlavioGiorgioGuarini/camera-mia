import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {foldBuffer} from '../src/lib/crossing/theatre-foley.ts'

// Fingerprint the actual cue. Its duration includes the falling programmes.
const span=foldBuffer({createBuffer(channels,size,rate){
 const samples=Array.from({length:channels},()=>new Float32Array(size))
 return {duration:size/rate,getChannelData:i=>samples[i]}
}}).duration
const root=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const issues=[]
try{
 for(const reduced of [false,true]){
  const page=await browser.newPage({locale:'it-IT',viewport:{width:912,height:552},
   reducedMotion:reduced?'reduce':'no-preference',serviceWorkers:'block'})
  page.setDefaultTimeout(45000)
  page.on('pageerror',error=>issues.push(error.message))
  page.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
  page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
  await page.addInitScript(({reduced,detail,realtime,span})=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   localStorage.setItem('cm.graphics.1',detail?'cinematic':'low')
   localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:9,data:{
    v:1,phase:'incident',age:5630,concertComplete:true
   }}))
   const proto=AudioBufferSourceNode.prototype,start=proto.start,stop=proto.stop
   const observed=new Set()
   window.take={offsets:[],stops:0}
   proto.start=function(...args){
    if(this.buffer?.numberOfChannels===2&&this.buffer.sampleRate===24000&&Math.abs(this.buffer.duration-span)<.0001){
     window.take.offsets.push(args[1]||0)
     observed.add(this)
     // Pause on the first cue, before SwiftShader can spend seconds
     // drawing a frame. A completed cue must not restart on resume.
     if(!realtime&&!reduced&&window.take.offsets.length===1)
      queueMicrotask(()=>window.dispatchEvent(new KeyboardEvent('keydown',{code:'KeyP',key:'p'})))
    }
    return start.apply(this,args)
   }
   proto.stop=function(...args){
    if(observed.has(this))window.take.stops++
    return stop.apply(this,args)
   }
  },{reduced,span,detail:process.env.CM_DETAIL==='1',realtime:!!process.env.CM_FRAME_DIR})
  await page.goto(new URL('it/?cm-retry=1#domain-9',root).href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
  if(reduced||process.env.CM_FRAME_DIR){
   await page.waitForSelector('.cr-ui:not([hidden])')
   await page.waitForTimeout(165)
   await page.keyboard.press('KeyP')
  }
  const button=page.locator('[data-scene="pause"] .cr-main')
  await button.waitFor()
  const first=await page.evaluate(()=>window.take)
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data)
  console.log('threshold pause',saved.phase,saved.age,first)
  assert.equal(saved.phase,'incident')
  assert.equal(first.stops,reduced?0:1)
  if(!reduced){
   assert(first.offsets[0]>.25,'seek on entry')
   assert(saved.age>5630&&first.offsets[0]+(saved.age-5630)/1000<span,'pause during cue')
  }
  await button.click()
  if(!reduced)await page.waitForFunction(()=>window.take.offsets.length>=2,null,{timeout:5000})
  if(reduced||process.env.CM_FRAME_DIR)await page.waitForTimeout(520)
  if(process.env.CM_FRAME_DIR)await page.screenshot({path:process.env.CM_FRAME_DIR+'/threshold-'+reduced+'.jpg',quality:94})
  const last=await page.evaluate(()=>window.take)
  assert.equal(last.offsets.length,reduced?0:2)
  if(!reduced){
   assert(last.offsets[1]>last.offsets[0])
   assert(Math.abs(last.offsets[1]-last.offsets[0]-(saved.age-5630)/1000)<.002)
  }
  console.log('PASS · theatre threshold · reduced',reduced,'offsets',last.offsets)
  await page.close()
 }
 assert.deepEqual(issues,[])
}finally{await browser.close()}
