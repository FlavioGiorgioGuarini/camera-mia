import assert from 'node:assert/strict'
import {chromium,webkit} from 'playwright'
import {slot} from '../src/lib/crossing/chapters.ts'
import {trials,thresholds,hunts} from '../src/lib/crossing/cinema-duel.ts'
import {doorZ} from '../src/lib/crossing/cinema-camera.ts'

const site=process.argv[2]||'http://127.0.0.1:4321/camera-mia/'
const still=process.env.IX_ENGINE==='webkit',engine=still?webkit:chromium
const browser=await engine.launch({executablePath:still?undefined:process.env.CHROMIUM_PATH})
const dir=process.env.CM_FRAME_DIR
const problems=[],requests=new Set()
try{
 const sample=!!process.env.CM_GALLERY
 const mobile=still||!sample||!!process.env.CM_PORTRAIT
 const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block',reducedMotion:still?'reduce':'no-preference',
  isMobile:mobile,hasTouch:true,viewport:mobile?{width:390,height:844}:{width:1100,height:670}})
 page.setDefaultTimeout(36000)
 page.on('response',response=>{
  const path=new URL(response.url()).pathname
  if(!/cine-xvii|cinema-shotgun/.test(path))return
  if(response.ok())requests.add(path.split('/').pop())
  else problems.push(path+' '+response.status())
 })
 page.on('pageerror',e=>problems.push(e.message))
 page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|VALIDATE_STATUS/i.test(m.text()))problems.push(m.text().slice(0,200))})
 const photo=async name=>{
  if(dir)await page.screenshot({path:dir+'/duel-'+engine.name()+'-'+name+'.jpg',type:'jpeg',quality:92})
 }
 const ids=sample?process.env.CM_GALLERY.split(',').map(Number):[0]
 await page.addInitScript(({slot,mobile,z})=>{
  window.album=[]
  window.takeoff={files:[],music:0,roars:0}
  const fetch=window.fetch
  window.fetch=function(url,...args){
   const path=String(url?.url??url)
   if(path.includes('/crossing/flight/')){
    window.takeoff.files.push([path.split('/').pop(),JSON.parse(localStorage.getItem(slot)).chapter])
   }
   return fetch.call(this,url,...args)
  }
  const start=AudioBufferSourceNode.prototype.start
  AudioBufferSourceNode.prototype.start=function(...args){
   if(this.loop&&this.loopEnd>30&&this.loopEnd<40)window.album.push(this.loopEnd)
   if(this.loop&&this.loopEnd===200.5)window.takeoff.music++
   if(Math.abs(this.buffer?.duration-8.32)<.02)window.takeoff.roars++
   return start.apply(this,args)
  }
  Object.defineProperty(navigator,'connection',{value:{saveData:true}})
  localStorage.setItem('cm.graphics.1',mobile?'low':'cinematic')
  if(!localStorage.getItem(slot))localStorage.setItem(slot,JSON.stringify({chapter:3,data:{cinema:1,z,seen:[5,9],voices:[]}}))
 },{slot,mobile,z:doorZ(0)})
 const retry=new URL('it/?cm-retry=1#domain-3',site).href
 async function boot(){
  if(page.url()===retry)await page.reload({waitUntil:'domcontentloaded'})
  else await page.goto(retry,{waitUntil:'domcontentloaded'})
  await page.locator('#card[open] .primary').click()
 }
 const saved=()=>page.evaluate(slot=>JSON.parse(localStorage.getItem(slot)).data,slot)
 // Short strike frames require frame polling. Selector backoff can outlast the strike.
 const beat=s=>page.waitForFunction(s=>document.querySelector('.cr-ui')?.dataset.beat===s,s)
 const button=n=>page.locator('.cr-choices button').nth(n)
 const use=page.locator('.cr-use.cr-live')
 const check=async()=>{
  const sizes=await page.locator('.cr-choices button').evaluateAll(buttons=>buttons.map(b=>{
   const r=b.getBoundingClientRect()
   return r.left>=0&&r.right<=innerWidth+.5&&r.bottom<=innerHeight+.5&&r.height>=42
  }))
  assert.deepEqual(sizes,[true,true,true])
 }
 await boot()
 await use.filter({hasText:'Entra'}).waitFor()
 await photo('usher')
 if(sample){
  for(const id of ids){
   const boss=id>=17,cleared=boss?thresholds[id-17]:id
   const defeated=boss?id-17:thresholds.filter(n=>n<=id).length
   const z=doorZ(boss?cleared-1:id)
   const seen=Array.from({length:cleared},(_,i)=>i)
   await page.evaluate(({slot,data})=>localStorage.setItem(slot,JSON.stringify({chapter:3,data})),
    {slot,data:{cinema:1,z,seen,cleared,defeated,duel:{room:id,round:0}}})
   await boot()
   await beat('intro')
   if((boss||id%4===0)&&!still){await page.waitForTimeout(1020);await photo('intro-'+id)}
   await beat('wind')
   await check()
   await photo('boss-'+id)
   const title=boss?'Controllore':trials[id][0]
   assert((await page.locator('.cr-objective').textContent()).includes(title))
   await page.waitForFunction(()=>window.album.length>0)
   assert(requests.has(String(id+1).padStart(2,'0')+'.mp3'))
   assert(requests.has('cinema-shotgun.glb'))
   assert.deepEqual(problems,[])
   console.log('Frame',id,title,await page.evaluate(()=>window.album.at(-1)))
   if(boss&&process.env.CM_ATTACK){
    const target=()=>page.locator('.cr-ui').getAttribute('data-target')
    const aim=async fraction=>page.waitForFunction(fraction=>{
     const ui=document.querySelector('.cr-ui')
     return ui?.dataset.beat==='wind'&&Number(ui.style.getPropertyValue('--window'))<1-fraction
    },fraction)
    const defend=async()=>{
     await beat('wind')
     const side=Number(await target())
     assert(side>=1&&side<=3)
     await button(side-1).tap()
     await beat('strike')
     assert.equal(await page.locator('.cr-detail').textContent(),'✓')
     return side
    }
    const first=await target()
    await aim(.56)
    await photo('draw-'+id)
    await beat('miss')
    await page.waitForTimeout(330)
    await photo('miss-'+id)
    const reply=await defend()
    assert.equal(reply,id===17?Number(first):4-Number(first))
    if(id===20){
     await aim(.45)
     await photo('wheel')
    }
    if(hunts[id-17][1][0].length>1)await defend()
    await beat('open')
    await button(1).tap()
    await beat('cut')
    assert.deepEqual((await saved()).duel,{room:id,round:1})
    assert.deepEqual(problems,[])
    console.log('PASS · gesture, wound, retry, seal',id)
   }
  }
 }else{
  await use.tap()
  await page.locator('.cr-screening').waitFor()
  assert.equal(await page.getByText('Sfida',{exact:true}).count(),0)
  await beat('intro')
  assert.deepEqual((await saved()).duel,{room:0,round:0})
  await beat('wind')
  await check()
  await photo('wind')
  assert.equal(await page.locator('.cr-ui').getAttribute('data-target'),'1')
  await page.waitForFunction(()=>window.album.length>0)
  // An unopposed attack costs health, never a free stamp.
  await beat('miss')
  assert(!(await page.locator('.cr-hp').innerText()).includes('1200'))
  assert.deepEqual((await saved()).seen,[5,9])
  await beat('wind')
  await page.keyboard.press('KeyP')
  await page.locator('[data-scene="pause"] .cr-main').click()
  if(still)await button(0).tap()
  else await page.keyboard.press('ArrowLeft')
  await beat('open')
  await photo('counter')
  await button(1).tap()
  await page.waitForFunction(slot=>JSON.parse(localStorage.getItem(slot)).data.duel?.round===1,slot)
  await boot()
  await beat('wind')
  if(still)await button(2).tap()
  else await page.keyboard.press('KeyD')
  await beat('open')
  await page.keyboard.press('KeyE')
  await page.waitForFunction(slot=>JSON.parse(localStorage.getItem(slot)).data.seen?.includes(0),slot)
  assert.deepEqual((await saved()).seen,[5,9,0])
  assert.equal((await saved()).duel,undefined)
  await use.filter({hasText:'Torna'}).waitFor()
  assert.equal((await saved()).cleared,1)
  await photo('won')
  assert(requests.has('01.mp3')&&requests.has('cinema-shotgun.glb'))
  await use.tap()
  await page.locator('.cr-objective').filter({hasText:'Timbri'}).waitFor()
  assert.deepEqual((await saved()).seen,[5,9,0])
  assert.deepEqual(problems,[])
  // A reload between the last seal and the lobby cannot miss a gate.
  const cleared=17,defeated=3,z=doorZ(16)
  await page.evaluate(({slot,data})=>localStorage.setItem(slot,JSON.stringify({chapter:3,data})),
    {slot,data:{cinema:1,z,seen:trials.map((_,i)=>i),cleared,defeated,duel:{room:20,round:5}}})
  await boot()
  // Set up before the first telegraph. During a chain send one real
  // touch per cue without extra locator or screenshot waits. Judge the
  // resolved strike, including a parry on the last rendered frame.
  await beat('ready')
  const rail=await page.evaluate(()=>{
   const ui=document.querySelector('.cr-ui')
   window.strikes=[]
   window.contacts=[]
   ui.addEventListener('pointerdown',e=>window.contacts.push([ui.dataset.beat,e.target.textContent]),true)
   let target
   new MutationObserver(()=>{
    if(ui.dataset.beat==='wind')target=ui.dataset.target
    if(ui.dataset.beat==='strike')window.strikes.push([target,ui.querySelector('.cr-detail').textContent])
   }).observe(ui,{attributes:true,attributeFilter:['data-beat']})
   return [...ui.querySelectorAll('.cr-choices button')].map(b=>{
    const r=b.getBoundingClientRect()
    if(!r.width||!r.height)throw Error('Invisible combat control')
    return [r.left+r.width/2,r.top+r.height/2]
   })
  })
  assert.equal(rail.length,3)
  const expected=[]
  for(const [index,key] of [...hunts[3][1].at(-1)].entries()){
   await beat('wind')
   const i=await page.evaluate(()=>Number(document.querySelector('.cr-ui').dataset.target)-1)
   // The final claws react to the timing of the previous dodge.
   if(index<2)assert.equal(i,'LPR'.indexOf(key))
   else assert(i===0||i===2)
   expected.push([String(1+i),'✓'])
   await page.touchscreen.tap(...rail[i])
   await beat('strike')
   const outcome=await page.evaluate(()=>[window.strikes,window.contacts])
   assert.deepEqual(outcome[0],expected,JSON.stringify(outcome))
  }
  await beat('open')
  await photo('last')
  await page.touchscreen.tap(...rail[1])
  assert.match(await page.locator('.cr-objective').innerText(),/Controllore.*IV/i)
  await page.waitForFunction(slot=>JSON.parse(localStorage.getItem(slot)).data.defeated===4,slot)
  assert.equal((await saved()).duel,undefined)
  assert(requests.has('21.mp3'))
  assert.deepEqual(problems,[])
  console.log('PASS · CINE duel, damage, pause, counter, reload, stamp and return',engine.name())
  // Hold a rig through the cut so a fast connection cannot hide an
  // early start, two consumers requesting the same bytes or a stale save.
  const hold=Promise.withResolvers()
  await page.route('**/crossing/flight/godzilla.glb',async route=>{
   await hold.promise
   await route.continue()
  })
  await page.keyboard.down('KeyW')
  try{await use.filter({hasText:'Esci'}).waitFor()}
  finally{await page.keyboard.up('KeyW')}
  assert.deepEqual(await page.evaluate(()=>window.takeoff.files),[])
  await use.tap()
  await page.waitForFunction(slot=>JSON.parse(localStorage.getItem(slot)).chapter===4,slot)
  await page.waitForFunction(()=>window.takeoff.files.length>=4)
  const before=await page.evaluate(()=>window.takeoff)
  assert.equal(before.music+before.roars,0)
  assert(await page.locator('.cr-ui').isHidden())
  hold.resolve()
  await page.waitForFunction(()=>window.takeoff.roars>0)
  const launch=await page.evaluate(()=>window.takeoff)
  console.log('III → IV',engine.name(),launch)
  assert(launch.files.every(([,chapter])=>chapter===3),'flight transfers must start on the cinema exit')
  assert.equal(launch.music,1)
  assert.equal(launch.roars,1)
  assert.deepEqual(launch.files.map(([name])=>name).sort(),['godzilla.glb','liberty.glb','prison-song.mp3','roar.wav'])
  assert.match(await page.locator('.cr-objective').innerText(),/New York/)
  assert.equal(await page.locator('.cr-caption').textContent(),'')
  assert.equal(await page.locator('.cr-seals,.cr-ui[data-duel]').count(),0)
  await photo('takeoff')
  const pad=await page.locator('.cr-pad.cr-left').boundingBox()
  assert(pad&&pad.width>=44&&pad.height>=44)
  const x=pad.x+.83*pad.width,y=pad.y+.5*pad.height
  const input=still?null:await page.context().newCDPSession(page)
  if(input)await input.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]})
  else{await page.mouse.move(x,y);await page.mouse.down()}
  try{
   await page.waitForFunction(()=>document.querySelector('.cr-detail')?.textContent.includes('✓'))
   await page.waitForFunction(()=>document.querySelector('.cr-objective')?.textContent.includes('2 / 5'),undefined,{timeout:80000})
   assert.match(await page.locator('.cr-hp').innerText(),/1200/)
  }finally{
   if(input)await input.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})
   else await page.mouse.up()
  }
  assert.deepEqual(problems,[])
  console.log('PASS · gate IV → flight, held rig, save, music, roar and first ring',engine.name())
 }
}catch(error){
 console.error(problems.slice(0,3))
 throw error
}finally{await browser.close()}
