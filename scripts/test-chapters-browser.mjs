// Smoke the prologue, all active chapters and the won save at the theatre.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {chapters,theatreId} from '../src/lib/crossing/chapters.ts'

const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const issues=[]
async function open(chapter,won=false){
 const page=await browser.newPage({locale:'it-IT',viewport:{width:960,height:540},serviceWorkers:'block'})
 page.setDefaultTimeout(45000)
 const fail=message=>issues.push(chapter+' '+message)
 page.on('pageerror',error=>fail(error.message))
 page.on('response',response=>{if(response.status()>=400)fail(response.status()+' '+response.url())})
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))fail(m.text())})
 try{
  await page.addInitScript(({chapter,won})=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   localStorage.setItem('cm.graphics.1','low')
   if(won)localStorage.setItem('cm.crossing.1',JSON.stringify({chapter,data:{
    v:1,phase:'won',found:Array.from({length:23},(_,i)=>i+1),concertComplete:true
   }}))
   const connect=AudioNode.prototype.connect,meters=[],samples=new Float32Array(2048)
   AudioNode.prototype.connect=function(node,...args){
    if(node instanceof AudioDestinationNode){
     const analyser=this.context.createAnalyser()
     connect.call(this,analyser)
     meters.push(analyser)
    }
    return connect.call(this,node,...args)
   }
   window.peak=()=>Math.max(0,...meters.map(m=>{
    m.getFloatTimeDomainData(samples)
    return Math.max(...samples)
   }))
  },{chapter,won})
  const url=new URL('it/'+(won?'?cm-retry=1':'')+'#domain-'+chapter,site)
  await page.goto(url.href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
  if(won){
   await page.locator('.cr-choices button').first().waitFor()
   await page.keyboard.press('Digit1')
   await page.getByText('I dodici sono tornati',{exact:true}).last().waitFor()
   assert.equal(await page.evaluate(()=>localStorage.getItem('cm.crossing.1')),null)
   console.log('PASS · theatre finale and completed save')
   return
  }
  await page.waitForSelector('.cr-ui:not([hidden])')
  await page.waitForTimeout(600)
  await page.waitForFunction(()=>window.peak()>1e-6,null,{timeout:12000,polling:100})
  assert.equal(await page.locator('.cr-ui:not([hidden])').count(),1)
  console.log('PASS ·',chapter,chapters[chapter].key,'HUD and audio signal')
 }finally{await page.close()}
}
try{
 assert.equal(theatreId,9)
 assert.equal(chapters.length,10)
 for(const i of chapters.keys())await open(i)
 await open(theatreId,true)
 assert.deepEqual(issues,[])
}finally{await browser.close()}
