import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const engine=process.env.MAC_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const languages=['it','en','fr','pt-BR','es','ja','zh-Hans','ar','he','ko','sw','pl','ru','uk']
try{
 const locale=process.env.MAC_LOCALE||'it'
 const page=await browser.newPage({locale,viewport:{width:390,height:844},hasTouch:true,serviceWorkers:'block'})
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
 page.setDefaultTimeout(28000)
 await page.addInitScript(()=>Object.defineProperty(navigator,'connection',{value:{saveData:true}}))
 await page.goto(new URL(locale+'/',site).href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 await page.locator('#macWake').tap()
 for(const [icon,doc,content] of [['#resumeFile','#macCV','.paperText'],['#letterFile','#macLetter','article']]){
  await page.locator(icon).tap()
  const modal=page.locator(doc+'[open]')
  const picker=modal.locator('.editionSelect')
  await picker.waitFor()
  assert.equal(await picker.locator('option').count(),14)
  for(const lang of languages){
   await picker.focus()
   await picker.selectOption({value:lang})
   await page.waitForFunction(([doc,content,lang])=>{
    const d=document.querySelector(doc)
    return !d.hasAttribute('aria-busy')&&d.querySelector(content).lang===lang
   },[doc,content,lang])
   assert.equal(await picker.evaluate(el=>document.activeElement===el),true,doc+' focus '+lang)
   assert.equal(await modal.locator(content).getAttribute('dir'),['ar','he'].includes(lang)?'rtl':'ltr')
   if(doc==='#macCV')assert.equal(await modal.locator('.cvEditions [data-pdf]').first().getAttribute('data-pdf'),lang)
   else assert((await modal.locator('a').first().getAttribute('href')).endsWith('/'+lang+'.txt'))
   assert(await modal.evaluate(d=>d.scrollWidth<=d.clientWidth+2),doc+' width '+lang)
  }
  if(doc==='#macCV'){
   await modal.locator('.nextSheet').click()
   assert.equal(await modal.locator('.sheetPicker').inputValue(),'1')
   await modal.locator('summary').click()
   assert.equal(await modal.locator('details[open]').count(),1)
   await page.keyboard.press('Escape')
   assert.equal(await modal.locator('details[open]').count(),0)
   await modal.locator('summary:focus').waitFor()
  }
  await page.keyboard.press('Escape')
  await modal.waitFor({state:'hidden'})
  await page.locator(icon+':focus').waitFor()
  assert.deepEqual(issues,[])
  console.log('PASS ·',engine.name(),locale,doc,'14 editions, RTL, file priority, focus and exit')
 }
}finally{await browser.close()}
