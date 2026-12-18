// Run against the built site with node scripts/test-hud-browser.mjs <base URL>.
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
 for(const chapter of [2,9]){
  const page=await browser.newPage({locale:'it-IT',viewport:{width:1280,height:720},serviceWorkers:'block'})
  const issues=[]
  page.on('pageerror',err=>issues.push(err.message))
  await page.addInitScript(chapter=>{
   Object.defineProperty(navigator,'connection',{value:{saveData:true}})
   const data=chapter===2?{area:'store',food:7,meters:0,cups:0,hp:834,bells:0,count:0,score:0}:
    {v:1,phase:'alarm',age:0,concertComplete:true,pose:{x:0,y:0,z:1,yaw:0,pitch:0}}
   localStorage.setItem('cm.crossing.1',JSON.stringify({chapter,data}))
  },chapter)
  await page.goto(new URL('it/?cm-retry=1#domain-'+chapter,site).href,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
  const ready=()=>page.waitForSelector('.cr-ui:not([hidden])')
  const pressed=(cls,value)=>page.waitForSelector('.cr-'+cls+'[aria-pressed="'+value+'"]',{state:'attached',timeout:4500})
  await ready()
  await pressed('light',true)
  assert.equal(await page.locator('.cr-hp').textContent(),chapter===2?'834 HP':'1200 HP')
  const changes=await page.evaluate(async()=>{
   const mutations=[]
   const observer=new MutationObserver(list=>{
    for(const entry of list)mutations.push([entry.target.className,entry.attributeName])
   })
   for(const node of document.querySelectorAll('.cr-light,.cr-run,.cr-hp,.ix-clock,.ix-slip,.ix-paper,.ix-arrow'))
    observer.observe(node,{attributeFilter:['aria-pressed','hidden'],childList:true})
   for(let i=0;i<20;i++)await new Promise(r=>requestAnimationFrame(r))
   observer.disconnect()
   return mutations
  })
  assert.deepEqual(changes,[])
  await page.keyboard.press('KeyF')
  await pressed('light',false)
  await page.keyboard.down('ShiftLeft')
  await pressed('run',true)
  await page.keyboard.press('KeyP')
  await page.keyboard.up('ShiftLeft')
  await page.locator('[data-scene="pause"] .cr-main').click()
  await ready()
  await pressed('run',false)
  await pressed('light',false)
  await page.keyboard.press('KeyF')
  await pressed('light',true)
  assert.deepEqual(issues,[])
  await page.close()
  console.log('PASS · chapter',chapter,'HUD stability, HP, lamp, sprint, pause and resume')
 }
}finally{await browser.close()}
