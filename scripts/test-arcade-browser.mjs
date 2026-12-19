import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
const site=new URL(process.argv[2]||'http://127.0.0.1:4321/camera-mia/')
const engine=process.env.ARCADE_ENGINE==='webkit'?webkit:chromium
const browser=await engine.launch({executablePath:engine===chromium?process.env.CHROMIUM_PATH:undefined})
try{
 const locale=process.env.ARCADE_LOCALE||'it'
 const page=await browser.newPage({locale,viewport:{width:390,height:844},isMobile:true,hasTouch:true,serviceWorkers:'block'})
 const issues=[]
 page.on('pageerror',e=>issues.push(e.stack||e.message))
 page.setDefaultTimeout(45000)
 await page.addInitScript(()=>{
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1','low')
 })
 await page.goto(new URL(locale+'/',site).href,{waitUntil:'domcontentloaded'})
 await page.waitForSelector('html[data-arriving=ready]')
 await page.locator('#macWake').tap()
 const icon=page.locator('#arcadeFile')
 await icon.waitFor()
 const media=()=>page.evaluate(()=>performance.getEntriesByType('resource').map(e=>e.name).filter(name=>name.includes('arcade-mac')))
 assert.deepEqual(await media(),[])
 await icon.tap()
 const modal=page.locator('#macArcade[open]')
 const back=modal.locator('.arc-back')
 const games=modal.locator('[data-machine]')
 await games.first().waitFor()
 assert.equal(await games.count(),4)
 for(const name of ['chords','patience','wire','rally']){
  const launcher=modal.locator('[data-machine='+name+']')
  if(name==='patience'){
   await launcher.focus()
   await page.keyboard.down('Enter')
   await modal.locator('[data-pile="11"] button:focus').waitFor()
   for(let i=0;i<5;i++)await page.keyboard.down('Enter')
   await page.keyboard.up('Enter')
  }else await launcher.tap()
  if(name==='patience'){
   const draw=modal.locator('[data-pile="11"] button')
   assert.equal(await draw.textContent(),'24')
   await draw.tap()
   assert.equal(await draw.textContent(),'23')
   await modal.locator('.arc-undo').tap()
   assert.equal(await draw.textContent(),'24')
   const col=modal.locator('[data-pile="6"]')
   // Stress the layout without editing a deal or forcing a seeded game.
   // The move rules and undo on a complete run are tested in Node.
   await col.evaluate(c=>{
    const top=c.querySelector('button')
    for(let i=0;i<12;i++){
     const clone=top.cloneNode(true)
     clone.querySelector('span')?.remove()
     top.before(clone)
    }
   })
   const cards=col.locator('button')
   for(const [width,height] of [[320,568],[568,320]]){
    await page.setViewportSize({width,height})
    await cards.first().focus()
    await page.keyboard.press('End')
    const state=await col.evaluate(c=>{
     const row=Array.from(c.querySelectorAll('button'))
     return [Math.min(...row.map(b=>b.getBoundingClientRect().height)),c.scrollTop,
       row.at(-1)===document.activeElement,c.scrollHeight>c.clientHeight,
       row.at(-1).getBoundingClientRect().bottom-c.getBoundingClientRect().bottom]
    })
    assert(state[0]>=24&&state[1]>0&&state[2]&&state[3]&&state[4]<1.1,JSON.stringify(state))
    await page.keyboard.press('Home')
    assert(await cards.first().evaluate(b=>b===document.activeElement&&b.getBoundingClientRect().top>=b.parentElement.getBoundingClientRect().top-1))
   }
   await cards.last().tap()
   assert.equal(await cards.last().getAttribute('aria-pressed'),'true')
   await page.setViewportSize({width:390,height:844})
  }else{
   const start=modal.locator('.arc-play')
   await start.tap()
   assert(!await start.isVisible())
   if(name==='rally'){
    // Measure the rendered paddle, including an old move arriving after up.
    const positions=await modal.locator('canvas.arc-screen').evaluate(async el=>{
     const rect=el.getBoundingClientRect(),ctx=el.getContext('2d')
     const pos=()=>{
      const col=ctx.getImageData(Math.round(el.width*12/320),0,1,el.height).data
      let sum=0,count=0
      for(let y=12;y<el.height-12;y++)if(col[4*y+1]>230){sum+=y;count++}
      return count?Math.round(sum/count*200/el.height):-1
     }
     const send=(type,id,ratio)=>el.dispatchEvent(new PointerEvent(type,{bubbles:true,cancelable:true,pointerType:'touch',pointerId:id,buttons:type==='pointerup'?0:1,clientX:rect.left+.45*rect.width,clientY:rect.top+rect.height*ratio}))
     const wait=async()=>{
      for(let i=0;i<200;i++){
       await new Promise(requestAnimationFrame)
       if(i>=2&&performance.now()-start>520)break
      }
      return pos()
     }
     let start=performance.now()
     const at=pos()
     try{
      el.setPointerCapture=()=>{}
      send('pointerdown',10,.25);send('pointerup',10,.25)
      const first=await wait()
      start=performance.now()
      send('pointerdown',11,.75);send('pointerup',11,.75)
      const second=await wait()
      start=performance.now()
      send('pointermove',10,.55)
      const stale=await wait()
      start=performance.now()
      el.setPointerCapture=()=>{throw new DOMException('touch unavailable','NotFoundError')}
      send('pointerdown',12,.3);send('pointerup',12,.3)
      return [at,first,second,stale,await wait()]
     }finally{delete el.setPointerCapture}
    })
    assert.deepEqual(positions.slice(1),[50,150,150,60])
    console.log('PASS · rally, ignored and denied capture, stale move',positions)
   }
   const direction=name==='rally'?'ArrowDown':'ArrowRight'
   await page.keyboard.down(direction)
   await page.keyboard.press('KeyP')
   await start.waitFor()
   await page.keyboard.down(direction)
   await page.keyboard.up(direction)
   assert(await start.isVisible(),name+' resumed on key repeat')
   await start.tap()
   const key=modal.locator('.arc-pad button').last()
   await key.scrollIntoViewIfNeeded()
   const bounds=await key.boundingBox()
   await page.mouse.move(bounds.x+bounds.width/2,bounds.y+bounds.height/2)
   await page.mouse.down()
   await page.keyboard.press('KeyP')
   await page.mouse.up()
   assert(await start.isVisible(),name+' resumed on delayed release')
   await key.tap()
   assert(!await start.isVisible(),name+' ignored a new tap')
   await page.keyboard.press('KeyP')
   await start.tap()
   await page.evaluate(()=>window.dispatchEvent(new Event('blur')))
   await start.waitFor()
   if(name==='rally'){
    await page.evaluate(async()=>{
     const buttons=Array.from({length:17},()=>({pressed:false,value:0,touched:false}))
     const pad={index:0,mapping:'standard',connected:true,id:'Arcade controller',axes:[0,0,0,0],buttons}
     Object.defineProperty(navigator,'getGamepads',{configurable:true,value:()=>pad.connected?[pad]:[]})
     const frame=()=>new Promise(requestAnimationFrame)
     window.dispatchEvent(Object.assign(new Event('gamepadconnected'),{gamepad:pad}))
     window.dispatchEvent(new Event('focus'))
     await frame();await frame()
     buttons[9].pressed=true;buttons[9].value=1
     await frame();await frame()
     buttons[9].pressed=false;buttons[9].value=0
     await frame()
     window.disconnectPad=()=>{pad.connected=false}
    })
    await start.waitFor({state:'hidden',timeout:4000})
    await page.evaluate(()=>window.disconnectPad())
    await start.waitFor({timeout:4000})
    console.log('PASS · virtual controller start and disconnect pause')
   }
   await modal.locator('.arc-reset').tap()
  }
  for(const [width,height] of [[320,568],[844,390],[1280,790]]){
   await page.setViewportSize({width,height})
   const size=await modal.evaluate(d=>{
    const f=d.querySelector('.arc-field').getBoundingClientRect()
    return [f.width,f.height,d.scrollWidth-d.clientWidth]
   })
   assert(size[0]>180&&size[1]>142&&size[2]<3,name+' '+width+' '+size)
  }
  await back.tap()
 }
 await page.keyboard.press('Escape')
 await modal.waitFor({state:'hidden'})
 await page.locator('#arcadeFile:focus').waitFor()
 await page.setViewportSize({width:980,height:740})
 await page.locator('#retro .shortcuts [data-command=note]').tap()
 const pane=page.locator('#retro .retroWindow')
 const [x,moved,stale,recovered]=await pane.evaluate(async panel=>{
  const bar=panel.querySelector('header'),r=bar.getBoundingClientRect()
  const send=(type,id,dx,target=bar)=>target.dispatchEvent(new PointerEvent(type,{bubbles:true,pointerType:'touch',pointerId:id,buttons:type==='pointerup'?0:1,clientX:r.left+r.width*.5+dx,clientY:r.top+10}))
  const position=()=>panel.offsetLeft
  const first=position()
  try{
   bar.setPointerCapture=()=>{}
   send('pointerdown',51,0);send('pointermove',51,36);send('pointerup',51,36,document.body)
   const moved=position()
   send('pointermove',51,-36)
   const stale=position()
   bar.setPointerCapture=()=>{throw new DOMException('No capture','NotFoundError')}
   send('pointerdown',52,0);send('pointermove',52,-36,document.body);send('pointerup',52,-36,document.body)
   return [first,moved,stale,position()]
  }finally{delete bar.setPointerCapture}
 })
 assert.deepEqual([moved,stale,recovered],[x+36,x+36,x])
 await page.keyboard.press('Escape')
 await pane.waitFor({state:'hidden'})
 await page.setViewportSize({width:390,height:844})
 console.log('PASS · notepad release outside and drag without capture')
 await page.locator('#resumeFile').tap()
 await page.locator('#macCV[open]').waitFor()
 assert.deepEqual(issues,[])
 console.log('PASS ·',engine.name(),locale,'desktop icon, deferred load, four games, pause, compact screens and CV after closing')
}finally{await browser.close()}
