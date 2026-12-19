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
  const second=Object.assign(new EventTarget(),{name:'Stage',state:'connected',id:'external-private-id'})
  access.inputs=new Map([[second.id,second],[keyboard.id,keyboard]])
  window.plugs=[]
  window.sendMidi=data=>keyboard.dispatchEvent(Object.assign(new Event('midimessage'),{data:new Uint8Array(data)}))
  window.sendSecond=()=>second.dispatchEvent(Object.assign(new Event('midimessage'),{data:new Uint8Array([0x92,64,100])}))
  window.removeMidi=()=>{access.inputs.delete(keyboard.id);access.dispatchEvent(new Event('statechange'))}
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
 // The release point overlaps the case button once the dialog opens.
 // A synthetic compatibility click must not switch modes on WebKit.
 await page.setViewportSize({width:844,height:390})
 await page.locator('[data-stand=keys]').tap()
 // Room motion advances by at most 60 ms per frame. On software WebGL
 // a wall-clock delay can end halfway through the 1.06 s approach.
 await page.evaluate(async()=>{
  let last=performance.now(),elapsed=0
  for(let i=0;elapsed<1120&&i<360;i++){
   const now=await new Promise(resolve=>requestAnimationFrame(resolve))
   elapsed+=Math.max(0,Math.min(60,now-last))
   last=now
  }
 })
 await page.touchscreen.tap(553,149)
 const stand=page.locator('#card[open] .keys-lab')
 await stand.locator('canvas').waitFor()
 assert.equal(await stand.locator('.kl-notes button').count(),24)
 await page.keyboard.down('KeyA')
 try{await stand.locator('[data-sounding]').first().waitFor({timeout:3500})}
 finally{await page.keyboard.up('KeyA')}
 await page.keyboard.press('Escape')
 await stand.waitFor({state:'hidden'})
 await page.setViewportSize({width:980,height:740})
 await menu.tap()
 await keyboard.tap()
 const lab=page.locator('#card[open] .keys-lab')
 const display=lab.locator('output')
 const lit=lab.locator('[data-sounding]')
 const canvas=lab.locator('canvas')
 const connect=lab.locator('.kl-play .kl-row').last().locator('button')
 await canvas.waitFor()
 for(const [id,n] of [['m',24],['rise',49],['lx',88]]){
  if(id!=='m')await lab.locator('[data-device='+id+']').tap()
  if(engine===chromium){
   // Let the on-demand ticker park. Restoring should repaint without a click.
   await page.waitForTimeout(700)
   const restored=await canvas.evaluate(async el=>{
    const gl=el.getContext('webgl2')
    const ext=gl.getExtension('WEBGL_lose_context')
    if(!ext)throw Error('WebGL context loss extension unavailable')
    const settle=type=>new Promise((resolve,reject)=>{
     const stop=setTimeout(()=>reject(Error(type+' timeout')),8000)
     el.addEventListener(type,()=>{clearTimeout(stop);resolve()},{once:true})
    })
    const lost=settle('webglcontextlost')
    ext.loseContext();await lost
    await new Promise(resolve=>setTimeout(resolve,80))
    const ready=settle('webglcontextrestored')
    ext.restoreContext();await ready
    let draws=0
    const names=['drawElements','drawArrays','drawElementsInstanced','drawArraysInstanced']
    for(const name of names){
     const original=gl[name]
     gl[name]=function(...args){draws++;return original.apply(this,args)}
    }
    for(let i=0;i<8;i++)await new Promise(requestAnimationFrame)
    for(const name of names)delete gl[name]
    return {draws,lost:gl.isContextLost(),error:gl.getError(),width:el.width,height:el.height}
   })
   console.log('idle keyboard context restore',restored)
   assert(!restored.lost&&restored.draws>0&&!restored.error,'restore keyboard without user input')
  }
  assert.equal(await lab.locator('.kl-notes button').count(),n)
  assert((await display.textContent()).endsWith(String(n)))
  const bank=lab.locator('.kl-bank')
  assert.equal(await bank.isVisible(),id==='lx')
  const zones=lab.locator('.kl-zones')
  assert.equal(await zones.isVisible(),id==='lx')
  const cc=lab.locator('.kl-cc-pick'),slider=lab.locator('.kl-cc-value')
  assert.equal(await cc.isVisible(),id!=='m')
  if(id!=='m'){
   await page.setViewportSize({width:360,height:720})
   assert.equal(await cc.locator('option').count(),id==='lx'?19:5)
   assert.ok(await lab.evaluate(node=>node.scrollWidth<=node.clientWidth+1))
   await cc.selectOption({index:1})
   await slider.focus()
   await page.keyboard.press('End')
   assert.equal(await slider.inputValue(),'127')
   assert.equal(await lab.locator('.kl-cc bdi').textContent(),'127')
   assert.equal(await display.textContent(),'CC '+await cc.inputValue()+' / 127')
   assert.equal(await lit.count(),0)
   if(id==='lx'){
    await cc.selectOption('128')
    await slider.focus()
    await page.keyboard.down('Home')
    assert.equal(await slider.inputValue(),'0')
    await page.keyboard.up('Home')
    assert.equal(await slider.inputValue(),'64','spring returns to centre')
   }
   await page.setViewportSize({width:980,height:740})
   await lab.locator('[data-device='+id+']').focus()
  }
  if(id==='lx'){
   const split=zones.getByRole('button',{name:/^Split/})
   const layer=zones.getByRole('button',{name:/^Layer/})
   const point=zones.locator('select').first()
   assert(await point.isDisabled())
   assert.equal(await point.inputValue(),'54')
   assert.equal(await point.locator('option').count(),88)
   await split.tap()
   assert(await point.isEnabled())
   await point.selectOption('59')
   await zones.locator('select').last().selectOption('Glass')
   await layer.tap()
   for(const toggle of [layer,split])assert.equal(await toggle.getAttribute('aria-pressed'),'true')
   await page.keyboard.down('KeyA')
   assert.equal(await lit.count(),1,'one illuminated key with two timbres')
   await layer.tap()
   assert.equal(await lit.count(),0,'zone change releases the held key')
   await page.keyboard.up('KeyA')
   await split.tap()
   assert(await point.isDisabled())
   console.log('PASS · LX88+ split, layer, secondary sound and safe release')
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
  await page.keyboard.down('KeyA')
  await page.keyboard.down('KeyD')
  assert.equal(await lit.count(),2)
  await page.keyboard.up('KeyA')
  await page.keyboard.up('KeyD')
  assert.equal(await lit.count(),0)
  const stop=lab.locator('.kl-notes button[tabindex="0"]')
  assert.equal(await stop.count(),1,id+' one tab stop')
  await stop.focus()
  await page.keyboard.press('ArrowRight')
  assert.equal(await stop.evaluate(b=>b===document.activeElement&&Number(b.value)),id==='m'?49:61)
  await page.keyboard.down('Space')
  await page.waitForTimeout(480)
  assert.equal(await lit.count(),1,id+' long note')
  await page.keyboard.up('Space')
  assert.equal(await lit.count(),0,id+' release without synthetic click')
  await page.keyboard.press('End')
  assert.equal(await stop.evaluate(b=>!b.nextElementSibling),true)
  await page.keyboard.press('Tab')
  assert(!await page.locator('.kl-notes :focus').count())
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
  // Some engines accept capture without actually routing the pointer.
  // The key must start, then release even if another element gets the up.
  await canvas.evaluate(el=>{el.setPointerCapture=()=>{}})
  await page.mouse.move(rect.x+rect.width*.55,rect.y+rect.height*.58)
  await page.mouse.down()
  assert.equal(await lit.count(),1,id+' capture ignored')
  await page.mouse.move(rect.x+rect.width/2,rect.y-8)
  await page.mouse.up()
  assert.equal(await lit.count(),0,id+' release outside without capture')
  // A denied capture cannot swallow a chord. Cancel fingers independently,
  // including when the final touch ends without sending pointerup.
  const counts=await canvas.evaluate(el=>{
   el.setPointerCapture=()=>{throw new DOMException('No capture','NotFoundError')}
   const r=el.getBoundingClientRect(),steps=[]
   const sample=()=>steps.push(el.closest('.keys-lab').querySelectorAll('[data-sounding]').length)
   const press=(pointerId,u)=>el.dispatchEvent(new PointerEvent('pointerdown',{
    bubbles:true,pointerType:'touch',pointerId,buttons:1,clientX:r.left+r.width*u,clientY:r.top+r.height*.58
   }))
   try{
    press(81,.55);sample()
    press(82,.68);sample()
    document.body.dispatchEvent(new PointerEvent('pointercancel',{bubbles:true,pointerId:81}));sample()
    const event=Object.assign(new Event('touchcancel',{bubbles:true}),{touches:[]})
    el.dispatchEvent(event);sample()
    return steps
   }finally{delete el.setPointerCapture}
  })
  assert.deepEqual(counts,[1,2,1,0],id+' independent releases')
  console.log('PASS ·',id,'outside release and interrupted chord without capture')
  if(id==='m'){
   assert.deepEqual(await page.evaluate(()=>window.plugs),[])
   await connect.tap()
   const ports=lab.locator('.kl-play .kl-row').last().locator('select')
   await ports.waitFor()
   assert.equal(await ports.inputValue(),'1')
   assert(!(await ports.innerHTML()).includes('external-private-id'))
   assert.deepEqual(await page.evaluate(()=>window.plugs),[{sysex:false}])
   await page.evaluate(()=>{window.sendMidi([0x91,60,98]);window.sendMidi([0x92,64,100]);window.sendMidi([0xe1,0,96])})
   assert.equal(await display.textContent(),'C6 · E4')
   await ports.focus()
   await page.evaluate(()=>{window.removeMidi();window.sendSecond()})
   assert(await ports.evaluate(el=>document.activeElement===el))
   assert.equal(await ports.inputValue(),'')
   assert.equal(await lit.count(),0)
   await ports.selectOption('0')
   await page.evaluate(()=>window.sendSecond())
   assert.equal(await lit.count(),1)
   await connect.tap()
   assert.equal(await lit.count(),0)
  }
  for(const mode of ['inspect','explode','cover','play']){
   await lab.locator('[data-view='+mode+']').tap()
   const b=lab.locator('[data-view='+mode+']')
   assert.equal(await b.getAttribute('aria-pressed'),'true')
   assert.equal(await bank.isVisible(),id==='lx'&&mode==='play')
   assert.equal(await zones.isVisible(),id==='lx'&&mode==='play')
   assert.equal(await cc.isVisible(),id!=='m'&&mode==='play')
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
