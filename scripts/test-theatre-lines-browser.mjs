import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {chapterDub} from '../src/lib/crossing/dub-cast.ts'
import {theatreCues} from '../src/lib/crossing/theatre-cues.ts'

const site=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const engine=process.env.IX_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
const lines=chapterDub(9,'it').lines,at=theatreCues(lines)
const start=at('incident',16.65),next=at('incident',20)
try{
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',reducedMotion:'reduce',
  hasTouch:true,isMobile:true,viewport:{width:568,height:320}})
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
 await page.addInitScript(({from,to})=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.stage.1',JSON.stringify({size:1.4}))
  localStorage.setItem('cm.graphics.1','low')
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:9,data:{
   v:1,phase:'incident',age:16650,concertComplete:true
  }}))
  const proto=AudioBufferSourceNode.prototype,play=proto.start
  window.takes=[]
  proto.start=function(...args){
   const offset=args[1]??0
   if(this.buffer?.duration>to&&offset>=from&&offset<to)window.takes.push(offset)
   return play.apply(this,args)
  }
 },{from:lines[start.key][0],to:lines['theatre.09'][0]})
 await page.goto(new URL('it/?cm-retry=1#domain-9',site).href,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').tap()
 const ui=page.locator('.cr-ui:not([hidden])')
 const words=ui.locator('.cr-caption .cm-words')
 const phrase=text=>words.filter({hasText:text}).waitFor({timeout:18000})
 await phrase('Posso riportarli')
 const badge=await ui.locator('.cr-caption .cm-strap').elementHandle()
 await page.keyboard.press('KeyP')
 const resume=page.locator('[data-scene="pause"] .cr-main')
 await resume.waitFor()
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data)
 assert.equal(saved.phase,'incident')
 await resume.tap()
 await phrase('Restate con me')
 assert(await badge.evaluate(e=>e.isConnected),'pendant remounted during speech')
 await phrase('L’inflazione')
 const mask=await ui.locator('.cr-caption .cm-strap').elementHandle()
 await phrase('Ci ha risposto il silenzio')
 assert(await mask.evaluate(e=>e.isConnected))
 const result=await page.evaluate(()=>{
  const el=document.querySelector('.cr-caption'),body=el.querySelector('.cm-words')
  const box=el.getBoundingClientRect(),skip=document.querySelector('.cr-skip').getBoundingClientRect()
  return {takes:window.takes,clip:body.scrollHeight-body.clientHeight,top:box.top,gap:skip.left-box.right}
 })
 assert.equal(result.takes.length,3,JSON.stringify(result))
 const [entry,continued,reply]=result.takes
 assert(Math.abs(entry-lines[start.key][0]-(16.65-start.start)*start.pace)<.15)
 assert(continued>entry&&Math.abs(continued-lines[start.key][0]-(saved.age/1000-start.start)*start.pace)<.22)
 assert(Math.abs(reply-lines[next.key][0])<.2)
 assert(result.clip<=1&&result.top>160&&result.gap>=0,JSON.stringify(result))
 assert.deepEqual(issues,[])
 console.log('PASS · theatre 140% touch, checkpoint, pause, same pendant and uninterrupted reply',engine.name(),result)
}finally{await browser.close()}
