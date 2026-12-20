// Run with Node 24 and the project's Playwright. No audio reaches the speakers.
import assert from 'node:assert/strict'
import {createServer} from 'node:http'
import {statSync,readFileSync,createReadStream} from 'node:fs'
import {stripTypeScriptTypes} from 'node:module'
import {chromium,webkit} from 'playwright'
const paths=new Set(['/src/lib/base.ts',...['theatre-air','scene-fetch'].map(s=>'/src/lib/crossing/'+s+'.ts')])
const opening='/camera-mia/crossing/bach-air-seat.mp3',master='/camera-mia/crossing/bach-air.mp3'
const calls=[]
const server=createServer((req,res)=>{
 if(req.url==='/'){res.setHeader('content-type','text/html');return res.end('<button>Start</button>')}
 if(paths.has(req.url)){
  res.setHeader('content-type','text/javascript')
  return res.end(stripTypeScriptTypes(readFileSync('.'+req.url,'utf8')))
 }
 if(req.url!==opening&&req.url!==master){res.writeHead(404);return res.end()}
 calls.push(req.url)
 const file='public/'+req.url.slice('/camera-mia/'.length),size=statSync(file).size
 const range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/)
 const start=range?+range[1]:0,end=Math.min(+range?.[2]||size-1,size-1)
 res.setHeader('Accept-Ranges','bytes')
 res.setHeader('Content-Type','audio/mpeg')
 if(range){res.statusCode=206;res.setHeader('Content-Range','bytes '+start+'-'+end+'/'+size)}
 res.setHeader('Content-Length',end-start+1)
 createReadStream(file,{start,end}).pipe(res)
})
await new Promise(r=>server.listen(0,'127.0.0.1',r))
let browser
try{
 browser=await (process.env.WEBKIT?webkit:chromium).launch({headless:true,executablePath:process.env.WEBKIT?undefined:process.env.CHROMIUM_PATH})
 const page=await browser.newPage()
 const errors=[]
 page.on('pageerror',error=>errors.push(error.message))
 await page.goto('http://127.0.0.1:'+server.address().port)
 await page.evaluate(async()=>{
  const {theatreAir}=await import('/src/lib/crossing/theatre-air.ts')
  document.querySelector('button').onclick=async()=>{
   const ctx=new AudioContext(),bus=ctx.createGain(),meter=ctx.createAnalyser(),silence=ctx.createGain()
   silence.gain.value=0
   bus.connect(meter).connect(silence).connect(ctx.destination)
   await ctx.resume()
   const score=theatreAir(ctx,bus)
   score.load()
   window.play=seconds=>{
    const start=ctx.currentTime
    clearInterval(window.loop)
    window.loop=setInterval(()=>score.play(seconds+ctx.currentTime-start),20)
   }
   window.pause=()=>{clearInterval(window.loop);score.pause()}
   window.peak=()=>{
    const data=new Float32Array(meter.fftSize)
    meter.getFloatTimeDomainData(data)
    return Math.max(...data.map(Math.abs))
   }
   window.closeAir=()=>{window.pause();score.close();return ctx.close()}
  }
 })
 await page.click('button')
 await page.waitForFunction(()=>window.play!==undefined)
 const signal=async offset=>{
  await page.evaluate(offset=>window.play(offset),offset)
  await page.waitForFunction(()=>window.peak()>.001,undefined,{timeout:5000})
  const peak=await page.evaluate(()=>window.peak())
  assert(peak<1)
  await page.evaluate(()=>window.pause())
  await page.waitForFunction(()=>window.peak()<.00001)
  return peak
 }
 const start=await signal(0),seat=await signal(14.98)
 assert.deepEqual(calls,[opening])
 // Check the cut from decoded cue to stream with a continuously moving clock.
 await page.evaluate(()=>window.play(17.7))
 await page.waitForFunction(()=>window.peak()>.001)
 await page.waitForTimeout(1200)
 assert(calls.includes(master))
 assert(await page.evaluate(()=>window.peak()>.001))
 await page.evaluate(()=>window.pause())
 await page.waitForFunction(()=>window.peak()<.00001)
 const stream=await signal(27)
 assert(calls.includes(master))
 await page.evaluate(()=>window.closeAir())
 assert.deepEqual(errors,[])
 console.log('PASS IX · Bach',browser.browserType().name(),{start,seat,stream})
}finally{await browser?.close();server.close()}
