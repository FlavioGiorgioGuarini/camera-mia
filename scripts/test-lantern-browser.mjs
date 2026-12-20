import {chromium} from 'playwright'
import assert from 'node:assert/strict'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
 for(const count of [0,1,2,3]){
  const p=await browser.newPage({locale:'it-IT',serviceWorkers:'block',viewport:{width:820,height:550},hasTouch:true})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(58000)
  try{
   await p.goto(new URL('it/#domain-0',site).href,{waitUntil:'domcontentloaded'})
   await p.locator('#card[open] .primary').tap()
   const ui=p.locator('.cr-ui:not([hidden])')
   await ui.waitFor()
   const text=ui.locator('.cr-detail')
   if(count===3){
    await text.filter({hasText:'Ascolta l’uomo'}).waitFor()
    await text.filter({hasText:'Ora cerca la luce dell’altra barca'}).waitFor()
   }
   for(let i=0;i<count;i++){
    await ui.locator('.cr-live.cr-use').tap()
    await ui.locator('.cr-live.cr-use').waitFor({state:'hidden',timeout:2800})
    if(i<2)assert.match(await text.textContent(),new RegExp((i+1)+'/3'))
   }
   const answer=await text.textContent()
   await ui.locator('.cr-skip').tap()
   await ui.locator('.cr-objective').filter({hasText:/Fogli/}).waitFor()
   const greeting=await ui.locator('.cr-caption').innerText()
   const green=(await p.locator('.cr-jade').count())>0||greeting.includes('Ho dato tre segnali')
   assert.equal(green,count===3,greeting)
   assert.deepEqual(errors,[])
   console.log('PASS · boat → forest',count,answer,greeting.slice(0,75))
  }finally{await p.close()}
 }
}finally{await browser.close()}
