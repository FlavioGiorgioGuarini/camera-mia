import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {shot} from './qa-shot.mjs'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const issues=[]
async function run(phase,viewport){
 const page=await browser.newPage({locale:'it-IT',viewport,serviceWorkers:'block',hasTouch:phase===2})
 page.setDefaultTimeout(90000)
 const loaded=new Set()
 page.on('pageerror',err=>issues.push(err.message))
 page.on('response',r=>{
  if(r.status()>=400)issues.push(r.status()+' '+r.url())
  if(r.ok())loaded.add(r.url().split('/').pop())
 })
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|Couldn't load texture/i.test(m.text()))issues.push(m.text())})
 try{
  await page.addInitScript(phase=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   localStorage.setItem('cm.graphics.1',phase===2?'low':'high')
   localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:4,data:{phase}}))
   const start=AudioBufferSourceNode.prototype.start
   window.played=[]
   AudioBufferSourceNode.prototype.start=function(...args){
    const t=this.buffer?.duration
    if(t>7)window.played.push({t,offset:args[1],loop:this.loop})
    return start.apply(this,args)
   }
  },phase)
  await page.goto(new URL('it/?cm-retry=1#domain-4',site).href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
  await page.waitForSelector('.cr-ui:not([hidden])')
  await page.waitForFunction(()=>window.played.some(p=>Math.abs(p.t-8.32)<.02))
  const objective=await page.locator('.cr-objective').innerText()
  assert.match(objective,[/New York/,null,/lamento/i,/atmosfera/i][phase])
  for(const f of ['liberty.glb','godzilla.glb','prison-song.mp3','roar.wav'])assert(loaded.has(f),f)
  assert(![...loaded].some(name=>/^(plea-|flight\.mp3|horizon\.mp3|cast-4-|voice-it)/.test(name)))
  assert.equal(await page.locator('.cr-caption').textContent(),'')
  const track=async()=>page.evaluate(()=>window.played.filter(p=>p.t>180&&p.loop))
  assert.equal((await track()).length,1)
  await shot(page,'NY'+phase)
  if(phase===0){
   await page.keyboard.press('KeyP')
   await page.locator('[data-scene="pause"] .cr-main').click()
   await page.waitForFunction(()=>window.played.filter(p=>p.t>180&&p.loop).length===2)
   assert((await track())[1].offset>0)
   await page.keyboard.down('ArrowRight')
   await page.waitForFunction(()=>document.querySelector('.cr-detail')?.textContent.includes('✓'))
   await shot(page,'Approach')
   await page.keyboard.up('ArrowRight')
  }
  if(phase===2){
   const target=page.locator('.cr-left[data-ring="seek"]')
   const angle=await target.evaluate(el=>parseFloat(el.style.getPropertyValue('--bearing')))
   assert(Math.abs(angle+Math.PI/2)<.00001)
   await page.keyboard.down('ArrowLeft')
   await page.locator('.cr-left[data-ring="lock"]').waitFor()
   await page.keyboard.up('ArrowLeft')
  }
  if(phase===3){
   // The former plea triggered 560 ms after entering orbit.
   await page.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('Orizzonte'))
   assert.equal(await page.locator('.cr-caption').textContent(),'')
   assert.equal((await track()).length,1)
  }
  console.log('PASS · flight phase',phase,objective,JSON.stringify(await page.evaluate(()=>window.played)).slice(0,320))
 }catch(err){
  console.log('Flight error',phase,issues,await page.locator('body').innerText().then(s=>s.slice(-540)))
  throw err
 }finally{await page.close()}
}
try{
 await run(0,{width:1152,height:648})
 await run(2,{width:390,height:844})
 await run(3,{width:800,height:450})
 assert.deepEqual(issues,[])
}finally{await browser.close()}
