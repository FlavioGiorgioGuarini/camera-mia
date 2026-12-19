// Run against the built site, e.g. node scripts/test-garage-browser.mjs http://127.0.0.1:4321/camera-mia/
import assert from 'node:assert/strict'
import {chromium} from 'playwright'

const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
const {promise:hold,resolve:release}=Promise.withResolvers()
try{
 const page=await browser.newPage({locale:'it-IT',viewport:{width:960,height:540},
  serviceWorkers:'block',reducedMotion:'reduce'})
 page.setDefaultTimeout(75000)
 const key=code=>page.keyboard.press(code)
 const issues=[]
 let held=0
 const intercepted=Promise.withResolvers()
 const panel=[]
 page.on('response',response=>{
  if(response.url().includes('twingo.glb'))console.log('Twingo GLB',response.status(),response.headers()['content-length'])
  const path=new URL(response.url()).pathname
  if(path.includes('/garage/keypad'))panel.push([path.split('/').pop(),response.status()])
 })
 page.on('console',message=>{
  if(/GL_INVALID|WebGL: INVALID|Shader Error|Garage keypad|THREE.GLTFLoader: Couldn't load/.test(message.text()))issues.push(message.text())
 })
 page.on('pageerror',err=>{issues.push(err.message);console.error(err.message)})
 page.on('console',msg=>{if(msg.type()==='error')console.error(msg.text().slice(0,200))})
 await page.route('**/crossing/garage/compact/v2/dodge.glb*',async request=>{
  held++
  intercepted.resolve()
  await hold
  await request.continue().catch(()=>{}) // superseded or closed
 })
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:2,data:{
   area:'store',food:0,meters:0,cups:0,hp:1200,bells:0,count:0,score:0
  }}))
 })
 await page.goto(new URL('it/?cm-retry=1#domain-2',site).href,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').click()
 const objective=page.locator('.cr-objective')
 await objective.filter({hasText:'Konbini'}).waitFor()
 const walk=async(code,locator)=>{
  await page.keyboard.down(code)
  try{await locator.waitFor()}finally{await page.keyboard.up(code)}
 }
 await objective.filter({hasText:'0/3'}).waitFor()
 await walk('KeyD',objective.filter({hasText:'GARAGE'}))
 await key('KeyE')
 await page.locator('[data-rm-garage=pin]').waitFor()
 await page.waitForFunction(()=>performance.getEntriesByType('resource').some(r=>r.name.endsWith('keypad-panel.glb')))
 assert.deepEqual(panel,[['keypad-panel.glb',200]])
 await page.keyboard.type('000000',{delay:80})
 await page.locator('[data-rm-garage=pin] .rm-panel strong').filter({hasText:'––––––'}).waitFor()
 const readout=page.locator('[data-rm-garage=pin] .rm-panel strong')
 for(const [i,digit] of [...'14110'].entries()){
  await key('Digit'+digit)
  assert.equal(await readout.textContent(),'14110'.slice(0,i+1).padEnd(6,'–'))
 }
 await key('Digit3')
 await page.locator('[data-rm-boarding]').waitFor({state:'attached',timeout:15000})
 console.log('PASS · empty basket, wrong PIN retry, all six digits and elevator call')
 await page.locator('[data-rm-boarding=open]').waitFor()
 await page.locator('.rm-cancel-boarding').waitFor()
 assert.equal(held,0,'car must not be loaded during boarding')
 assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data.garageUnlocked),true)
 console.log('PASS · elevator doors open and separate back control')
 await key('KeyE')
 await page.locator('[data-rm-garage=lift],[data-rm-garage=show]').waitFor()
 await page.locator('[data-rm-garage=show]').waitFor()
 console.log('PASS · assisted walk and factory arrival')
 // Playwright's request event precedes its route callback. Wait for the
 // actual interception, even if it happens after the showroom renders.
 const timeout=setTimeout(()=>intercepted.reject(Error('Dodge request was not intercepted')),15000)
 try{await intercepted.promise}finally{clearTimeout(timeout)}
 assert(held>0,'Expected pending Dodge download')
 const logState=async()=>console.log('Garage',await page.evaluate(()=>({
  status:document.querySelector('.cr-shell')?.className,
  panel:document.querySelector('.rm-panel')?.textContent,
  actions:document.querySelector('.cr-choices')?.textContent,
  menu:document.querySelector('.cr-panel:not([hidden])')?.textContent?.slice(0,90),
  active:document.activeElement?.className,
  bench:document.querySelector('.rm-record strong')?.textContent
 })),issues)
 const title=page.locator('.rm-panel strong')
 for(const car of ['Dodge','Panda','Twingo']){
  assert.equal(await page.locator('.cr-choices button').count(),7,'showroom controls must survive the vault background load')
  if(car!=='Dodge')await key('Digit2')
  await logState()
  assert.match(await title.textContent(),new RegExp(car))
 }
 await key('Digit7')
 await logState()
 // The newly selected car must load without waiting for the Dodge response.
 await page.locator('.rm-record strong').filter({hasText:'Twingo'}).waitFor({timeout:40000}).catch(async err=>{
  await logState()
  throw err
 })
 const select=page.locator('.rm-slice select'),range=page.locator('.rm-slice input')
 const orbit=page.locator('.rm-orbit'),status=page.locator('.rm-slice small')
 const whole=await status.textContent()
 await range.focus();await key('ArrowLeft');assert.equal(await range.inputValue(),'99')
 await orbit.focus();await key('Digit4')
 assert.equal(await select.inputValue(),'-2')
 await key('Digit2');await key('Digit3')
 assert.match(await select.locator('option:checked').innerText(),/Coppa/)
 await select.selectOption('-1')
 assert.equal(await status.textContent(),whole)
 await orbit.focus();await key('ArrowRight')
 assert.equal(await select.inputValue(),'-1')
 await key('Digit5');assert.equal(await range.inputValue(),'0')
 await key('Digit6');await orbit.waitFor({state:'detached'})
 await key('Digit6');await page.locator('[data-rm-garage]').waitFor({state:'detached'})
 assert.deepEqual(issues,[])
 console.log('PASS · blocked Dodge, Twingo priority, native controls, engine, reset and garage exit')
}finally{
 release()
 await browser.close()
}
