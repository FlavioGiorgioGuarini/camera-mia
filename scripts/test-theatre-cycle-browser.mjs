import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import {fixture,theatreWin} from './recurrence-dev.mjs'
import {bosses,journal} from '../src/lib/crossing/journey.ts'
import {fight} from './theatre-fight.mjs'
const touch=process.env.IX_ENGINE==='webkit'
const site=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const engine=touch?webkit:chromium
const browser=await engine.launch({executablePath:touch?undefined:process.env.CHROMIUM_PATH})
const issues=[]
try{
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',hasTouch:touch,viewport:touch?{width:390,height:844}:{width:990,height:692}})
 page.setDefaultTimeout(40000)
 page.on('pageerror',e=>issues.push(e.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|VALIDATE_STATUS/i.test(m.text()))issues.push(m.text().slice(0,200))})
 const slot='cm.crossing.1'
 const url=new URL('it/?cm-retry=1#domain-9',site).href
 await page.addInitScript(({origin,slot})=>{
  if(location.origin!==origin||window!==window.top)return
  if(sessionStorage.visit==='ending'){
   localStorage.setItem(slot,JSON.stringify({chapter:9,data:{v:1,phase:'won',wardens:8,found:Array.from({length:23},(_,i)=>i+1)}}))
  }else if(!sessionStorage.visit){
   sessionStorage.visit='1'
   localStorage.setItem('cm.graphics.1','low')
   localStorage.setItem(slot,JSON.stringify({chapter:9,data:{v:1,phase:'search',pose:{x:.04,y:0,z:6.61,yaw:Math.PI,pitch:-.638},found:[1,2],remaining:560000}}))
  }
 },{origin:new URL(url).origin,slot})
 async function open(){
  await page.goto(url,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
 }
 const ui=page.locator('.cr-ui:not([hidden])')
 const save=()=>page.evaluate(k=>JSON.parse(localStorage.getItem(k)).data,slot)
 await open()
 await ui.locator('.cr-use').filter({hasText:'Raccogli il frammento'}).waitFor()
 if(touch)await ui.locator('.cr-use').tap()
 else await page.keyboard.press('KeyE')
 await ui.locator('.ix-bout').waitFor()
 const first=await save()
 assert.equal(first.wardens,0)
 assert.deepEqual(first.found,[1,2,9])
 await page.locator('.cr-nav .cr-round').first().click()
 assert.equal((await save()).remaining,first.remaining)
 await page.goto('about:blank')
 await open()
 await fight(page,0,touch)
 assert(first.remaining-(await save()).remaining<2500)
 assert.equal(await ui.locator('.ix-engraving svg').count(),1)
 await page.evaluate(()=>sessionStorage.visit='ending')
 await page.goto('about:blank')
 await open()
 await ui.locator('.ix-paper').waitFor()
 await ui.locator('.cr-choice').first().click()
 const recap=page.locator('.cr-panel[data-scene=end]')
 await recap.waitFor()
 assert.equal(await recap.getByText('NG+1',{exact:false}).count(),0)
 assert.equal(await page.evaluate(k=>localStorage.getItem(k),journal),null)
 // Supply an ordered completion ledger in the isolated browser only. The
 // same chapter checkpoint must offer different choices with this evidence.
 await page.evaluate(records=>{for(const [k,v] of Object.entries(records))localStorage.setItem(k,v)},fixture(0,9,theatreWin,bosses[9]))
 await page.goto('about:blank')
 await open()
 await ui.locator('.ix-paper').waitFor()
 await ui.locator('.cr-choice').first().click()
 await recap.locator('.cr-orbit').waitFor()
 const history=()=>page.evaluate(k=>JSON.parse(localStorage[k].split('|').slice(1).join('|')),journal)
 assert.equal((await history()).profile.completed,1)
 page.once('dialog',d=>d.dismiss())
 await recap.getByText(/NG\+1/).click()
 assert.equal((await history()).run.cycle,0)
 await recap.locator('.cr-main').click()
 // Allow for the cold studio import on software-rendered CI. Once the
 // bedroom is visible the actual wake must still release the controls.
 await page.locator('#visit[open]').waitFor({state:'attached',timeout:85000})
 await page.locator('#visit[open] #menu').waitFor({timeout:26000})
 assert.equal((await history()).run.ending,'meridian')
 await page.locator('#toDomain').click()
 page.once('dialog',d=>d.accept())
 await page.locator('#card[open] button').filter({hasText:'NG+1'}).click()
 await ui.waitFor()
 assert.equal((await history()).run.cycle,1)
 assert.equal((await history()).run.next,0)
 assert.deepEqual(issues,[])
 console.log('PASS · theatre retry, frozen clock, portrait, bedroom and NG+1 prologue',engine.name())
}finally{await browser.close()}
