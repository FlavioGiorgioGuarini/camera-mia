import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {rejoin} from './test-abyss-rejoin.mjs'
const mobile=process.env.IX_ENGINE==='webkit'
const site=new URL('it/',process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await (mobile?webkit:chromium).launch({executablePath:mobile?undefined:process.env.CHROMIUM_PATH})
const issues=[]
try{
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',hasTouch:mobile,viewport:mobile?{width:390,height:844}:{width:980,height:720}})
 page.setDefaultTimeout(75000)
 page.on('pageerror',e=>issues.push(e.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|VALIDATE_STATUS|Unsupported actor/i.test(m.text()))issues.push(m.text())})
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  const best={'ng.cinema:0:0':1,'ng.cinema:0:1':1,'ng.cinema:0:2':1,'ng.cinema:0':1,'ng.usher:0:0':1,'ng.theatre:0:0':1}
  for(let i=0;i<3;i++)best['ng.fishing:0:'+i]=1
  localStorage.setItem('cm.trophies.2',JSON.stringify({version:2,format:'cm.trophies',pads:[],earned:{'boss.form':null,'boss.win':null},best}))
 })
 await page.goto(site.href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 await page.keyboard.press('Enter')
 await page.locator('#cameraFile').click()
 await page.locator('html:not([data-arriving]) #visit[open] #menu').click()
 await page.locator('#card[open] [data-trophies]').click()
 const shelf=page.locator('#card[open] .aw-bestiary')
 await shelf.locator('summary').click()
 const buttons=shelf.locator('li button:not(.aw-pin)')
 assert.equal(await buttons.count(),8)
 assert.equal(await shelf.locator('li').count(),4)
 const stable=()=>page.evaluate(()=>Object.fromEntries(Object.entries(JSON.parse(localStorage['cm.trophies.2']).best).filter(([k])=>k.startsWith('ng.'))))
 const prior=await stable()
 const canvas=shelf.locator('canvas')
 const pin=shelf.locator('.aw-pin')
 const crest=page.locator('.aw-crest')
 assert.equal(await pin.count(),1)
 assert.equal(await crest.isVisible(),false)
 await pin.click()
 assert.equal(await page.evaluate(()=>localStorage.getItem('cm.profile.crest.1')),'cinema:0')
 assert(await crest.isVisible())
 await crest.getByText(/Oculus clausus/).waitFor({timeout:8000})
 await pin.click()
 assert.equal(await crest.isVisible(),false)
 for(const id of [0,1,2,3,4,5,6,7]){
  await buttons.nth(id).click()
  await canvas.waitFor()
  assert.equal(await canvas.count(),1)
  await page.waitForFunction(()=>{
   const c=document.querySelector('.aw-bestiary canvas')
   if(!c||!c.isConnected)return false
   const image=c.getContext('2d').getImageData(0,0,c.width,c.height).data
   let lit=0
   for(let i=0;i<image.length;i+=64)if(Math.max(image[i],image[i+1],image[i+2])>84)lit++
   return lit>30
  },undefined,{polling:250,timeout:28000})
  const bounds=await canvas.boundingBox()
  assert(bounds.width>150&&bounds.height>80)
  if(process.env.CM_FRAME_DIR)await canvas.screenshot({path:process.env.CM_FRAME_DIR+'/form-'+id+'.jpg',type:'jpeg'})
  await buttons.nth(id).click()
  await canvas.waitFor({state:'detached'})
 }
 await buttons.first().click()
 await shelf.locator('summary').click()
 await page.waitForFunction(()=>!document.querySelector('.aw-bestiary [aria-pressed=true]'))
 assert.equal(await canvas.count(),0)
 assert.deepEqual(await stable(),prior)
 assert.equal(await page.evaluate(()=>localStorage.getItem('cm.recurrence.1')),null)
 assert.deepEqual(issues,[])
 console.log('PASS · Eight playable unlocked projections, earned emblem, rendered pixels, music switch, cleanup and no victory after replay')
 await page.close()
 await rejoin(browser,site,mobile)
}finally{await browser.close()}
// Release the gallery context before the full corridor WebGL session.
if(site.hostname==='127.0.0.1'){
 await import('./test-usher-return.mjs')
 await import('./test-warden-return.mjs')
}
