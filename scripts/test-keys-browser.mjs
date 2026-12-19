import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const engine=process.env.KEYS_ENGINE==='webkit'?webkit:chromium
const lang=process.env.KEYS_LANGUAGE||'it'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 const page=await browser.newPage({locale:lang,hasTouch:true,viewport:{width:980,height:740},serviceWorkers:'block'})
 const issues=[]
 page.on('pageerror',e=>issues.push(e.message))
 page.on('response',r=>{if(r.status()>=400)issues.push([r.status(),r.url()])})
 page.on('console',m=>{if(m.type()==='error'||/sigmaRadians|Shader Error|INVALID_OPERATION/.test(m.text()))issues.push(m.text().slice(-240))})
 page.setDefaultTimeout(72000)
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
  const access=new EventTarget()
  const keyboard=Object.assign(new EventTarget(),{name:'ROLI test',state:'connected',id:'local'})
  access.inputs=new Map([['local',keyboard]])
  window.plugs=[]
  window.sendMidi=data=>keyboard.dispatchEvent(Object.assign(new Event('midimessage'),{data:new Uint8Array(data)}))
  window.removeMidi=()=>{access.inputs.clear();access.dispatchEvent(new Event('statechange'))}
  Object.defineProperty(navigator,'requestMIDIAccess',{value:async options=>{window.plugs.push(options);return access}})
 })
 await page.goto(new URL(lang+'/',site).href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 await page.locator('#macWake').tap()
 await page.locator('#cameraFile').tap()
 const menu=page.locator('html:not([data-arriving]) #visit[open] #menu')
 await menu.tap()
 const keyboard=page.locator('[data-keyboard=m]')
 await keyboard.waitFor()
 assert.equal(await page.evaluate(()=>performance.getEntriesByType('resource').filter(r=>r.name.includes('keys-card')).length),0)
 await keyboard.tap()
 const lab=page.locator('#card[open] .keys-lab')
 const display=lab.locator('output')
 const lit=lab.locator('[data-sounding]')
 const canvas=lab.locator('canvas')
 const connect=lab.locator('.kl-play .kl-row').last().locator('button')
 await canvas.waitFor()
 for(const [id,n] of [['m',24],['rise',49],['lx',88]]){
  if(id!=='m')await lab.locator('[data-device='+id+']').tap()
  assert.equal(await lab.locator('.kl-notes button').count(),n)
  const bank=lab.locator('.kl-bank')
  assert.equal(await bank.isVisible(),id==='lx')
  if(id==='lx'){
   const selector=bank.locator('select')
   const pads=bank.locator('.kl-pads button')
   assert.equal(await pads.count(),8)
   for(const [index,note] of [37,45,62,38].entries()){
    await selector.selectOption({index})
    assert.equal(await selector.inputValue(),String(index))
    assert((await pads.nth(1).getAttribute('aria-label')).endsWith('MIDI '+note))
   }
   await selector.selectOption('0')
  }
  assert((await display.textContent()).endsWith(String(n)))
  await page.keyboard.down('KeyA')
  await page.keyboard.down('KeyD')
  assert.equal(await lit.count(),2)
  await page.keyboard.up('KeyA')
  await page.keyboard.up('KeyD')
  assert.equal(await lit.count(),0)
  await canvas.scrollIntoViewIfNeeded()
  const rect=await canvas.boundingBox()
  await page.mouse.move(rect.x+rect.width*.55,rect.y+rect.height*.58)
  await page.mouse.down()
  assert.equal(await lit.count(),1,id+' raycast')
  const note=await display.textContent()
  await page.mouse.move(rect.x+rect.width*.68,rect.y+rect.height*.58,{steps:4})
  assert.notEqual(await display.textContent(),note,id+' glide')
  await page.mouse.up()
  assert.equal(await lit.count(),0)
  if(id==='m'){
   assert.deepEqual(await page.evaluate(()=>window.plugs),[])
   await connect.tap()
   await lab.locator('.kl-play .kl-row select').waitFor()
   assert.deepEqual(await page.evaluate(()=>window.plugs),[{sysex:false}])
   await page.evaluate(()=>{window.sendMidi([0x91,60,98]);window.sendMidi([0x92,64,100]);window.sendMidi([0xe1,0,96])})
   assert.equal(await display.textContent(),'C6 · E4')
   await page.evaluate(()=>window.removeMidi())
   assert.equal(await lit.count(),0)
   await connect.tap()
  }
  for(const mode of ['inspect','explode','cover','play']){
   await lab.locator('[data-view='+mode+']').tap()
   const b=lab.locator('[data-view='+mode+']')
   assert.equal(await b.getAttribute('aria-pressed'),'true')
   assert.equal(await bank.isVisible(),id==='lx'&&mode==='play')
   if(mode==='explode'){
    await lab.locator('.kl-info button[value=ports]').tap()
    assert((await lab.locator('.kl-info p').innerText()).length>12)
   }
  }
  console.log('PASS ·',id,n,'notes, chord, drag, capture release, inspect and case')
 }
 for(const [width,height] of [[320,568],[844,390],[1280,790]]){
  await page.setViewportSize({width,height})
  await page.waitForFunction(()=>document.querySelector('.kl-stage canvas').clientWidth>195)
  const overflow=await page.locator('#card').evaluate(d=>d.scrollWidth-d.clientWidth)
  assert(overflow<=2,'overflow '+overflow+' at '+width)
 }
 await page.keyboard.press('Escape')
 await lab.waitFor({state:'hidden'})
 await menu.tap()
 await page.locator('[data-keyboard=lx]').tap()
 await canvas.waitFor()
 assert.equal(await lab.locator('.kl-notes button').count(),88)
 assert.equal(await page.evaluate(()=>window.plugs.length),1)
 await page.keyboard.press('Escape')
 await menu.waitFor()
 assert.deepEqual(issues,[])
 console.log('PASS ·',engine.name(),lang,'MPE, opt-in, disconnect, compact layouts, close and reopen')
}finally{await browser.close()}
