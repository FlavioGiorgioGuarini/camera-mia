import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {fixture} from './recurrence-dev.mjs'
import {journal} from '../src/lib/crossing/journey.ts'
import {recital} from '../src/lib/crossing/recitals.ts'

const mobile=process.env.IX_ENGINE==='webkit',cycle=mobile?1:8
const origin=new URL('it/?cm-retry=1#domain-9',process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
assert.equal(origin.hostname,'127.0.0.1')
const entries=fixture(cycle,9,{v:1,phase:'search',found:[1,2,9],wardens:0,remaining:560000})
const browser=await (mobile?webkit:chromium).launch({executablePath:mobile?undefined:process.env.CHROMIUM_PATH})
try{
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',isMobile:mobile,hasTouch:true,
  viewport:mobile?{width:390,height:844}:{width:1100,height:670}})
 page.setDefaultTimeout(45000)
 const issues=[]
 page.on('pageerror',err=>issues.push(err.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|VALIDATE_STATUS/i.test(m.text()))issues.push(m.text().slice(0,200))})
 await page.addInitScript(({entries,origin})=>{
  if(location.origin!==origin||window!==window.top||sessionStorage.hasProbe)return
  for(const [k,v] of Object.entries(entries))localStorage.setItem(k,v)
  localStorage.setItem('cm.graphics.1','low')
  sessionStorage.hasProbe='1'
 },{entries,origin:origin.origin})
 const state=()=>page.evaluate(k=>JSON.parse(localStorage[k].split('|').slice(1).join('|')),journal)
 const beat=async phase=>{
  const handle=await page.waitForFunction(p=>document.querySelector('.cr-ui:not([hidden])')?.dataset.beat===p,phase)
  await handle.dispose()
 }
 const ui=page.locator('.cr-ui:not([hidden])')
 await page.goto(origin.href,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').click()
 await ui.locator('.ix-bout').waitFor()
 const key='theatre:0',wins=(await state()).profile.wins
 let taps=0,hits=0
 for(let form=0;form<4;form++){
  if(form){
   await beat('evolve')
   const saved=await state()
   assert.equal(saved.run.data.activeGuardian.phase,form)
   assert.equal(saved.run.data.remaining,560000)
   assert.equal(saved.profile.wins,wins)
   assert.equal(saved.run.forms.filter(x=>x.startsWith(key+':')).length,form)
   if(form===2){
    await page.reload({waitUntil:'domcontentloaded'})
    await page.locator('#card[open] button').filter({hasText:'NG+'+cycle+' · '}).click()
    await beat('evolve')
    assert.deepEqual((await state()).run.forms,saved.run.forms)
   }
   assert.equal(await ui.locator('.ix-bout header b').textContent(),recital(key,form-1))
   assert(!await ui.locator('.ix-bout small').isVisible())
  }
  let previous=''
  for(let tries=0;tries<18;tries++){
   // Consecutive attacks can show the same arrow. React to a fresh stroke
   // of the current form, never a repeated sample from the previous frame.
   const h=await page.waitForFunction(({previous,form})=>{
    const ui=document.querySelector('.cr-ui:not([hidden])')
    if(!ui)return
    const {beat,stroke,need,form:shown}=ui.dataset
    if(beat==='loss'||ui.querySelector('.ix-spent'))throw Error('Missed a telegraph')
    if(shown!==String(form+1)||!['wind','strike'].includes(beat))return
    const token=[beat,stroke,ui.querySelector('.ix-bout header i').style.transform].join('/')
    if(token===previous)return
    const i=beat==='strike'?1:Number(need)+1
    const b=ui.querySelectorAll('.cr-choices button')[i]
    if(!b||b.disabled)return
    const p=b.getBoundingClientRect(),x=p.x+p.width/2,y=p.y+p.height/2
    if(p.width<40||p.height<40||!b.contains(document.elementFromPoint(x,y)))return
    return {x,y,token,attack:i===1}
   },{previous,form})
   const result=await h.jsonValue()
   await page.touchscreen.tap(result.x,result.y)
   await h.dispose()
   previous=result.token;taps++
   if(result.attack&&++hits===(3+form*2))break
  }
  assert.equal(hits,3+form*2)
  if(!form){
   await beat('hush')
   const s=await state()
   assert(!s.run.forms.some(x=>x.startsWith(key+':')))
   assert(!s.run.victories.includes(key))
   assert.equal(s.profile.wins,wins)
  }
 }
 await beat('fall')
 assert.equal((await state()).profile.wins,wins)
 await ui.locator('.ix-bout').waitFor({state:'detached'})
 const end=await state()
 assert.equal(end.profile.wins,wins+1)
 assert.equal(end.run.data.wardens,1)
 assert.deepEqual(end.run.data.found,[1,2,9])
 assert.equal(end.run.data.activeGuardian,undefined)
 assert.equal(end.run.victories.filter(x=>x===key).length,1)
 assert.deepEqual(issues,[])
 console.log('PASS · Asterion touch, false victory, checkpoint reveal, nine counters and one win',{cycle,taps})
}finally{await browser.close()}
