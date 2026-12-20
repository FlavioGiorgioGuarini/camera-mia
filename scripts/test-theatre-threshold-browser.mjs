import {chromium,webkit} from 'playwright'
import {fight} from './theatre-fight.mjs'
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
 const finale=[]
 page.on('request',req=>{
  const file=new URL(req.url()).pathname.split('/').pop()
  if(file==='pucci.glb'||file==='made-in-heaven.mp3'||file==='meridiano.mp3')finale.push(file)
 })
 page.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))issues.push(m.text())})
 await page.addInitScript(origin=>{
  if(location.origin!==origin||window!==window.top)return
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  const finish=sessionStorage.getItem('ix-final')==='yes'
  const pose=finish?{x:.04,y:0,z:6.61,yaw:Math.PI,pitch:-.638}:{x:.8,y:0,z:9.6,yaw:0,pitch:-.28}
  const found=finish?Array.from({length:23},(_,i)=>i+1).filter(id=>id!==9):[]
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:9,data:{v:1,phase:'search',pose,found,concertComplete:true}}))
  window.holds=[]
  window.addEventListener('cm:concert',e=>window.holds.push(e.detail))
 },new URL(site).origin)
 const url=new URL('it/?cm-retry=1#domain-9',site).href
 await page.goto(url,{waitUntil:'domcontentloaded'})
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
 await ui.locator('.cr-choices button').first().click()
 await ui.locator('.ix-count').filter({hasText:'00 / 23'}).waitFor()
 assert.equal(await ui.locator('.ix-slip').isVisible(),false,'old inscription after retry')
 assert.equal(await ui.locator('.ix-copy').textContent(),'')
 assert.deepEqual(issues,[])
 console.log('PASS · IX / 09 · inscription, saved pickup, fresh warning, deliberate crossing and clean retry',touch?'WebKit touch':'Chromium keyboard')
 // Leave the same plaque until last. Its number must follow the actual
 // order of collection and its inscription must coexist with the voice.
 await page.evaluate(()=>sessionStorage.setItem('ix-final','yes'))
 await page.goto('about:blank')
 await page.setViewportSize(touch?{width:320,height:568}:{width:568,height:320})
 await page.goto(url,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').click()
 await expectUse(c.take)
 await act()
 await fight(page,7,touch)
 assert.deepEqual(finale.sort(),['made-in-heaven.mp3','meridiano.mp3','pucci.glb'])
 const end=await page.waitForFunction(()=>{
  const card=document.querySelector('.ix-slip.ix-coda:not([hidden])')
  const words=document.querySelector('.cr-caption .cm-words')
  if(!card||!words?.textContent)return
  const rect=card.getBoundingClientRect()
  const overlap=Array.from(document.querySelectorAll('.cr-nav,.cr-caption,.cr-skip')).some(el=>{
   const b=el.getBoundingClientRect()
   return rect.left<b.right&&b.left<rect.right&&rect.top<b.bottom&&b.top<rect.bottom
  })
  return {id:card.querySelector('.ix-serial').textContent,copy:card.querySelector('.ix-copy').textContent,
   clipped:rect.left<0||rect.right>innerWidth||rect.top<0||rect.bottom>innerHeight||
    card.scrollWidth>card.clientWidth+1,overlap,holds:window.holds}
 },null,{timeout:16000})
 assert.deepEqual(await end.jsonValue(),{id:'09',copy:c.graffiti[8],clipped:false,overlap:false,holds:[true]})
 await ui.locator('.ix-paper').waitFor()
 assert.deepEqual(await page.evaluate(()=>window.holds),[true,false])
 assert.equal(await ui.locator('.ix-slip').isVisible(),false)
 assert.deepEqual(issues,[])
 console.log('PASS · IX / 23 · last inscription, subtitle clearance, trophy hold and release')
 // A direct chapter has no studio renderer. Finder must open while its
 // module is still in flight, and the download must not steal CV focus.
 let release
 const gate=new Promise(resolve=>{release=resolve})
 let requests=0
 await page.route('**/_astro/room.*.js',async route=>{
  requests++;await gate;await route.continue()
 })
 const press=el=>touch?el.tap():el.click()
 await press(ui.locator('.cr-choices button').first())
 const mac=page.locator('[data-scene="end"] .cr-mac')
 await mac.waitFor()
 const file=page.locator('#cameraFile')
 const start=Date.now()
 let elapsed
 try{
  await press(mac)
  await file.waitFor({timeout:5000})
  elapsed=Date.now()-start
  assert.equal(await file.getAttribute('aria-busy'),'true')
  assert.equal(await page.locator('#game[open],#game canvas,#world canvas').count(),0)
  await press(page.locator('#resumeFile'))
  await page.locator('#macCV[open] .paperText').waitFor()
  assert.equal(requests,1)
 }finally{release()}
 await page.locator('#cameraFile:not([aria-busy])').waitFor({state:'attached'})
 assert(await page.evaluate(()=>!!document.activeElement?.closest('#macCV')))
 assert.equal(await page.evaluate(()=>localStorage.getItem('cm.crossing.1')),null)
 const world=page.locator('#world canvas')
 const buffer=()=>world.evaluate(c=>[c.width,c.height])
 assert.deepEqual(await buffer(),[1,1])
 await page.keyboard.press('Escape')
 await page.setViewportSize({width:740,height:360})
 await press(file)
 await page.waitForSelector('html:not([data-arriving]) #visit[open] #menu')
 const [w,h]=await buffer()
 assert(w>1&&h>1&&Math.abs(w/h-740/360)<.02)
 assert.equal(requests,1)
 assert.deepEqual(issues,[])
 console.log('PASS · IX direct to Finder before studio, CV, rotate and return',touch?'WebKit':'Chromium',elapsed,'ms',w,h)
}finally{await browser.close()}
