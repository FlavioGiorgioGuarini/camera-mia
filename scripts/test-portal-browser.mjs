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
   return [gl.getError(),r.info.render.calls,r.info.render.triangles,colors.size]
 }
})
for (let i=0;i<3;i++){
 const [code,calls,triangles,colors]=await page.evaluate(i=>window.draw(i),i)
 assert.equal(code,0)
 assert(calls>0&&calls<=3,'portal draw budget')
 assert(triangles>0&&triangles<=(i===1?12000:42000),'portal topology budget')
 assert(colors>64,'missing liquid reflections')
 console.log('PASS · portal',i,'calls',calls,'triangles',triangles,'colors',colors)
}
assert.deepEqual(errors,[])
}finally{await b.close()}
