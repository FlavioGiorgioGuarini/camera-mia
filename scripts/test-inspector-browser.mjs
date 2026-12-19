import assert from 'node:assert/strict'
import {indexOfKey} from '../src/lib/m96-layout.ts'
import {chromium,webkit} from 'playwright'
const wk=process.env.INSPECTOR_ENGINE==='webkit'
const browser=await (wk?webkit:chromium).launch({executablePath:wk?undefined:process.env.CHROMIUM_PATH})
const issues=[]
try{
const page=await browser.newPage({locale:'it',hasTouch:true,viewport:{width:1030,height:740},serviceWorkers:'block',reducedMotion:'reduce'})
page.on('pageerror',e=>issues.push(e.message))
page.setDefaultTimeout(30000)
await page.addInitScript(()=>{
 Object.defineProperty(navigator,'connection',{value:{saveData:true}})
 localStorage.setItem('cm.graphics.1','low')
})
await page.goto(new URL('it/',process.argv[2]).href,{waitUntil:'domcontentloaded'})
await page.waitForSelector('html[data-arriving=ready]')
await page.locator('#macWake').tap()
await page.locator('#cameraFile').tap()
const menu=async name=>{
 await page.locator('html:not([data-arriving]) #visit[open] #menu').click()
 await page.locator('#card[open]').getByRole('button',{name,exact:true}).click()
}
const card=page.locator('#card[open]')
await menu('GamaKay × FREEWOLF M96')
const keys=card.locator('.m96-board')
await keys.scrollIntoViewIfNeeded()
const typed=await keys.evaluate((board,[shift,a,b])=>{
 const text=board.closest('.m96').querySelector('textarea')
 const key=i=>board.querySelector('[data-pos="'+i+'"]')
 const results=[]
 board.setPointerCapture=()=>{}
 function emit(type,id,i,off=false){
  const k=key(i),r=k.getBoundingClientRect()
  const dest=off?window:k
  dest.dispatchEvent(new PointerEvent('pointer'+type,{clientX:r.left+r.width/2,clientY:r.top+r.height/2,
   pointerType:'touch',pointerId:id,button:0,buttons:type==='down'?1:0,bubbles:true}))
 }
 emit('down',27,shift);emit('cancel',27,shift,true)
 emit('down',28,a);emit('up',28,a)
 results.push(text.value)
 emit('down',29,shift);emit('down',30,b);emit('up',30,b,true);emit('up',29,shift,true)
 results.push(text.value)
 emit('down',31,a);window.dispatchEvent(new Event('orientationchange'));emit('up',31,a)
 results.push(text.value)
 board.setPointerCapture=()=>{throw new DOMException('Denied capture','NotFoundError')}
 emit('down',32,b);emit('up',32,b,true)
 results.push(text.value)
 delete board.setPointerCapture
 return results
},['ShiftLeft','KeyA','KeyB'].map(k=>indexOfKey(k)))
assert.deepEqual(issues,[])
assert.deepEqual(typed,['a','aB','aB','aBb'])
console.log('PASS · M96',typed)
await card.evaluate(e=>e.close())
for(const name of ['RØDE NT1 · PSA1+','Logitech MX Master 4','Gawfolk 27″']){
 await menu(name)
 const monitor=name==='Gawfolk 27″',mouse=name==='Logitech MX Master 4'
 if(monitor)await card.locator('.primary').click()
 const view=monitor?page.locator('.dt-grip').first():card.locator('canvas').first()
 await view.waitFor()
 await page.waitForTimeout(460)
 // Simulate denied and silently ignored capture. Send the release outside
 // the canvas, then move the old contact and exercise a new gesture.
 const results=await view.evaluate(async (el,{monitor,mouse})=>{
   const range=el.parentElement.querySelector('input[type=range]')||el.closest('dialog').querySelector('input[type=range]')
   el.setPointerCapture=()=>{}
   const seq=[],send=(dest,type,id,x)=>dest.dispatchEvent(new PointerEvent('pointer'+type,{pointerType:'touch',pointerId:id,clientX:x,clientY:100,bubbles:true,buttons:type==='up'?0:1,button:0}))
   const wait=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   const snap=async()=>{
    await wait()
    if(monitor)seq.push(el.closest('section').getBoundingClientRect().x)
    else if(mouse)seq.push(Number(range?.value))
    else{
     const data=el.getContext('2d').getImageData(0,0,el.width,el.height).data
     let h=0;for(let i=0;i<data.length;i+=156)h=(Math.imul(h,31)+data[i])>>>0
     seq.push(h)
    }
   }
   await snap()
   send(el,'down',15,120)
   if(mouse)send(el,'down',16,170)
   send(el,'move',mouse?16:15,mouse?205:150)
   await snap()
   send(el,'move',38,110)
   send(el,'up',38,110)
   send(window,'up',15,150)
   send(el,'move',mouse?16:15,mouse?260:188)
   await snap()
   send(el,'down',17,150)
   if(mouse)send(el,'down',18,200)
   send(el,'move',mouse?18:17,mouse?180:120)
   await snap()
   window.dispatchEvent(new Event('orientationchange'))
   send(el,'move',mouse?18:17,270)
   await snap()
   el.setPointerCapture=()=>{throw new DOMException('Denied capture','NotFoundError')}
   send(el,'down',19,160)
   if(mouse)send(el,'down',20,210)
   send(window,'move',mouse?20:19,mouse?230:180)
   send(window,'cancel',19,160)
   await snap()
   send(el,'move',mouse?20:19,320)
   await snap()
   delete el.setPointerCapture
   return seq
 },{monitor,mouse})
 assert.deepEqual(issues,[])
 const [start,moved,afterUp,fresh,afterRotation,denied,afterCancel]=results
 assert.notEqual(start,moved,name+' initial drag')
 assert.equal(afterUp,moved,name+' released outside')
 assert.notEqual(fresh,afterUp,name+' next gesture')
 assert.equal(afterRotation,fresh,name+' interrupted by rotation')
 assert.notEqual(denied,fresh,name+' gesture without capture')
 assert.equal(afterCancel,denied,name+' cancelled')
 if(mouse){
  assert.equal(moved,1.7)
  assert.ok(fresh>=1&&fresh<1.1)
  assert.ok(Math.abs(denied-fresh*1.4)<.05)
 }
 if(monitor){
  assert.equal(fresh,start)
  await view.focus()
  await page.keyboard.press('ArrowRight')
  assert.ok(await view.evaluate(el=>el.closest('section').getBoundingClientRect().x)>afterCancel)
 }
 console.log('PASS ·',wk?'webkit':'chromium',name,results)
 if(!monitor)await card.evaluate(e=>e.close())
}
}finally{await browser.close()}
