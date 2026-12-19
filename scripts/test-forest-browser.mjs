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
  if(data.mask===127&&!data.stage&&process.env.GITHUB_ACTIONS){
   // A cold restore used to bypass the visitor and expose the player
   // to the hunter after nine seconds. Keep the network busy longer.
   await page.route('**/slender-web.glb.gz',async route=>{
    await new Promise(resolve=>setTimeout(resolve,14000))
    await route.continue()
   })
  }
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
  for(const file of ['slender-web.glb.gz','arrival.mp3','visitor.mp3','whisper.mp3'])assert(loaded.has(file),file)
  const played=await page.evaluate(()=>window.played)
  assert(played.some(t=>Math.abs(t-4.22)<.015),JSON.stringify(played))
  assert(played.some(t=>Math.abs(t-.853)<.04),JSON.stringify(played))
  console.log('PASS · seventh guest, voice + arrival playing and return to car')
 })
 await open({mask:127,stage:'verge'},async(page,loaded)=>{
  await page.locator('.cr-use').filter({hasText:'Liberati'}).waitFor()
  await page.keyboard.press('KeyE')
  await page.locator('.cr-objective').filter({hasText:'08 / 08'}).waitFor()
  assert(!loaded.has('slender.glb')&&!loaded.has('slender-web.glb.gz'))
  console.log('PASS · saved car, new E and eighth sheet')
 })
 // Start next to an unread indoor page. The opening controls used to
 // reappear across the centre of the attack on closing it.
 await open({mask:1,last:3},async page=>{
  const game=page.locator('.cr-shell:not(.cr-film) .cr-objective')
  await game.filter({hasText:'01 / 08'}).waitFor()
  await page.keyboard.press('KeyE')
  await page.locator('.cr-reading').waitFor()
  // Match the simulation's time cap on both 120 Hz and software WebGL.
  await page.evaluate(async()=>{
   let previous=await new Promise(r=>requestAnimationFrame(r)),age=0
   while(age<420){
    const now=await new Promise(r=>requestAnimationFrame(r))
    age+=Math.min(50,now-previous)
    previous=now
   }
  })
  await page.keyboard.press('KeyE')
  await game.filter({hasText:'02 / 08'}).waitFor()
  assert.equal(await page.locator('.cr-tip').isVisible(),false)
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.mask),9)
  console.log('PASS · indoor page saved, no prompt across the roof impact')
 })
 await open({mask:79,last:6},async page=>{
  await page.locator('.cr-objective').filter({hasText:'05 / 08'}).waitFor()
  // Walk from the saved silo page to the closest ladder. Measure in
  // simulation time, as in the actual controls on a slow software GPU.
  const approach=await page.evaluate(async()=>{
   async function move(code,seconds){
    const key=type=>window.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true,cancelable:true}))
    const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
    let previous=await frame(),t=0
    key('keydown')
    try{
     while(t<seconds){
      const now=await frame()
      t+=Math.min(.05,(now-previous)/1000);previous=now
      if(document.querySelector('.cr-use.cr-live')?.textContent.trim().endsWith('01'))return true
     }
    }finally{key('keyup')}
   }
   return await move('KeyS',.513)||await move('KeyA',1.8)||await move('KeyW',.32)
  })
  assert(approach)
  await page.keyboard.press('KeyE')
  await page.keyboard.down('KeyW')
  await page.locator('.cr-caption').filter({hasText:'Para te ad mortem.'}).waitFor()
  await page.keyboard.up('KeyW')
  await page.locator('.cr-objective').filter({hasText:/01\s+10 \/ 15 m/}).waitFor()
  assert.match(await page.locator('.cr-hp').innerText(),/1200/)
  assert(await page.evaluate(()=>window.played.some(t=>Math.abs(t-2.073)<.045)))
  console.log('PASS · ladder freeze, whisper and same rung without injury')
 })
 assert.deepEqual(issues,[])
}finally{await browser.close()}
