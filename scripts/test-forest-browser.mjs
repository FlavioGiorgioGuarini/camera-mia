import assert from 'node:assert/strict'
import {chromium} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const issues=[]
async function open(data,play){
 const page=await browser.newPage({locale:'it-IT',viewport:{width:800,height:450},serviceWorkers:'block'})
 page.setDefaultTimeout(90000)
 const loaded=new Set()
 page.on('pageerror',error=>issues.push(error.message))
 page.on('response',response=>{
  if(response.status()>=400)issues.push(response.status()+' '+response.url())
  if(response.ok())loaded.add(response.url().split('/').pop())
 })
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|Forest visitor/i.test(m.text()))issues.push(m.text())})
 try{
  await page.addInitScript(data=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   localStorage.setItem('cm.graphics.1','low')
   localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:1,data}))
   const start=AudioBufferSourceNode.prototype.start
   window.played=[]
   AudioBufferSourceNode.prototype.start=function(...args){
    window.played.push(this.buffer?.duration)
    return start.apply(this,args)
   }
  },data)
  await page.goto(new URL('it/?cm-retry=1#domain-1',site).href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
  await page.waitForSelector('.cr-ui:not([hidden])')
  await play(page,loaded)
 }catch(e){
  console.error('Forest',data,issues,await page.locator('body').innerText().then(s=>s.slice(-460)))
  throw e
 }finally{await page.close()}
}
try{
 await open({mask:127,last:6},async(page,loaded)=>{
  await page.locator('.cr-caption').filter({hasText:'Fuck you!'}).waitFor()
  await page.locator('.cr-shell:not(.cr-film) .cr-objective').filter({hasText:'07 / 08'}).waitFor()
  for(const file of ['slender.glb','arrival.mp3','visitor.mp3','whisper.mp3'])assert(loaded.has(file),file)
  const played=await page.evaluate(()=>window.played)
  assert(played.some(t=>Math.abs(t-4.22)<.015),JSON.stringify(played))
  assert(played.some(t=>Math.abs(t-.853)<.04),JSON.stringify(played))
  console.log('PASS · seventh guest, voice + arrival playing and return to car')
 })
 await open({mask:127,stage:'verge'},async(page,loaded)=>{
  await page.locator('.cr-use').filter({hasText:'Liberati'}).waitFor()
  await page.keyboard.press('KeyE')
  await page.locator('.cr-objective').filter({hasText:'08 / 08'}).waitFor()
  assert(!loaded.has('slender.glb'))
  console.log('PASS · saved car, new E and eighth sheet')
 })
 assert.deepEqual(issues,[])
}finally{await browser.close()}
