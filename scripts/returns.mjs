import assert from 'node:assert/strict'
import {chromium} from 'playwright'
// Run against the local Astro preview. Use an isolated profile, never a visitor's saves.
export async function returns(p,shot,data,go){
 p.setDefaultTimeout(52000)
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  window.meters=[]
  AudioNode.prototype.connect=function(node,...args){
   if(node===this.context.destination){let meter=this.context.createAnalyser();connect.call(this,meter);window.meters.push(meter)}
   return connect.call(this,node,...args)
  }
 })
 const room='html:not([data-arriving]) #visit[open]:not(.atSea) #menu'
 const esc=()=>p.keyboard.press('Escape')
 const samples=[]
 const meter=async()=>{
  await p.waitForFunction(()=>window.meters[0]?.context.state==='running')
  await p.waitForTimeout(330)
  const v=await p.evaluate(()=>{
   const x=new Float32Array(2048),m=meters[0]
   m.getFloatTimeDomainData(x)
   return [Math.max(...x.map(Math.abs)),new Set(meters.map(m=>m.context)).size,m.context.currentTime]
  })
  assert(v[0]>0.000001,JSON.stringify(v))
  assert.equal(v[1],1)
  samples.push(v[0])
 }
 const cycles=Number(process.env.CYCLES||30)
 await p.goto(go)
 await p.waitForSelector('html[data-arriving=ready]')
 await p.keyboard.press('Enter')
 await p.locator('#cameraFile').click()
 await p.waitForSelector(room);await meter()
 for(let n=0;n<cycles;n++){
  if(n%3===0||n===1){
   await p.click(room)
   await p.locator('#body button').filter({hasText:/Pesca/i}).first().click()
   await p.waitForSelector('[data-cast]')
   if(!n){await p.waitForTimeout(1960);await shot('balcony')}
   await p.click('[data-cast]')
   await meter()
   if(n%2)await p.click('#balcony [data-back]');else await esc()
  }else{
   await p.click('#toDomain')
   await p.click('#body details summary')
   let ch=cycles>3?(data.games||0)%9:1
   await p.locator('#body details button').nth(ch).click()
   await p.waitForSelector('.cr-ui')
   await p.waitForTimeout(375)
   await esc()
   await p.waitForSelector('.cr-panel .cr-main')
   if(n%2){await esc();await p.waitForSelector('.cr-ui');await p.locator('.cr-nav button').last().click()}
   else await p.locator('.cr-panel .cr-next').last().click()
   data.games=(data.games||0)+1
  }
  await p.waitForSelector(room)
  assert.equal(await p.locator('#game[open],#card[open],#visit.atSea').count(),0)
  await meter()
  if(!n)await shot('returned')
  if((n+1)%5===0)console.log(n+1,'returns',Math.min(...samples))
 }
 data.cycles=cycles
 await esc();await p.waitForSelector(room)
 await p.evaluate(()=>meters[0].context.suspend())
 await p.click('#menu')
 await esc();await meter()
 await p.click('#leave')
 await p.click('#cameraFile')
 await p.waitForSelector(room)
 await meter()
 await p.goto(go+'?direct#domain-4')
 await p.click('#body .primary')
 await p.waitForSelector('.cr-ui')
 await p.locator('.cr-nav button').last().click()
 await p.waitForSelector(room);await meter()
 await p.evaluate(async()=>{await meters[0].context.close();meters.length=0})
 await p.click('#menu');await esc();await p.waitForSelector(room);await meter()
 data.min=Math.min(...samples);data.samples=samples.length
}

if(import.meta.main){
 const browser=await chromium.launch({executablePath:process.env.CHROME_BIN})
 try{
  const p=await browser.newPage({viewport:{width:1280,height:720},reducedMotion:'reduce'})
  const errors=[],data={}
  p.on('pageerror',err=>errors.push(err.message))
  p.on('console',m=>{if(/GL_INVALID|WebGL: INVALID/.test(m.text()))errors.push(m.text())})
  await returns(p,async()=>{},data,process.argv[2]||'http://localhost:4321/camera-mia/it/')
  assert.deepEqual(errors,[])
  console.log(data)
 }finally{await browser.close()}
}
