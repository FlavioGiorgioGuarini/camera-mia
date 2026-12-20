import assert from 'node:assert/strict'
import {existsSync,readdirSync} from 'node:fs'
import {fixture} from './recurrence-dev.mjs'
import {journal,encounterEvent,resumeJourney} from '../src/lib/crossing/journey.ts'

// Only this isolated Playwright context sees fixtures and the test renderer.
// Exercise the same bundle, loader, models and shaders as the published dive.
export async function rejoin(browser,site,mobile){
 const page=await browser.newPage({serviceWorkers:'block',viewport:mobile?{width:390,height:844}:{width:980,height:720}})
 try{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.on('console',m=>{if(/GL_INVALID|WebGL: INVALID|Shader Error|context lost|VALIDATE_STATUS/i.test(m.text()))errors.push(m.text().slice(0,250))})
  const base=new URL('../',site)
  const files=readdirSync('dist/_astro').filter(f=>/^abyss\.[\w-]{8}\.js$/.test(f)&&!existsSync('public/_astro/'+f))
  assert.equal(files.length,1)
  await page.route('**/cm-dive-qa',route=>route.fulfill({contentType:'text/html',body:'<!doctype html><html lang="it"><body></body></html>'}))
  for(const file of ['three.module.js','three.core.js']){
   await page.route('**/cm-qa/'+file,r=>r.fulfill({path:'node_modules/three/build/'+file,contentType:'text/javascript'}))
  }
  await page.goto(new URL('cm-dive-qa',base).href)
  const visits=[]
  for(const stage of [1,2,3]){
   const entries=fixture(8,2,{area:'store',food:3})
   const previous=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
   try{
    Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>entries[k]??null,setItem:(k,v)=>entries[k]=v}})
    const v=resumeJourney()
    for(let i=0;i<stage;i++)assert(encounterEvent(v,'fishing:0',i))
    visits.push(entries[journal])
   }finally{if(previous)Object.defineProperty(globalThis,'localStorage',previous);else delete globalThis.localStorage}
  }
  const clips=await page.evaluate(async({src,visits,journal,mobile})=>{
   const {WebGLRenderer}=await import('./cm-qa/three.module.js')
   const {dive}=await import(src)
   const r=new WebGLRenderer({preserveDrawingBuffer:true})
   r.setSize(mobile?148:296,mobile?312:166)
   const gl=r.getContext(),buffer=new Uint8Array(gl.drawingBufferWidth*gl.drawingBufferHeight*4)
   const results=[]
   for(const state of visits){
    const ac=new AbortController(),keys=new Set()
    let tracks=0
    const battle=await dive(ac.signal,mobile,mobile,{follow(){},sound(){},pause(){},transform(){tracks++}})
    localStorage.setItem(journal,state)
    document.body.append(battle.ui);battle.open(()=>{})
    // Step time normally and draw only sample frames on software WebGL.
    let sample=false
    const viewer={render(s,c){if(sample)r.render(s,c)}}
    const step=(draw=false)=>{sample=draw;battle.render(viewer,innerWidth/innerHeight,1/30,keys)}
    step()
    const title=battle.ui.querySelector('.ab-hint').textContent
    if(battle.ui.dataset.phase!=='intro'||!battle.ui.querySelector('.ab-status button').hidden)throw Error('Missing reveal')
    for(let i=0;i<55;i++)step()
    step(true)
    battle.cancel();step()
    if(battle.ui.dataset.phase!=='pause')throw Error('Pause')
    battle.confirm()
    for(let i=0;i<62;i++)step()
    step(true)
    const name=battle.ui.querySelector('.ab-scope span').textContent
    gl.readPixels(0,0,gl.drawingBufferWidth,gl.drawingBufferHeight,gl.RGBA,gl.UNSIGNED_BYTE,buffer)
    let lit=0
    for(let i=0;i<buffer.length;i+=4)if(Math.max(buffer[i],buffer[i+1],buffer[i+2])>52)lit++
    results.push({title,name,tracks,lit,phase:battle.ui.dataset.phase,same:state===localStorage.getItem(journal),error:gl.getError()})
    ac.abort();battle.ui.remove()
   }
   r.dispose()
   return results
  },{src:new URL('_astro/'+files[0],base).href,visits,journal,mobile})
  assert.deepEqual(errors,[])
  assert.deepEqual(clips.map(c=>c.title),['Nautilus','Charybdis','Thalassa'])
  for(const c of clips)assert(c.title===c.name&&c.tracks===1&&c.lit>80&&c.phase==='fight'&&c.same&&!c.error,JSON.stringify(c))
  console.log('PASS · Reaper re-entry, three real WebGL forms, pause, untouched ledger and one music request per form',clips.map(c=>c.lit))
 }finally{await page.close()}
}
