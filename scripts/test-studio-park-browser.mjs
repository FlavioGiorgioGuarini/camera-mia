// Test animated room → DOMAIN → room through actual Three.js allocations.
// STUDIO_ENGINE=webkit exercises touch + rotation. Chromium tests desktop AO.
import {chromium,webkit} from 'playwright'
import assert from 'node:assert/strict'
const compact=process.env.STUDIO_ENGINE==='webkit'
const engine=compact?webkit:chromium
const site=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const browser=await engine.launch({executablePath:compact?undefined:process.env.CHROMIUM_PATH})
try{
 const before=compact?{width:440,height:810}:{width:1024,height:576}
 const after=compact?{width:810,height:440}:{width:896,height:650}
 const page=await browser.newPage({viewport:before,locale:'en-US',serviceWorkers:'block',
  isMobile:compact,hasTouch:compact,deviceScaleFactor:compact?3:1,reducedMotion:'no-preference'})
 const errors=[]
 page.setDefaultTimeout(60000)
 page.on('pageerror',e=>errors.push(e.message))
 let forcingLoss=false
 page.on('console',m=>{
  if(forcingLoss&&/^THREE\.WebGLRenderer: Context Lost\.?$/i.test(m.text()))return
  if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))errors.push(m.text())
 })
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  Object.defineProperty(navigator,'deviceMemory',{value:8})
  localStorage.setItem('cm.graphics.1','cinematic')
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:2,data:{area:'store',hp:912,food:0,cups:0,meters:0,count:0,bells:0}}))
  const proto=WebGL2RenderingContext.prototype
  const bind=proto.bindTexture,alloc=proto.texImage2D,release=proto.deleteTexture
  const attached=proto.framebufferTexture2D,attachBuffer=proto.framebufferRenderbuffer
  const sizes=new WeakMap(),targets=new Map(),lighting=new WeakSet()
  const surfaces=new Map(),store=proto.texStorage2D
  let peakTexels=0,atGameUpload
  const texels=()=>[...surfaces.values()].reduce((a,b)=>a+b,0)
  let bound
  const studio=gl=>gl.canvas.parentElement?.id==='world'
  // Only count byte requests on the studio context. A tiny drawing
  // buffer or zero visible objects doesn't mean vertex storage was freed.
  const bindings=new Map(),storage=new Map()
  const bindBuffer=proto.bindBuffer,bufferData=proto.bufferData,deleteBuffer=proto.deleteBuffer
  proto.bindBuffer=function(kind,b){
   if(studio(this))bindings.set(kind,b)
   return bindBuffer.apply(this,arguments)
  }
  proto.bufferData=function(kind,data,usage,offset=0,count=0){
   const b=bindings.get(kind)
   if(b&&studio(this)){
    const stride=data.BYTES_PER_ELEMENT??1
    storage.set(b,typeof data==='number'?data:count?count*stride:data.byteLength-offset*stride)
   }
   return bufferData.apply(this,arguments)
  }
  proto.deleteBuffer=function(b){
   storage.delete(b)
   return deleteBuffer.apply(this,arguments)
  }
  window.addEventListener('webglcontextlost',event=>{
   if(event.target.matches('#world canvas')){
    bound=undefined
    targets.clear()
    bindings.clear()
    storage.clear()
    surfaces.clear()
   }
  },true)
  proto.bindTexture=function(kind,texture){
   if(kind===this.TEXTURE_2D&&studio(this))bound=texture
   return bind.apply(this,arguments)
  }
  // Count actual source texels separately from the lighting and post targets.
  proto.texStorage2D=function(kind,levels,format,width,height){
   if(kind===this.TEXTURE_2D&&bound&&studio(this)&&levels>1){
    surfaces.set(bound,width*height)
    peakTexels=Math.max(peakTexels,texels())
   }else if(!atGameUpload&&kind===this.TEXTURE_2D&&levels>1&&width*height>=256*256&&this.canvas.closest?.('#game')){
    atGameUpload={texels:texels(),width:this.canvas.ownerDocument.querySelector('#world canvas').width}
   }
   return store.apply(this,arguments)
  }
  proto.texImage2D=function(kind,level,format,width,height){
   const c=this.canvas
   if(kind===this.TEXTURE_2D&&bound&&studio(this)&&level===0&&arguments[8]===null&&
      (width===768&&height===1024||width===2048&&height===2048||width===c.width&&height===c.height&&width>1))sizes.set(bound,[width,height])
   return alloc.apply(this,arguments)
  }
  proto.framebufferTexture2D=function(kind,attachment,textureKind,texture){
   if(sizes.has(texture))targets.set(texture,sizes.get(texture))
   return attached.apply(this,arguments)
  }
  // The full-size polished finish and its filter share the dimensions
  // of the studio light map. Only the map rendered from a scene has depth.
  proto.framebufferRenderbuffer=function(kind,attachment,bufferKind,buffer){
   const result=attachBuffer.apply(this,arguments)
   if(buffer&&studio(this)&&attachment===this.DEPTH_ATTACHMENT){
    const colour=this.getFramebufferAttachmentParameter(kind,this.COLOR_ATTACHMENT0,this.FRAMEBUFFER_ATTACHMENT_OBJECT_NAME)
    const size=sizes.get(colour)
    if(size?.[0]===768&&size[1]===1024)lighting.add(colour)
   }
   return result
  }
  proto.deleteTexture=function(texture){
   targets.delete(texture)
   surfaces.delete(texture)
   return release.apply(this,arguments)
  }
  window.studioSample=()=>{
   const c=document.querySelector('#world canvas')
   const gl=c.getContext('webgl2')
   return {size:[c.width,c.height],buffer:[gl.drawingBufferWidth,gl.drawingBufferHeight],
    bytes:[...storage.values()].reduce((a,b)=>a+b,0),
    texels:texels(),peakTexels,atGameUpload,
    lights:[...targets.keys()].filter(texture=>lighting.has(texture)).length,targets:[...targets.values()]}
  }
 })
 const sample=()=>page.evaluate(()=>window.studioSample())
 // On a software renderer, allow the two full scenes to overlap during
 // the dive. Keep the regular timeout for interactions and navigation.
 const entered=()=>page.waitForSelector('#game[open]:not(.diving,.surfacing) .cr-ui:not([hidden])',
  {timeout:process.env.CI&&!compact?100000:60000})
 const press=async selector=>{
  const button=page.locator(selector)
  if(compact)await button.tap()
  else await button.click()
 }
 await page.goto(new URL('en/',site).href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 const crt=await sample()
 await press('#macWake')
 await page.waitForSelector('html[data-arriving=desktop]')
 const finder=await sample()
 await press('#cameraFile')
 const enter='html:not([data-arriving]) #visit[open] #toDomain'
 await page.waitForSelector(enter)
 await page.waitForTimeout(380)
 const initial=await sample()
 if(compact){
  console.log('Studio startup, CRT / Finder / room',...[crt,finder,initial].map(s=>[s.bytes,s.texels]))
  assert(crt.bytes>0&&crt.texels>0,'missing Macintosh rendering')
  assert(crt.bytes<initial.bytes*.5&&crt.texels<initial.texels*.8,'studio behind CRT')
  assert(finder.bytes>=initial.bytes*.9&&finder.texels>=initial.texels*.9,'cold studio on entry')
  assert(initial.peakTexels<initial.texels*1.1,'overlapping Macintosh and studio textures')
 }
 await press(enter)
 await press('#card[open] .primary')
 await entered()
 const during=await sample()
 await page.setViewportSize(after)
 await page.evaluate(()=>window.dispatchEvent(new Event('resize')))
 const rotated=await sample()
 const exit=page.locator('.cr-nav .cr-round').nth(1)
 if(compact)await exit.tap()
 else await exit.click()
 await page.waitForSelector(enter)
 await page.waitForFunction(()=>document.querySelector('#world canvas').width>1)
 await page.waitForTimeout(420)
 const returned=await sample()
 console.log(engine.name(),JSON.stringify({initial,during,rotated,returned,errors}))
 assert.deepEqual(errors,[])
 assert(initial.size.every(x=>x>1))
 assert.deepEqual(during.size,[1,1])
 assert.deepEqual(rotated.size,[1,1])
 const environment=([w,h])=>w===768&&h===1024
 assert.equal(initial.lights,1,'missing studio lighting')
 assert.equal(during.lights,compact?0:1)
 assert.deepEqual(during.targets,compact?[]:initial.targets.filter(environment))
 assert.deepEqual(rotated.targets,during.targets)
 assert(initial.texels>1024*1024&&returned.texels>1024*1024,'missing room texture uploads')
 assert(initial.bytes>1024*1024&&returned.bytes>1024*1024,'missing room geometry uploads')
 if(compact){
  assert(during.atGameUpload?.width>1,'first game upload must occur during the mirror transition')
  assert(during.atGameUpload.texels<initial.texels/5,'studio maps overlap the first game upload')
  assert(during.bytes<initial.bytes/5,'geometry still allocated behind DOMAIN')
  assert.equal(rotated.bytes,during.bytes)
  assert(during.texels<initial.texels/5,'room surfaces still allocated behind DOMAIN')
  assert.equal(rotated.texels,during.texels)
  // The return looks at the mirror. Match the original desk view and
  // orientation before comparing the textures that Three actually uses.
  await page.setViewportSize(before)
  await press('#controls button:first-child')
  await page.waitForFunction(min=>window.studioSample().texels>=min,initial.texels*.95,{timeout:15000})
  const desk=await sample()
  assert(desk.bytes>=initial.bytes*.95,'incomplete desk geometry on return')
  console.log('PASS · parked studio surface texels',initial.texels,during.texels,desk.texels)
  console.log('Studio buffers, bytes',initial.bytes,during.bytes,rotated.bytes,desk.bytes)
  await page.setViewportSize(after)
 }
 assert.equal(returned.lights,1)
 if(!compact){
  assert(during.bytes>=initial.bytes,'desktop should retain studio buffers')
  assert(initial.targets.some(([w,h])=>w===2048&&h===2048),'missing studio shadow before entry')
  assert(returned.targets.some(([w,h])=>w===2048&&h===2048),'missing restored shadow')
  assert(returned.targets.filter(([w,h])=>w===returned.size[0]&&h===returned.size[1]).length>=5,'missing restored postprocessing')
 }
 assert(Math.abs(returned.size[0]/returned.size[1]-after.width/after.height)<.01)
 assert.equal(await page.locator('#game[open],#visit.through,#game canvas').count(),0)

 // Interrupt the real transition, before the game's first frame. Keep
 // the studio context lost until DOMAIN has taken over the entire screen.
 await press(enter)
 forcingLoss=true
 await page.evaluate(()=>{
  const c=document.querySelector('#world canvas'),game=document.querySelector('#game')
  const ext=c.getContext('webgl2').getExtension('WEBGL_lose_context')
  if(!ext)throw Error('WEBGL_lose_context unavailable')
  const observer=new MutationObserver(()=>{
   if(!game.matches('[open].diving'))return
   observer.disconnect()
   c.addEventListener('webglcontextlost',()=>{window.roomLost=true},{once:true})
   ext.loseContext()
  })
  observer.observe(game,{attributes:true})
  window.restoreStudio=()=>new Promise((resolve,reject)=>{
   const timer=setTimeout(()=>reject(Error('studio restore timeout')),10000)
   c.addEventListener('webglcontextrestored',()=>{
    clearTimeout(timer)
    requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()))
   },{once:true})
   ext.restoreContext()
  })
 })
 await press('#card[open] .primary')
 await page.waitForFunction(()=>window.roomLost)
 await entered()
 assert.deepEqual((await sample()).size,[1,1])
 await page.evaluate(()=>window.restoreStudio())
 forcingLoss=false
 const restored=await sample()
 console.log(engine.name(),'studio restored behind DOMAIN',JSON.stringify(restored))
 assert.deepEqual(restored.size,[1,1])
 assert.deepEqual(restored.buffer,[1,1])
 assert.equal(restored.bytes,0)
 assert.deepEqual(restored.targets,[])
 assert.equal(await page.locator('.cr-ui .cr-hp').textContent(),'912 HP')
 if(compact)await exit.tap()
 else await exit.click()
 await page.waitForSelector(enter)
 await page.waitForFunction(()=>window.studioSample().lights>0)
 const resumed=await sample()
 assert.equal(resumed.lights,1)
 assert(resumed.buffer.every(x=>x>1))
 assert(resumed.bytes>1024*1024,'missing geometry after context restoration')
 assert(Math.abs(resumed.size[0]/resumed.size[1]-after.width/after.height)<.01)
 assert.equal(await page.locator('#game[open],#visit.through,#game canvas').count(),0)
 assert.deepEqual(errors,[])
 console.log('PASS ·',engine.name(),'late studio restoration and visible lighting on exit')
 if(compact){
  await press(enter)
  await press('#card[open] .primary')
  await entered()
  const second=await sample()
  assert(second.texels<initial.texels/5)
  assert(second.bytes<initial.bytes/5,'buffers on second entry')
  await exit.tap()
  await page.waitForSelector(enter)
  await page.waitForFunction(()=>window.studioSample().texels>1024*1024)
  assert.deepEqual(errors,[])
  console.log('PASS · re-entry after WebGL restore')

  // Cancel while the liquid still covers the room, after maps have been
  // released but before the full parking routine can shrink the renderer.
  await page.setViewportSize(before)
  await press(enter)
  await page.evaluate(()=>{
   const game=document.querySelector('#game')
   const observer=new MutationObserver(()=>{
    if(!game.matches('[open].surfacing'))return
    observer.disconnect()
    window.atCancel=window.studioSample()
    game.dispatchEvent(new Event('cancel',{cancelable:true}))
   })
   observer.observe(game,{attributes:true,attributeFilter:['class']})
  })
  await press('#card[open] .primary')
  await page.waitForFunction(()=>window.atCancel!==undefined)
  const interrupted=await page.evaluate(()=>window.atCancel)
  assert(interrupted.size[0]>1&&interrupted.texels<initial.texels/5)
  await page.waitForSelector(enter)
  await press('#controls button:first-child')
  await page.waitForFunction(min=>window.studioSample().texels>=min,initial.texels*.95,{timeout:15000})
  const cancelled=await sample()
  assert.equal(cancelled.lights,1)
  assert(cancelled.bytes>1024*1024)
  assert.equal(await page.locator('#game[open],#visit.through,#game canvas').count(),0)
  assert.deepEqual(errors,[])
  console.log('PASS · cancel during reveal, studio texels',interrupted.texels,cancelled.texels)
 }
}finally{await browser.close()}
