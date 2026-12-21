import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.env.PRELOAD_ENGINE==='webkit'?webkit:chromium
const finished=process.env.PRELOAD_FINISHED==='1'
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
const page=await browser.newPage({locale:'it-IT',viewport:{width:844,height:480},isMobile:engine===webkit,hasTouch:true,serviceWorkers:'block'})
page.setDefaultTimeout(60000)
const issues=[]
const mac=[]
page.on('request',r=>{
 const path=new URL(r.url()).pathname
 if(path.startsWith(site.pathname+'entry/')&&path.endsWith('.glb'))mac.push(path.split('/').pop())
})
page.on('pageerror',err=>issues.push(err.message))
page.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())})
try{
 // Astro preview sends no-cache. Exercise the completed-response path
 // with the real Pages policy locally, leaving public headers untouched.
 if(['localhost','127.0.0.1'].includes(site.hostname)){
  await page.route('**/crossing/flight/*',async route=>{
   const response=await route.fetch()
   await route.fulfill({response,headers:{...response.headers(),'cache-control':'max-age=600'}})
  })
 }
 await page.addInitScript(finished=>{
  const connection=Object.assign(new EventTarget(),{effectiveType:'4g',downlink:30,saveData:false})
  Object.defineProperty(navigator,'connection',{value:connection})
  localStorage.setItem('cm.graphics.1','low')
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:4,data:{phase:0}}))
  const fetch=window.fetch.bind(window)
  window.requests=[]
  const decode=BaseAudioContext.prototype.decodeAudioData
  BaseAudioContext.prototype.decodeAudioData=function(bytes,...args){
   if(bytes.byteLength===window.crySize)window.foreground=true
   return decode.call(this,bytes,...args)
  }
  const gate=new Promise(resolve=>window.releaseModel=()=>{
   connection.saveData=true
   connection.dispatchEvent(new Event('change'))
   resolve()
  })
  window.fetch=async (url,options)=>{
   // The separate fleet queue is covered in the garage tests.
   if(String(url).includes('?cm=garage-')&&options?.priority==='low'){
    return new Promise((_,reject)=>options.signal.addEventListener('abort',()=>reject(options.signal.reason)))
   }
   if(String(url).includes('/crossing/flight/')){
    const name=String(url).split('/').pop()
    window.requests.push([name,options?.priority])
    if(options?.priority==='low'&&name===(finished?'liberty.glb':'godzilla.glb')){
     const response=await fetch(url,options)
     // Pause on the first or second GLB to cover both a split header
     // and a completed Godzilla download just before entering the game.
     let sent=false
     const stream=response.body.pipeThrough(new TransformStream({
      async transform(chunk,out){
       if(sent){out.enqueue(chunk);return}
       if(!chunk.length)return
       sent=true
       out.enqueue(chunk.subarray(0,1))
       window.modelPending=true
       // Software rendering can take longer than the 18 s stall timeout.
       // Model a slow but progressing response. Keep the GLB header
       // incomplete until the foreground reader has taken ownership.
       let offset=1
       while(offset<Math.min(chunk.length,11)){
        let timer
        const next=new Promise(resolve=>{timer=setTimeout(()=>resolve(true),5000)})
        const waiting=await Promise.race([gate,next])
        clearTimeout(timer)
        if(!waiting)break
        out.enqueue(chunk.subarray(offset,offset+1))
        offset++
       }
       await gate
       if(chunk.length>offset)out.enqueue(chunk.subarray(offset))
      }
     }))
     const pending=new Response(stream,response)
     pending.clone=()=>{window.cloned=true;return Response.prototype.clone.call(pending)}
     return pending
    }
    const response=await fetch(url,options)
    if(name==='roar.wav'||finished&&name==='godzilla.glb'){
     let size=0
     return new Response(response.body.pipeThrough(new TransformStream({
      transform(chunk,out){size+=chunk.byteLength;out.enqueue(chunk)},
      flush(){
       if(name==='roar.wav')window.crySize=size
       else window.kingReady=true
      }
     })),response)
    }
    return response
   }
   return fetch(url,options)
  }
 },finished)
 await page.goto(new URL('it/',site).href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 await page.waitForSelector('#visit[data-classic]:not([data-classic-pending])',{state:'attached'})
 assert.deepEqual(mac.sort(),['classic.glb','keyboard.glb'],'single transfer per Macintosh part')
 assert.equal(await page.evaluate(()=>window.cmClassic?.size??0),0,'unclaimed Macintosh bytes')
 await page.locator('#macWake').tap()
 await page.locator('#resumeFile').tap()
 await page.locator('#macCV[open] .paperText').waitFor()
 // Cover a restored CV tab as well as a fresh Mac. The fast network above
 // would otherwise start the saved flight and the entire garage by now.
 await page.evaluate(()=>window.dispatchEvent(new PageTransitionEvent('pageshow',{persisted:true})))
 assert.deepEqual(await page.evaluate(()=>window.requests),[],'game streamed behind the CV')
 await page.keyboard.press('Escape')
 await page.locator('#macCV[open]').waitFor({state:'detached'})
 await page.locator('#cameraFile').tap()
 const mirror=page.locator('html:not([data-arriving]) #visit[open] #toDomain')
 await mirror.waitFor()
 await page.waitForFunction(full=>window.modelPending&&(!full||window.kingReady),finished)
 const expected=['godzilla.glb','liberty.glb','roar.wav','prison-song.mp3'].map(file=>[file,'low'])
 assert.deepEqual(await page.evaluate(()=>window.requests),expected)
 await mirror.tap()
 await page.locator('#card[open] .primary').tap()
 // Decoding the roar proves the active flight took ownership of the
 // opening batch. The held model must still block the first game frame.
 await page.waitForFunction(()=>window.foreground)
 assert.equal(await page.locator('.cr-ui:visible').count(),0)
 await page.evaluate(()=>window.releaseModel())
 await page.waitForSelector('.cr-ui:not([hidden])')
 await page.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('New York'))
 const names=await page.evaluate(()=>window.requests.map(([name])=>name))
 assert.deepEqual(names.sort(),['godzilla.glb','liberty.glb','prison-song.mp3','roar.wav'])
 assert.equal(await page.evaluate(()=>!!window.cloned),false)
 assert.deepEqual(issues,[])
 console.log('PASS ·',engine.name(),'touch, room → mirror → IV',finished?'after download':'with split header','no clone, one request per model and track even when data saver activates')
} catch(error){
 console.error(issues,await page.evaluate(()=>[window.requests,document.body.innerText.slice(-320)]))
 throw error
} finally {await browser.close()}
