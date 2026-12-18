import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const page=await browser.newPage({locale:'it-IT',viewport:{width:844,height:480},hasTouch:true,serviceWorkers:'block'})
page.setDefaultTimeout(60000)
const issues=[]
page.on('pageerror',err=>issues.push(err.message))
page.on('response',r=>{if(r.status()>=400)issues.push(r.status()+' '+r.url())})
try{
 await page.addInitScript(()=>{
  const connection=Object.assign(new EventTarget(),{effectiveType:'4g',downlink:30,saveData:false})
  Object.defineProperty(navigator,'connection',{value:connection})
  localStorage.setItem('cm.graphics.1','low')
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:4,data:{phase:0}}))
  const fetch=window.fetch.bind(window)
  window.requests=[]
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
    if(name==='godzilla.glb'&&options?.priority==='low'){
     const response=await fetch(url,options)
     window.modelPending=true
     await gate
     return response
    }
   }
   return fetch(url,options)
  }
 })
 await page.goto(new URL('it/',site).href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 await page.locator('#macWake').tap()
 await page.locator('#cameraFile').tap()
 const mirror=page.locator('html:not([data-arriving]) #visit[open] #toDomain')
 await mirror.waitFor()
 await page.waitForFunction(()=>window.modelPending)
 assert.deepEqual(await page.evaluate(()=>window.requests),[['godzilla.glb','low']])
 await mirror.tap()
 await page.locator('#card[open] .primary').tap()
 await page.waitForFunction(()=>window.requests.some(([file,p])=>file==='liberty.glb'&&p==='high'))
 await page.evaluate(()=>window.releaseModel())
 await page.waitForSelector('.cr-ui:not([hidden])')
 await page.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('New York'))
 const names=await page.evaluate(()=>window.requests.map(([name])=>name))
 assert.deepEqual(names.sort(),['godzilla.glb','liberty.glb','prison-song.mp3','roar.wav'])
 assert.deepEqual(issues,[])
 console.log('PASS · touch, room → mirror → IV during preload, one request per model and track even when data saver activates')
} catch(error){
 console.error(issues,await page.evaluate(()=>[window.requests,document.body.innerText.slice(-320)]))
 throw error
} finally {await browser.close()}
