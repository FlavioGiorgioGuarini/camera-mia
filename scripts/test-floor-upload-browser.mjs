import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4551/camera-mia/')
for(const engine of [chromium,webkit]){
 const b=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
 try{
  const p=await b.newPage({serviceWorkers:'block'})
  for(const name of ['oak-albedo','weave-normal']){
  await p.goto(new URL('materials/'+name+'.webp',site).href)
  const result=await p.evaluate(async srgb=>{
   const image=document.images[0]
   await image.decode()
   const gl=document.createElement('canvas').getContext('webgl2')
   const {naturalWidth:w,naturalHeight:h}=image
   const bitmap=await createImageBitmap(image,{imageOrientation:'flipY',premultiplyAlpha:'none',colorSpaceConversion:'none'})
   const frame=gl.createFramebuffer()
   gl.bindFramebuffer(gl.FRAMEBUFFER,frame)
   gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL,true)
   gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE)
   function upload(input){
    const t=gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D,t)
    gl.texStorage2D(gl.TEXTURE_2D,1,srgb?gl.SRGB8_ALPHA8:gl.RGBA8,w,h)
    gl.texSubImage2D(gl.TEXTURE_2D,0,0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,input)
    gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0)
    if(gl.checkFramebufferStatus(gl.FRAMEBUFFER)!==gl.FRAMEBUFFER_COMPLETE)throw Error('incomplete')
    const data=new Uint8Array(w*h*4)
    gl.readPixels(0,0,w,h,gl.RGBA,gl.UNSIGNED_BYTE,data)
    gl.deleteTexture(t)
    return data
   }
   const a=upload(image),d=upload(bitmap)
   bitmap.close()
   let different=0,max=0
   for(let i=0;i<a.length;i++)if(a[i]!==d[i]){different++;max=Math.max(max,Math.abs(a[i]-d[i]))}
   return {area:w*h,different,max,glError:gl.getError(),varied:a[0]!==a[a.length-4]||a[1]!==a[a.length-3]}
  },name==='oak-albedo')
  console.log(engine.name(),name,result)
  assert.equal(result.glError,0)
  assert.equal(result.area,name==='oak-albedo'?2048**2:1024**2)
  assert(result.varied)
  assert.equal(result.different,0)
  }
 }finally{await b.close()}
}

// Observe browser requests and resource lifetimes through a real mirror visit.
for(const engine of [chromium,webkit]){
 const b=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
 try{
  const p=await b.newPage({locale:'it-IT',viewport:{width:1366,height:768},serviceWorkers:'block'})
  const count={oak:0,weave:0}
  p.on('request',r=>{
   if(r.url().endsWith('/materials/oak-albedo.webp'))count.oak++
   if(r.url().endsWith('/materials/weave-normal.webp'))count.weave++
  })
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.addInitScript(()=>{
   const prepare=window.createImageBitmap
   const release=ImageBitmap.prototype.close
   const images=new WeakSet(),copies=new WeakMap()
   window.deck={copies:0,reused:0,closed:0,weave:0,released:0}
   window.createImageBitmap=async function(source,...args){
    const value=await prepare.call(window,source,...args)
    if(source?.src?.endsWith('/materials/oak-albedo.webp')){
     if(images.has(source))deck.reused++
     images.add(source);copies.set(value,'closed');deck.copies++
    }
    if(source?.src?.endsWith('/materials/weave-normal.webp')){
     copies.set(value,'released');deck.weave++
    }
    return value
   }
   ImageBitmap.prototype.close=function(){if(copies.has(this))deck[copies.get(this)]++;return release.call(this)}
  })
  await p.goto(new URL('it/',site).href,{waitUntil:'domcontentloaded'})
  await p.click('#macWake');await p.click('#cameraFile')
  const room='html:not([data-arriving]) #visit[open]:not(.atSea) #menu'
  await p.waitForSelector(room)
  await p.waitForFunction(()=>window.deck.closed===1&&window.deck.released===1)
  await p.click('#toDomain')
  await p.click('#card[open] .primary')
  await p.locator('.cr-ui:not([hidden])').waitFor()
  const boat=await p.evaluate(()=>window.deck)
  console.log(engine.name(),{count,boat,errors})
  assert.equal(boat.reused,1)
  assert.deepEqual(count,{oak:1,weave:1})
  await p.locator('.cr-nav .cr-round').nth(1).click()
  await p.waitForSelector(room)
  await p.waitForFunction(()=>window.deck.closed===2)
  assert.deepEqual(errors,[])
  assert.deepEqual(count,{oak:1,weave:1})
  assert.deepEqual(await p.evaluate(()=>window.deck),{copies:2,reused:1,closed:2,weave:1,released:1})
  console.log('PASS room → boat → room')
 }finally{await b.close()}
}
