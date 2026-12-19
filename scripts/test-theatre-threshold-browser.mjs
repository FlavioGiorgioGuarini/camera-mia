import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
import text from '../src/lib/crossing/theatre-text.json' with {type:'json'}

// The approach from the foyer overlaps the back of fragment 09. It must
// always require two fresh presses to cross after reading the inscription.
const touch=process.env.IX_ENGINE==='webkit'
const site=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const browser=touch?await webkit.launch():await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const c=text.it,issues=[]
try{
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',reducedMotion:'reduce',
  hasTouch:touch,viewport:touch?{width:390,height:844}:{width:920,height:600}})
 page.setDefaultTimeout(45000)
 page.on('pageerror',e=>issues.push(e.message))
 page.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  const pose={x:.8,y:0,z:9.6,yaw:0,pitch:-.28}
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:9,data:{v:1,phase:'search',pose,found:[],concertComplete:true}}))
 })
 await page.goto(new URL('it/?cm-retry=1#domain-9',site).href,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').click()
 const ui=page.locator('.cr-ui:not([hidden])')
 const use=ui.locator('.cr-actions .cr-use')
 const expectUse=label=>use.filter({hasText:label}).waitFor()
 const act=()=>touch?use.tap():page.keyboard.press('KeyE')
 await expectUse(c.approach)
 await act()
 await expectUse(c.leave)
 await page.keyboard.down('KeyW')
 // Locator retries can outlast the overlap of the two interaction zones.
 // Release on the first frame with the pickup prompt, then check visibility.
 try{
  await page.waitForFunction(label=>document.querySelector('.cr-ui:not([hidden]) .cr-actions .cr-use')?.textContent?.includes(label),c.take)
 }finally{await page.keyboard.up('KeyW')}
 await expectUse(c.take)
 const inscription=await ui.locator('.cr-detail').textContent()
 const reticle=await ui.locator('.cr-aim').isVisible()
 await act()
 await page.waitForFunction(()=>JSON.parse(localStorage.getItem('cm.crossing.1'))?.data?.found.includes(9))
 assert.equal(inscription,c.graffiti[8])
 assert.equal(reticle,false)
 await expectUse(c.approach)
 if(!touch)assert.equal(await ui.locator('.cr-aim').isVisible(),true)
 await act()
 await expectUse(c.leave)
 assert.equal(await ui.locator('.cr-detail').textContent(),c.threshold)
 await act()
 await page.locator('.cr-objective').filter({hasText:c.lost}).waitFor({state:'attached'})
 assert.deepEqual(issues,[])
 console.log('PASS · IX / 09 · inscription, saved pickup, fresh warning, deliberate crossing',touch?'WebKit touch':'Chromium keyboard')
}finally{await browser.close()}
