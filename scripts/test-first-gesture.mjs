import {chromium} from 'playwright'
import assert from 'node:assert/strict'
import {chapters} from '../src/lib/crossing/chapters.ts'

const inputs={
 sea:'ArrowLeft',forest:'KeyW',rome:'KeyA',cinema:'KeyW',flight:'KeyD',
 ether:'KeyE',mars:'Space',return:'KeyA',bari:'KeyE',theatre:'KeyE'
}
assert.deepEqual(Object.keys(inputs),chapters.map(c=>c.key),'Review the first action and interrupted route of the new chapter')
if(process.argv[2]&&import.meta.main){
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
 const start=Number(process.env.CM_FROM||0)
 try{
  for(const [index,{key}] of chapters.entries()){
   if(index<start)continue
   const p=await browser.newPage({locale:'it-IT',serviceWorkers:'block',viewport:{width:886,height:574}})
   const errors=[]
   p.on('pageerror',e=>errors.push(e.message))
   p.setDefaultTimeout(60000)
   const by=s=>p.locator(s),ui=by('.cr-ui:not([hidden])')
   const caption=()=>by('.cr-ui').evaluate(ui=>['.cr-objective','.cr-detail','.cr-use'].map(s=>ui.querySelector(s)?.textContent?.trim().slice(0,55)))
   try{
    await p.goto(new URL('it/#domain-'+index,process.argv[2]).href,{waitUntil:'domcontentloaded'})
    await by('#card[open] .primary').click()
    await ui.waitFor()
    if(['cinema','return','theatre'].includes(key)){
     if(await by('.cr-skip').isVisible())await p.keyboard.press('Space')
     if(key==='theatre')await by('.cr-use.cr-live').waitFor({timeout:24000})
    }
    const before=await caption()
    await p.keyboard.down(inputs[key])
    await p.waitForTimeout(500)
    await p.keyboard.up(inputs[key])
    // In free flight, the mouse is captured by the pilot. Use the
    // documented shortcut rather than aiming at the screen-space buttons.
    if(await p.evaluate(()=>!!document.pointerLockElement))await p.keyboard.press('KeyP')
    else await by('.cr-nav .cr-round').first().click({timeout:4500})
    const panel=by('.cr-panel[data-scene=pause]:visible')
    await panel.locator('[data-page=controls].cm-tab').click()
    const reminder=panel.locator('.cm-current')
    await reminder.waitFor()
    assert((await reminder.innerText()).trim())
    const cues=panel.locator('[data-read=hints]')
    assert(await cues.isChecked())
    await cues.uncheck()
    await panel.locator('.cr-main').click()
    await ui.waitFor()
    await p.waitForTimeout(280)
    assert.equal(await by('.cr-tip').isVisible(),false)
    console.log(key,JSON.stringify(before),'→',JSON.stringify(await caption()))
    await p.keyboard.press('KeyP')
    await panel.locator('.cr-next').nth(1).click()
    await by('#game').waitFor({state:'hidden'})
    if(index===0)await by('#menu').waitFor({timeout:18000})
    assert.deepEqual(errors,[])
   }catch(e){console.error(key,errors,await by('.cr-panel:visible').allInnerTexts());throw e}
   finally{await p.close()}
  }
 }finally{await browser.close()}
}
