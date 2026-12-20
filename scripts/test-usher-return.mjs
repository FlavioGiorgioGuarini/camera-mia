// End-to-end test of the last original seal through the real corridor
// checkpoint. No access to game internals, even for the three late forms.
import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {fixture} from './recurrence-dev.mjs'
import {journal,bosses} from '../src/lib/crossing/journey.ts'
import {encounters,phrasesFor} from '../src/lib/crossing/cinema-duel.ts'
import {recital} from '../src/lib/crossing/recitals.ts'
import {doorZ} from '../src/lib/crossing/cinema-camera.ts'
const mobile=process.env.IX_ENGINE==='webkit'
const cycle=mobile?1:8,base=encounters[20][1].length,key='usher:0'
const seen=Array.from({length:17},(_,i)=>i)
const entries=fixture(cycle,3,{cinema:1,seen,cleared:17,defeated:3,z:doorZ(16),
 duel:{room:20,round:base-1}},bosses[3].filter(id=>id!==key))
const url=new URL('it/?cm-retry=1#domain-3',process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
assert.equal(url.hostname,'127.0.0.1')
const browser=await (mobile?webkit:chromium).launch({executablePath:mobile?undefined:process.env.CHROMIUM_PATH})
try{
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',isMobile:mobile,hasTouch:true,
  viewport:mobile?{width:390,height:844}:{width:1100,height:670}})
 page.setDefaultTimeout(45000)
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|VALIDATE_STATUS/i.test(m.text()))issues.push(m.text().slice(0,250))})
 await page.addInitScript(({entries,origin})=>{
  if(window!==window.top||location.origin!==origin)return
  window.addEventListener('pointerdown',e=>{
   const ui=document.querySelector('.cr-ui:not([hidden])')
   window.lastContact={phase:ui?.dataset.beat,left:ui?.style.getPropertyValue('--window'),
    target:ui?.dataset.target,action:e.target.textContent?.slice(0,30),primary:e.isPrimary}
  },true)
  if(sessionStorage.hasProbe)return
  for(const [k,v] of Object.entries(entries))localStorage.setItem(k,v)
  localStorage.setItem('cm.graphics.1','low')
  sessionStorage.hasProbe='1'
 },{entries,origin:url.origin})
 const ui=page.locator('.cr-ui:not([hidden])')
 // Read the signal, hit target and time budget in the SAME frame. Calling
 // locator.tap after a separate read waits for two more stable frames and
 // can miss the end of a cue on the software renderer. Still send a real
 // touch through the browser and verify the element actually hit.
 async function respond(phase){
  const prompt=await page.waitForFunction(beat=>{
   const ui=document.querySelector('.cr-ui:not([hidden])')
   if(ui?.dataset.beat!==beat)return
   const buttonId=Number(ui.dataset.target)-1
   const button=ui.querySelectorAll('.cr-choices button')[buttonId]
   if(!button||button.disabled)return
   const {x,y,width,height}=button.getBoundingClientRect()
   const cx=x+width/2,cy=y+height/2
   if(width<40||height<40||!button.contains(document.elementFromPoint(cx,cy)))return
   return {buttonId,cx,cy,left:ui.style.getPropertyValue('--window')}
  },phase)
  const point=await prompt.jsonValue()
  await page.touchscreen.tap(point.cx,point.cy)
  await prompt.dispose()
  return point
 }
 const snapshot=()=>page.evaluate(k=>JSON.parse(localStorage[k].split('|').slice(1).join('|')),journal)
 const beat=async s=>page.waitForFunction(s=>document.querySelector('.cr-ui')?.dataset.beat===s,s)
 const photo=async name=>{
  if(process.env.CM_FRAME_DIR)await page.screenshot({path:process.env.CM_FRAME_DIR+'/'+(mobile?'portrait':'wide')+'-'+name+'.jpg',quality:90})
 }
 const start=async()=>{
  await page.goto(url.href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
  await ui.waitFor()
 }
 await start()
 const wins=(await snapshot()).profile.wins
 let responses=0
 for(const [index,phrase] of phrasesFor(20,cycle).slice(base-1).entries()){
  if(index){
   await beat('evolve')
   assert(!(await ui.locator('.cr-skip').isVisible()))
   const state=(await snapshot()).run
   assert.equal(state.data.duel.round,base+index-1)
   assert(!state.victories.includes(key))
   assert.equal(state.forms.filter(f=>f.startsWith(key+':')).length,index)
   if(index===2){
    await page.reload({waitUntil:'domcontentloaded'})
    // The retry hint is consumed exactly once. On a clean second visit
    // choose the saved NG+ slot. The direct chapter button is a preview.
    await page.locator('#card[open] button').filter({hasText:'NG+'+cycle+' · '}).click()
    await beat('evolve')
    assert.deepEqual((await snapshot()).run.forms,state.forms)
   }
   const text=await ui.innerText()
   assert(text.includes(recital(key,index-1)))
   for(let j=index;j<3;j++)assert(!text.includes(recital(key,j)))
   if(process.env.CM_FRAME_DIR){await page.waitForTimeout(920);await photo('reveal'+index)}
  }
  for(let i=0;i<phrase.length;i++){
   const point=await respond('wind')
   assert([0,1,2].includes(point.buttonId))
   responses++
   if(index&&i===0)await photo('attack'+index)
   const result=await page.waitForFunction(()=>{
    const ui=document.querySelector('.cr-ui:not([hidden])')
    if(ui?.dataset.beat==='strike')return ui.querySelector('.cr-detail').textContent
   })
   const detail=await result.jsonValue()
   if(detail!=='✓')assert.fail(JSON.stringify({index,i,point,detail,contact:await page.evaluate(()=>window.lastContact)}))
   await result.dispose()
  }
  assert.equal((await respond('open')).buttonId,1)
  if(!index){
   await beat('hush')
   assert(!(await ui.locator('.cr-skip').isVisible()))
   const s=await snapshot()
   assert.equal(s.profile.wins,wins)
   assert(!s.run.victories.includes(key))
   assert(!s.run.forms.some(f=>f.startsWith(key+':')))
  }
 }
 await beat('death')
 assert.equal((await snapshot()).profile.wins,wins)
 await page.waitForFunction(k=>JSON.parse(localStorage[k].split('|').slice(1).join('|')).run.data?.defeated===4,journal)
 const done=await snapshot()
 assert.equal(done.profile.wins,wins+1)
 assert.equal(done.run.victories.filter(k=>k===key).length,1)
 assert.equal(done.run.data.cleared,17)
 assert.deepEqual(issues,[])
 console.log('PASS · Usher final seal, false victory, three reveals, reload, four counters and single win',{cycle,mobile,responses})
}finally{await browser.close()}
