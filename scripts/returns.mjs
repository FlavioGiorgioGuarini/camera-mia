import assert from 'node:assert/strict'
import {chromium} from 'playwright'
// Run against the local Astro preview. Use an isolated profile, never a visitor's saves.
export async function returns(p,shot,data,go){
 p.setDefaultTimeout(52000)
 await p.addInitScript(()=>{
  const connect=AudioNode.prototype.connect
  window.meters=[]
  window.roomFrames=0
  const gl=WebGL2RenderingContext.prototype,clear=gl.clear
  gl.clear=function(...args){
   if(this.canvas.closest?.('#world'))window.roomFrames++
   return clear.apply(this,args)
  }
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
 let vault,chapters=0
 const marker=await p.evaluate(()=>performance.timeOrigin)
 for(let n=0;n<cycles;n++){
  const mode=n%5
  if(mode===2){
   await p.click(room)
   await p.locator('#body button').filter({hasText:/Pesca/i}).first().click()
   await p.waitForSelector('[data-cast]')
   await p.click('[data-cast]')
   await meter()
   await esc()
  }else{
   if(mode<=1){
    // Use the checkpoint written by the actual entrance and pickup on each return.
    if(!vault)vault=JSON.stringify({chapter:2,data:{area:'street',food:7,meters:3164,bells:7,count:0}})
    await p.evaluate(s=>localStorage.setItem('cm.crossing.1',s),vault)
   }
   await p.click('#toDomain')
   if(mode<=1)await p.click('#body .primary')
   else{
    await p.click('#body details summary')
    await p.locator('#body details button').nth(chapters++%9).click()
   }
   await p.waitForSelector('.cr-ui')
   await p.waitForTimeout(360)
   if(mode<=1){
    if(n===0){
     await p.waitForSelector('.cr-use.cr-live')
     await p.keyboard.press('e')
     await p.waitForFunction(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.area==='vault')
    }
    const before=await p.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.count)
    if(n===0||n===5){
     await p.keyboard.down('w')
     await p.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('/12')&&document.querySelector('.cr-use.cr-live'))
     await p.keyboard.up('w')
     await p.keyboard.press('e')
     await p.waitForFunction(x=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.count===x+1,before)
    }
    vault=await p.evaluate(()=>localStorage.getItem('cm.crossing.1'))
    assert.equal(JSON.parse(vault).data.count,n<5?1:2)
    if(n===0)await shot('collected')
   }
   const snap=()=>p.evaluate(()=>[localStorage.getItem('cm.crossing.1'),localStorage.getItem('cm.trophies.2')])
   if(n===1||n===4){
    await p.keyboard.press('p')
    await p.waitForSelector('.cr-panel .cr-main')
    if(n===1){await p.keyboard.press('p');await p.waitForSelector('.cr-ui')}
   }
   if(n===9){
    await p.mouse.click(545,290);await p.waitForTimeout(250)
    data.lock=await p.evaluate(()=>!!document.pointerLockElement)
   }
   const saved=await snap()
   if(n===6)await p.evaluate(()=>document.querySelector('#game').close())
   else if(n===11)await p.click('.cr-nav .cr-round:nth-child(2)')
   else await esc()
   await p.waitForSelector('#game .cr-shell',{state:'detached',timeout:6500})
   if(n===0||n===5)for(let k=0;k<5;k++)await esc()
   assert.deepEqual(await snap(),saved)
   data.games=(data.games||0)+1
  }
  await p.waitForSelector(room)
  assert.equal(await p.locator('#game[open],#card[open],#visit.atSea,#visit.through,#game .cr-shell').count(),0)
  assert.equal(await p.evaluate(()=>!!document.pointerLockElement),false)
  const rendered=await p.evaluate(()=>[performance.timeOrigin,window.roomFrames])
  assert.equal(rendered[0],marker)
  await meter()
  await p.waitForFunction(x=>window.roomFrames>x,rendered[1],{timeout:4200})
  if(!n)await shot('returned')
  if((n+1)%5===0)console.log(n+1,'returns',Math.min(...samples),JSON.parse(vault).data.count)
 }
 data.bones=JSON.parse(vault).data.count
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
 await p.locator('.cr-nav .cr-round').nth(1).click()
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
