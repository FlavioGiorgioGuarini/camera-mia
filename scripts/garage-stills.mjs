// Bake transparent loading stills from the actual garage cars. Run against
// the local preview server with npm's Playwright Chromium installed.
import {chromium} from 'playwright'
import {readFile,mkdir,writeFile} from 'node:fs/promises'
import path from 'node:path'
import {stripTypeScriptTypes} from 'node:module'
const origin='http://127.0.0.1:'+Number(process.argv[2]||4321)
const out='public/crossing/garage/stills'
await mkdir(out,{recursive:true})
const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,args:['--renderer-process-limit=1',...(process.platform==='darwin'?['--use-angle=metal']:[])]})
try{
 const three=path.resolve('node_modules/three')
 const source=stripTypeScriptTypes(await readFile('src/lib/crossing/rome-fleet.ts','utf8')).replace("from '../base'","from '/base.js'")
 for(const id of ['dodge','diablo','panda','twingo','ferrari']){
  const page=await browser.newPage()
  await page.route(origin+'/**',async route=>{
   const name=new URL(route.request().url()).pathname
   const js=body=>route.fulfill({contentType:'text/javascript',body})
   if(name==='/')return route.fulfill({contentType:'text/html',body:'<script type="importmap">'+JSON.stringify({imports:{three:'/three/build/three.module.js','three/addons/':'/three/examples/jsm/'}})+'</script>'})
   if(name==='/base.js')return js('export const base="/camera-mia/"')
   if(name==='/fleet.js')return js(source)
   if(name==='/rome-fleet-cache')return js(stripTypeScriptTypes(await readFile('src/lib/crossing/rome-fleet-cache.ts','utf8')))
   if(name.startsWith('/three/')&&name.endsWith('.js'))return js(await readFile(path.join(three,name.slice(7))))
   if(name.startsWith('/camera-mia/'))return route.continue()
   return route.abort()
  })
  await page.goto(origin)
  await page.evaluate(async id=>{
   const T=await import('three')
   const {RoomEnvironment}=await import('three/addons/environments/RoomEnvironment.js')
   const {loadModel,respray}=await import('/fleet.js')
   const car=await loadModel(id)
   const r=new T.WebGLRenderer({antialias:true,alpha:true})
   r.setSize(1600,800)
   r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=.72
   const camera=new T.PerspectiveCamera(2*Math.atan(1.6/7.23)*180/Math.PI,2,.05,30)
   camera.position.set(.54,1.19,-7.23);camera.lookAt(0,.56,0)
   const scene=new T.Scene()
   scene.environment=new T.PMREMGenerator(r).fromScene(new RoomEnvironment(),.06).texture
   scene.environmentIntensity=.095
   const key=new T.DirectionalLight(0xffe6c6,1.6),edge=new T.DirectionalLight(0x88d9ff,1.8)
   const lamp=new T.PointLight(0xffdbac,32,8,2)
   key.position.set(4,7,-4);edge.position.set(-5,3,7);lamp.position.set(0,3.18,-1.69)
   scene.add(key,edge,lamp,new T.HemisphereLight(0xbcd8ff,0x714330,1.1))
   const root=new T.Group();root.rotation.y=-.49;root.add(car);scene.add(root)
   window.paint=paint=>{
    respray(car,{id,paint,tune:0})
    r.render(scene,camera)
    return r.domElement.toDataURL('image/webp',.94).split(',')[1]
   }
  },id)
  for(let i=0;i<6;i++){
   const data=Buffer.from(await page.evaluate(i=>window.paint(i),i),'base64')
   if(data.toString('ascii',8,12)!=='WEBP'||data.length<10000)throw Error('Missing still for '+id)
   await writeFile(out+'/'+id+'-'+i+'.webp',data)
  }
  console.log(id)
  await page.close()
 }
}finally{await browser.close()}
