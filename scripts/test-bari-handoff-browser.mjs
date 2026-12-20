import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {chapterDub} from '../src/lib/crossing/dub-cast.ts'

const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const touch=process.env.IX_ENGINE==='webkit'
const browser=touch?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const issues=[]
let release
const stage=new Promise(resolve=>{release=resolve})
try{
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',reducedMotion:'reduce',
  hasTouch:touch,viewport:touch?{width:390,height:844}:{width:920,height:600}})
 page.setDefaultTimeout(45000)
 page.on('pageerror',e=>issues.push(e.message))
 page.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
 await page.addInitScript(({origin,bank})=>{
  if(location.origin!==origin||window!==window.top)return
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  // An old save past the end of today's route clamps to the theatre door.
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:8,data:{at:10000}}))
  const probe=window.handoff={requests:0,waiting:false,attacks:0}
  const request=window.fetch.bind(window)
  const cast=new Promise(resolve=>{window.joinCast=resolve})
  window.fetch=async(input,init)=>{
   if(String(input.url??input).endsWith('/crossing/'+bank+'.mp3')){
    probe.requests++;probe.waiting=true;await cast;probe.waiting=false
   }
   return request(input,init)
  }
  const play=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   // The arrival cello has a mono bow transient of 325 ms.
   if(this.buffer?.numberOfChannels===1&&Math.abs(this.buffer.duration-.325)<.0001&&
     document.querySelector('.cr-theatre .cr-ui:not([hidden])'))probe.attacks++
   return play.apply(this,args)
  }
 },{origin:site.origin,bank:chapterDub(9,'it').bank})
 const module='**/_astro/petruzzelli.*.js'
 await page.route(module,async route=>{await stage;await route.continue()})
 await page.goto(new URL('it/?cm-retry=1#domain-8',site).href,{waitUntil:'domcontentloaded'})
 const start=page.locator('#card[open] .primary')
 const imported=page.waitForRequest(module)
 if(touch)await start.tap();else await start.click()
 await page.locator('.cr-ui:not([hidden])').waitFor()
 await page.keyboard.press('Space')
 await imported
 const save=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')))
 assert.deepEqual(await save(),{chapter:9},'finish lost during cold import')
 const begin=Date.now()
 release()
 await page.locator('.cr-theatre .cr-ui:not([hidden])').waitFor()
 await page.waitForFunction(()=>window.handoff.attacks>0)
 const stats=await page.evaluate(()=>({...window.handoff}))
 const ms=Date.now()-begin
 assert.equal(stats.requests,1)
 assert.equal(stats.waiting,true)
 await page.evaluate(()=>window.joinCast())
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('cm.crossing.1'))?.data?.v===1)
 await page.keyboard.press('KeyP')
 await page.locator('[data-scene="pause"] .cr-main').waitFor()
 assert.equal((await save()).chapter,9)
 assert.deepEqual(issues,[])
 console.log('PASS VIII → IX · save before import, cello before dialogue, pause',touch?'WebKit':'Chromium',{ms,...stats})
}finally{release();await browser.close()}
