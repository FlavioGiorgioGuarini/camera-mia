import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {chromium,webkit} from 'playwright'
const mobile=process.env.MAC_ENGINE==='webkit'
const browser=await (mobile?webkit:chromium).launch({executablePath:mobile?undefined:process.env.CHROMIUM_PATH})
const base=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const raw=readFileSync('src/grazie-omar.txt','utf8')
const sizes=mobile?[320,640]:[1152,320]
try{
 for(const width of sizes){
  const first=width===sizes[0]
  const p=await browser.newPage({locale:'it-IT',viewport:{width,height:width===640?320:720},
   serviceWorkers:'block',reducedMotion:first?'no-preference':'reduce',hasTouch:mobile})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  p.setDefaultTimeout(28000)
  const by=selector=>p.locator(selector)
  const hit=async selector=>mobile?by(selector).tap():by(selector).click()
  const shot=async label=>{if(process.env.CM_FRAME_DIR)await p.screenshot({path:process.env.CM_FRAME_DIR+'/'+label+'-'+(mobile?'wk':'chrome')+width+'.jpg',quality:90})}
  if(!first)await p.addInitScript(()=>{HTMLCanvasElement.prototype.getContext=new Proxy(HTMLCanvasElement.prototype.getContext,{apply(t,self,args){return String(args[0]).includes('webgl')?null:Reflect.apply(t,self,args)}})})
  await p.goto(new URL('it/',base).href,{waitUntil:'domcontentloaded'})
  if(!first)await by('html[data-arriving=ready]').waitFor()
  await by('#wakeHint').waitFor()
  if(mobile)await hit('#macWake')
  else await p.keyboard.press('Enter')
  await by('#omarFile').waitFor()
  await p.waitForTimeout(380)
  await shot('desk')
  const rects=await by('.macFiles button').evaluateAll(nodes=>nodes.map(b=>{
   const r=b.getBoundingClientRect()
   return [r.left,r.right,r.top,r.bottom,b.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))]
  }))
  assert.equal(rects.length,4)
  assert(rects.every(([l,r,t,b,hit])=>l>=0&&r<=width+.5&&t>=0&&hit),JSON.stringify(rects))
  await hit('#omarFile')
  await by('#macOmar[open]').waitFor()
  assert.equal(await by('#macOmar article p').allTextContents().then(x=>x.join('\n\n')),raw.trim().split('\n\n').slice(1).join('\n\n'))
  await by('#macOmar').evaluate(dialog=>Promise.all(dialog.getAnimations().map(anim=>anim.finished)))
  await shot('omar')
  const dl=p.waitForEvent('download')
  await hit('#macOmar .saveTXT')
  const file=await dl
  assert.equal(file.suggestedFilename(),'Grazie Omar.txt')
  assert.equal(readFileSync(await file.path(),'utf8'),raw)
  await p.keyboard.press('Escape')
  await by('#omarFile:focus').waitFor()
  await p.keyboard.press('Enter')
  await by('#macOmar[open]').waitFor()
  await hit('#macOmar header button')
  await by('#omarFile:focus').waitFor()
  await hit('#systemFolder .diskInfo button')
  await hit('#systemFolder.list #omarFile')
  await by('#macOmar[open]').waitFor()
  await p.keyboard.press('Escape')
  await hit('#systemFolder .diskInfo button')
  await hit('[aria-controls=fileCommands]')
  await hit('#fileCommands [data-command=omar]')
  await by('#macOmar[open]').waitFor()
  await p.keyboard.press('Escape')
  await by('#omarFile:focus').waitFor()
  for(const [icon,dialog] of [['resumeFile','macCV'],['letterFile','macLetter']]){
   await hit('#'+icon)
   await by('#'+dialog+'[open]').waitFor()
   await p.keyboard.press('Escape')
   await by('#'+icon+':focus').waitFor()
  }
  if(first){
   const restart=async ok=>{
    await hit('#macSystem')
    await hit('[data-command=restart]')
    await hit('#macRestart [value='+(ok?'restart':'cancel')+']')
    if(ok)await by('html[data-reboot]').waitFor({state:'attached'})
    await by('html[data-arriving=desktop] #cameraFile').waitFor()
   }
   const count=()=>p.evaluate(()=>Number(localStorage.getItem('cm.mac.restart.1')))
   await restart(false)
   assert.equal(await count(),0)
   const draft='Lettera non salvata'
   await hit('#macSystem')
   await hit('#retro [data-command=note]:visible >> nth=0')
   await by('#retro textarea').fill(draft)
   const slots=['cm.crossing.1','cm.crossing.plus.1','cm.crossing.theatre.1','cm.recurrence.1']
   const saved=()=>p.evaluate(keys=>keys.map(k=>localStorage.getItem(k)),slots)
   const original=await saved()
   for(let i=1;i<=11;i++){
    await restart(true)
    assert.equal(await count(),i)
    assert.equal(await by('#macRipple').isVisible(),i===10)
    if(i===10){await shot('ripple');await by('#macRipple').waitFor({state:'hidden'})}
   }
   assert.equal(await by('#retro textarea').inputValue(),draft)
   assert.deepEqual(await saved(),original)
   await p.reload({waitUntil:'domcontentloaded'})
   assert.equal(await count(),11)
  }
  assert.deepEqual(errors,[])
  console.log('PASS · Omar Macintosh',mobile,width,first?'11 restarts':'no WebGL')
  await p.close()
 }
}finally{await browser.close()}
