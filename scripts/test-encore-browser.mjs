import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {shot} from './qa-shot.mjs'

const url=new URL('it/?cm-retry=1#domain-2',process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const issues=[]
try{
 const page=await browser.newPage({locale:'it-IT',viewport:{width:1024,height:576},serviceWorkers:'block'})
 page.setDefaultTimeout(75000)
 page.on('pageerror',err=>issues.push(err.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|Porta XII (guest|audio)/.test(m.text()))issues.push(m.text())})
 const hits=[]
 page.on('response',r=>{if(/rome-(horse|encore)\./.test(r.url())&&r.ok())hits.push(new URL(r.url()).pathname.split('/').pop())})
 await page.addInitScript(()=>{
  localStorage.setItem('cm.graphics.1','low')
  if(!localStorage.getItem('cm.crossing.1'))localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:2,data:{area:'vault',food:7,meters:10,count:0,bells:3}}))
  const play=AudioBufferSourceNode.prototype.start
  window.encore=[]
  AudioBufferSourceNode.prototype.start=function(...args){
   if(Math.abs(this.buffer?.duration-15)<.02&&!this.loop)window.encore.push(args[1]||0)
   return play.apply(this,args)
  }
 })
 await page.goto(url.href,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').click()
 const ui=page.locator('.cr-ui:not([hidden])')
 await ui.waitFor()
 await page.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('0/12'))
 assert.equal(await page.evaluate(()=>window.encore.length),0)
 await page.keyboard.down('ArrowLeft')
 await page.waitForFunction(()=>window.encore.length===1)
 await page.keyboard.up('ArrowLeft')
 assert.deepEqual(hits.sort(),['rome-encore.mp3','rome-horse.glb'])
 await page.waitForTimeout(2060)
 await shot(page,'Encore')
 await page.keyboard.press('KeyP')
 await page.locator('[data-scene="pause"] .cr-main').click()
 await page.waitForFunction(()=>window.encore.length===2)
 const offsets=await page.evaluate(()=>window.encore)
 assert.equal(offsets[0],0)
 assert(offsets[1]>0&&offsets[1]<15)
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.encore)
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data)
 assert.equal(saved.count,0)
 assert.equal(saved.meters,10)
 assert.equal(saved.hp,1200)
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('cm.trophies.2'))?.earned?.encore!==undefined)
 await page.keyboard.down('KeyW')
 await page.waitForFunction(()=>document.querySelector('.cr-use')?.classList.contains('cr-live'))
 await page.keyboard.up('KeyW')
 await page.keyboard.press('KeyE')
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.count===1)
 await page.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('1/12'))
 assert.equal(await page.evaluate(()=>window.encore.length),2,'the wake must not restart the guest score')
 assert.deepEqual(issues,[])
 console.log('PASS · Porta XII, one turn, cover at',offsets,'medal, restored 0/12 and pickup 1/12')
}finally{await browser.close()}
