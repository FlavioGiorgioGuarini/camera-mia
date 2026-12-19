import assert from 'node:assert/strict'
import {chromium} from 'playwright'
import {readFileSync} from 'node:fs'

const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const glb=readFileSync(new URL('../public/crossing/garage/keypad.glb',import.meta.url))
const {nodes}=JSON.parse(glb.subarray(20,20+glb.readUInt32LE(12)))
const browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH||undefined})
try{
 const page=await browser.newPage({locale:'it-IT',viewport:{width:960,height:540},serviceWorkers:'block',reducedMotion:'reduce'})
 const issues=[],panels=[]
 page.setDefaultTimeout(45000)
 page.on('pageerror',err=>issues.push(err.message))
 page.on('console',m=>{if(m.type()==='error'||/GL_INVALID|WebGL: INVALID|Shader Error|context lost|Garage keypad/i.test(m.text()))issues.push(m.text().slice(-300))})
 page.on('response',r=>{if(r.url().includes('/garage/keypad-'))panels.push([r.url().split('/').pop(),r.status()])})
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:Object.assign(new EventTarget(),{effectiveType:'4g',saveData:true})})
  Object.defineProperty(navigator,'deviceMemory',{value:8})
  localStorage.setItem('cm.graphics.1','cinematic')
  localStorage.setItem('cm.crossing.1',JSON.stringify({chapter:2,data:{area:'store',food:0,meters:0,cups:0,hp:1200,bells:0,count:0,score:0}}))
  const create=window.createImageBitmap.bind(window)
  window.details=[]
  window.createImageBitmap=async (...args)=>{
   const image=await create(...args)
   if(args[0]?.type==='image/webp'&&args[1]?.colorSpaceConversion==='none')window.details.push(image)
   return image
  }
 })
 await page.goto(new URL('it/?cm-retry=1#domain-2',site).href,{waitUntil:'domcontentloaded'})
 await page.locator('#card[open] .primary').click()
 const objective=page.locator('.cr-objective')
 await objective.filter({hasText:'0/3'}).waitFor()
 await page.keyboard.down('KeyD')
 try{await objective.filter({hasText:'GARAGE'}).waitFor()}finally{await page.keyboard.up('KeyD')}
 await page.evaluate(()=>{window.details=[];navigator.connection.saveData=false})
 await page.keyboard.press('KeyE')
 const title=page.locator('[data-rm-garage=pin] .rm-panel strong')
 await title.waitFor()
 await page.waitForFunction(()=>window.details.some(img=>img.width>=1024))
 assert(panels.some(([file])=>file.endsWith('.webp')))
 assert(panels.every(([file,status])=>status===200&&!file.endsWith('.png')))
 const canvas=page.locator('.cr-shell > canvas')
 async function key(label,expected){
  const [x,y,z]=nodes.find(n=>n.name==='Key'+label).translation
  const {x:left,y:top,width,height}=await canvas.boundingBox()
  const aspect=width/height,portrait=aspect<1.18
  const h=portrait?Math.max(1.63/aspect,2.77):1.57
  const focal=h/(2*Math.tan((width<660?79:68)*Math.PI/360))
  const unit=height/h*focal/(focal+.09-z)
  const px=left+width/2+(x-(portrait?0:h*aspect*.22))*unit
  const py=top+height/2-(y+(portrait?h*.132:0))*unit
  const previous=await title.innerText()
  await page.evaluate(([clientX,clientY])=>document.body.dispatchEvent(new PointerEvent('pointerdown',{clientX,clientY,bubbles:true})),[px,py])
  assert.equal(await title.innerText(),previous)
  await page.mouse.click(px,py)
  assert.equal(await title.innerText(),expected.padEnd(6,'–'))
 }
 if(process.env.CM_FRAME_DIR)await page.screenshot({path:process.env.CM_FRAME_DIR+'/pin-landscape.jpg'})
 await key('1','1')
 await page.setViewportSize({width:390,height:844})
 await page.waitForFunction(()=>document.querySelector('.cr-shell > canvas').width<document.querySelector('.cr-shell > canvas').height)
 if(process.env.CM_FRAME_DIR)await page.screenshot({path:process.env.CM_FRAME_DIR+'/pin-portrait.jpg'})
 await key('4','14')
 await page.keyboard.press('Backspace')
 assert.equal(await title.innerText(),'1–––––')
 for(const digit of '00000')await page.keyboard.press('Digit'+digit)
 assert.equal(await title.innerText(),'––––––')
 if(process.env.CM_FRAME_DIR)await page.screenshot({path:process.env.CM_FRAME_DIR+'/pin-wrong.jpg'})
 await page.keyboard.press('Escape')
 await title.waitFor({state:'hidden'})
 await page.waitForFunction(()=>window.details.every(img=>img.width===0))
 assert.deepEqual(issues,[])
 console.log('PASS · full panel, landscape and portrait hit test, outside click, close and release',panels)
}finally{await browser.close()}
