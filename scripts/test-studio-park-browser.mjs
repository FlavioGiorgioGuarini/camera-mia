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
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost/i.test(m.text()))errors.push(m.text())})
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  Object.defineProperty(navigator,'deviceMemory',{value:8})
  localStorage.setItem('cm.graphics.1','cinematic')
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:2,data:{area:'store',hp:912,food:0,cups:0,meters:0,count:0,bells:0}}))
  const proto=WebGL2RenderingContext.prototype
  const bind=proto.bindTexture,alloc=proto.texImage2D,release=proto.deleteTexture
  const attached=proto.framebufferTexture2D
  const sizes=new WeakMap(),targets=new Map()
  let bound
  const studio=gl=>gl.canvas.parentElement?.id==='world'
  proto.bindTexture=function(kind,texture){
   if(kind===this.TEXTURE_2D&&studio(this))bound=texture
   return bind.apply(this,arguments)
  }
  proto.texImage2D=function(kind,level,format,width,height){
   const c=this.canvas
   if(kind===this.TEXTURE_2D&&bound&&studio(this)&&level===0&&arguments[8]===null&&
      (width===2048&&height===2048||width===c.width&&height===c.height&&width>1))sizes.set(bound,[width,height])
   return alloc.apply(this,arguments)
  }
  proto.framebufferTexture2D=function(kind,attachment,textureKind,texture){
   if(sizes.has(texture))targets.set(texture,sizes.get(texture))
   return attached.apply(this,arguments)
  }
  proto.deleteTexture=function(texture){
   targets.delete(texture)
   return release.apply(this,arguments)
  }
  window.studioSample=()=>{
   const c=document.querySelector('#world canvas')
   return {size:[c.width,c.height],targets:[...targets.values()]}
  }
 })
 const sample=()=>page.evaluate(()=>window.studioSample())
 const press=async selector=>{
  const button=page.locator(selector)
  if(compact)await button.tap()
  else await button.click()
 }
 await page.goto(new URL('en/',site).href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 await press('#macWake')
 await press('#cameraFile')
 const enter='html:not([data-arriving]) #visit[open] #toDomain'
 await page.waitForSelector(enter)
 await page.waitForTimeout(380)
 const initial=await sample()
 await press(enter)
 await press('#card[open] .primary')
 await page.waitForSelector('#game[open]:not(.diving,.surfacing) .cr-ui:not([hidden])')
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
 assert.deepEqual(during.targets,[])
 assert.deepEqual(rotated.targets,[])
 if(!compact){
  assert(initial.targets.some(([w,h])=>w===2048&&h===2048),'missing studio shadow before entry')
  assert(returned.targets.some(([w,h])=>w===2048&&h===2048),'missing restored shadow')
  assert(returned.targets.filter(([w,h])=>w===returned.size[0]&&h===returned.size[1]).length>=5,'missing restored postprocessing')
 }
 assert(Math.abs(returned.size[0]/returned.size[1]-after.width/after.height)<.01)
 assert.equal(await page.locator('#game[open],#visit.through,#game canvas').count(),0)
}finally{await browser.close()}
