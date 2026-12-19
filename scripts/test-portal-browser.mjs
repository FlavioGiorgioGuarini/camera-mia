import {chromium,webkit} from 'playwright'
import {readFileSync as read} from 'node:fs'
import ts from 'typescript'
import assert from 'node:assert/strict'
const engine=process.env.STUDIO_ENGINE==='webkit'?webkit:chromium
const dir='src/lib/',b=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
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
 const {rippleSound,returns,dropPitch}=await import('/mercury-audio.ts')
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
  if(mode==='hit'){
   const channel=result.getChannelData(side<0?0:1)
   for(const at of returns){
    const start=Math.floor(at*ctx.sampleRate/dropPitch(y))
    const loudness=i=>channel.subarray(i,i+350).reduce((max,x)=>Math.max(max,Math.abs(x)),0)
    if(loudness(start)<.007||loudness(start)<1.9*loudness(start-360))throw Error('Missing mercury return at '+at)
   }
  }
  values.push([peak(0),peak(1),end])
 }
 return values
})
assert(drops[0][0]>.12&&drops[0][0]<.16&&drops[0][0]>3*drops[0][1])
assert(drops[1][1]>.12&&drops[1][1]<.16&&drops[1][1]>3*drops[1][0])
assert(drops[0][2]>drops[1][2]*1.3,'height affects pitch and decay')
for(const silent of drops.slice(2))assert.deepEqual(silent,[0,0,-1])
console.log('PASS · stereo droplets, drag throttle, reduced motion, mute and cancel',drops.slice(0,2))
// Read the displaced mesh's own UVs at oblique viewing angles, independent
// of the JS height implementation. Avoid antialiasing and edge pixels here.
const taps=await page.evaluate(async()=>{
 const T=await import('three'),{pool}=await import('/portal.ts')
 const r=new T.WebGLRenderer({antialias:false})
 const s=new T.Scene(),group=new T.Group();s.add(group)
 const mirror=pool(group,false,false)
 group.position.set(-1.03,-.1491,-1.778);group.rotation.x=-.105
 const film=group.children.find(m=>m.userData.liquid)
 const c=new T.PerspectiveCamera(54,1,.012,245)
 const ray=new T.Raycaster(),uv=new T.Vector2(),gl=r.getContext()
 for(const m of group.children)m.visible=m===film
 film.material.fragmentShader=`
  varying vec2 st;
  void main(){
   vec2 v=(st*.5+.5)*255.;
   gl_FragColor=vec4(floor(v)/255.,fract(v));
  }`
 const data=new Uint8Array(1024*1024*4),results=[]
 for(const size of [512,1024])for(const low of [false,true]){
  r.setSize(size,size)
  const scale=size/512
  mirror.quality(low)
  let n=0,peak=0,total=0
  for(const [x,y,z] of [[.64,.27,.68],[-.7,-.14,.42],[.15,-.66,.47]]){
   c.position.copy(group.localToWorld(new T.Vector3(x,y,z)))
   c.lookAt(group.position);c.updateMatrixWorld()
   mirror.touch(new T.Vector2(x<0?.65:.28,.55))
   mirror.tick(.24,c)
   group.children.find(m=>m.isInstancedMesh).visible=false
   r.render(s,c)
   gl.readPixels(0,0,size,size,gl.RGBA,gl.UNSIGNED_BYTE,data)
   for(let j=102*scale;j<420*scale;j+=34*scale)for(let i=190*scale;i<336*scale;i+=18*scale){
    const p=(j*size+i)*4
    if(!data[p]||data[p]>250||!data[p+1]||data[p+1]>250)continue
    const u=(data[p]+data[p+2]/255)/255,v=(data[p+1]+data[p+3]/255)/255
    uv.set((i+.5)*2/size-1,(j+.5)*2/size-1)
    ray.setFromCamera(uv,c)
    const hit=ray.intersectObject(film)[0]
    const mm=hit?Math.hypot((hit.uv.x-u)*612,(hit.uv.y-v)*1120):1120
    peak=Math.max(peak,mm);total+=mm;n++
   }
  }
  results.push({size,low,n,peak,mean:total/n,error:gl.getError()})
 }
 r.dispose()
 return results
})
console.log('Tap alignment in mm',taps)
// Software rasterisers round the vertices to a subpixel grid. The same
// fraction of a pixel covers twice the film area per axis at 512.
for(const {size,n,peak,mean,error} of taps)
 assert(n>240&&error===0&&peak*size<256&&mean*size<32,'touch must follow rendered liquid')
assert.deepEqual(errors,[])
}finally{await b.close()}
