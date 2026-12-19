import {chromium} from 'playwright'
import {readFileSync as read} from 'node:fs'
import ts from 'typescript'
import assert from 'node:assert/strict'
const dir='src/lib/',b=await chromium.launch({executablePath:process.env.CHROMIUM_PATH})
const page=await b.newPage({serviceWorkers:'block',viewport:{width:420,height:740}}),errors=[]
try{
page.on('pageerror',e=>errors.push(e.message))
page.on('console',m=>{if(m.type()==='error')errors.push(m.text())})
await page.route('http://mirror.local/**',async r=>{
 const f=r.request().url().split('/').pop()
 if(!f)return r.fulfill({contentType:'text/html',body:'<style>body{margin:0}</style><script type=importmap>{"imports":{"three":"/three.module.js"}}</script><body></body>'})
 if(f.endsWith('.js'))return r.fulfill({contentType:'application/javascript',body:read('node_modules/three/build/'+f)})
 return r.fulfill({contentType:'application/javascript',body:ts.transpileModule(read(dir+f,'utf-8'),{compilerOptions:{target:ts.ScriptTarget.ESNext,module:ts.ModuleKind.ESNext}}).outputText})
})
await page.goto('http://mirror.local/')
await page.evaluate(async()=>{
 const T=await import('three'),{pool}=await import('/portal.ts')
 const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true})
 r.setSize(420,740); r.setClearColor(0x16171b); r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=.97
 const c=new T.PerspectiveCamera(54,420/740,.01,200)
 const s=new T.Scene(),group=new T.Group();s.add(group)
 const mirror=pool(group,false,false)
 document.body.appendChild(r.domElement)
 window.lighting=()=>{
   group.position.set(-1.03,-.1491,-1.778)
   group.rotation.x=-.105
   c.position.copy(group.localToWorld(new T.Vector3(0,0,1.215)))
   c.lookAt(group.position);c.updateMatrixWorld()
   const amber=new T.Object3D()
   amber.position.set(1.724,.15,.234)
   const gl=r.getContext()
   function sample(day,warm,blue){
    mirror.light(day,warm,blue,amber);mirror.tick(0,c);r.render(s,c)
    const px=new Uint8Array(4*360*640)
    gl.readPixels(30,50,360,640,gl.RGBA,gl.UNSIGNED_BYTE,px)
    return px
   }
   mirror.dive(0)
   const dark=sample(0,0,0),day=sample(1,0,0),red=sample(0,1,0),blue=sample(0,0,1)
   const repeat=sample(0,0,0)
   let cooler=0,warmer=0,lit=0
   for(let p=0;p<day.length;p+=4){
    if(day[p+1]>dark[p+1]+10)lit++
    if(red[p]>dark[p]+15)warmer++
    if(blue[p+2]>dark[p+2]+15)cooler++
   }
   mirror.dive(1,.34,c.aspect)
   const closed=sample(0,0,0),bright=sample(1,1,1)
   return {lit,warmer,cooler,stable:dark.every((v,i)=>v===repeat[i]),isolated:bright.every((v,i)=>v===closed[i]),error:gl.getError()}
 }
 window.draw=(i)=>{
   c.position.set(i===1?.43:0,.04,i===2?.71:1.215)
   c.lookAt(0,0,0); c.updateMatrixWorld(); group.updateMatrixWorld()
   if(i===1){mirror.quality(true);mirror.touch(new T.Vector2(.29,.64))}
   if(i===2){mirror.quality(false);mirror.dive(.85,.39,c.aspect)}
   mirror.tick([1.37,.16,.12][i],c)
   r.render(s,c);const gl=r.getContext()
   const px=new Uint8Array(4*220*420)
   gl.readPixels(100,160,220,420,gl.RGBA,gl.UNSIGNED_BYTE,px)
   const colors=new Set()
   for(let p=0;p<px.length;p+=28)colors.add((px[p]<<16)|(px[p+1]<<8)|px[p+2])
   // In the first straight-on view the skiff rides just right of the sun.
   // Bound the contrast between its light and its hull, not exact pixels.
   let beacon=0,hull=0
   if(i===0)for(let y=347;y<380;y++)for(let x=238;x<=252;x++){
    const o=((579-y)*220+x-100)*4
    if(y<358&&px[o]>200&&px[o]-px[o+2]>22)beacon++
    if(y>=371&&px[o]<90&&px[o+2]<102)hull++
   }
   return [gl.getError(),r.info.render.calls,r.info.render.triangles,colors.size,beacon,hull]
 }
})
for (let i=0;i<3;i++){
 const [code,calls,triangles,colors,beacon,hull]=await page.evaluate(i=>window.draw(i),i)
 if(i===0)assert(beacon>=3&&hull>=4,'missing skiff or lantern')
 assert.equal(code,0)
 assert(calls>0&&calls<=3,'portal draw budget')
 assert(triangles>0&&triangles<=(i===1?12000:42000),'portal topology budget')
 assert(colors>64,'missing liquid reflections')
 console.log('PASS · portal',i,'calls',calls,'triangles',triangles,'colors',colors)
}
const light=await page.evaluate(()=>window.lighting())
console.log('Reflected pixels',light)
assert.equal(light.error,0)
assert(light.stable&&light.isolated&&light.lit>10000&&light.warmer>100&&light.cooler>100)
const drops=await page.evaluate(async()=>{
 const {rippleSound}=await import('/mercury-audio.ts')
 let out
 const sound=rippleSound(()=>out)
 const values=[]
 for(const [side,y,mode] of [[-1,0,'hit'],[1,1,'hit'],[1,1,'still'],[0,.4,'muted'],[1,.9,'cancel']]){
  const ctx=new OfflineAudioContext(2,24000,48000)
  out=mode==='muted'?undefined:{ctx,bus:ctx.destination}
  if(mode==='still'){
   const T=await import('three'),{pool}=await import('/portal.ts')
   const mirror=pool(new T.Group(),true,true)
   if(mirror.touch(new T.Vector2(.5,.4)))sound.play(side,y)
  }else{
   // A burst of pointer events in one frame makes just one audible click.
   for(let i=0;i<100;i++)sound.play(side,y)
   if(mode==='cancel')sound.silence()
  }
  const result=await ctx.startRendering()
  const peak=ch=>result.getChannelData(ch).reduce((p,x)=>Math.max(p,Math.abs(x)),0)
  const end=result.getChannelData(side<0?0:1).findLastIndex(x=>Math.abs(x)>.0001)
  values.push([peak(0),peak(1),end])
 }
 return values
})
assert(drops[0][0]>.12&&drops[0][0]<.16&&drops[0][0]>3*drops[0][1])
assert(drops[1][1]>.12&&drops[1][1]<.16&&drops[1][1]>3*drops[1][0])
assert(drops[0][2]>drops[1][2]*1.3,'height affects pitch and decay')
for(const silent of drops.slice(2))assert.deepEqual(silent,[0,0,-1])
console.log('PASS · stereo droplets, drag throttle, reduced motion, mute and cancel',drops.slice(0,2))
assert.deepEqual(errors,[])
}finally{await b.close()}
