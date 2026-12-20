// Dev only. Run at project root with scripts/cm exec node scripts/recurrence-lab.mjs cinema:0 1 1
// Positive stage numbers count the forms AFTER the original fight. Zero starts the original finish.
import assert from 'node:assert/strict'
import {fixture} from './recurrence-dev.mjs'
import {journal,archive,bosses,encounterEvent,resumeJourney} from '../src/lib/crossing/journey.ts'
import {encounters,thresholds,route} from '../src/lib/crossing/cinema-duel.ts'
import {doorZ} from '../src/lib/crossing/cinema-camera.ts'
import {gates} from '../src/lib/crossing/theatre-trial.ts'
import {encounter} from '../src/lib/abyss-round.ts'
import {recital} from '../src/lib/crossing/recitals.ts'
const all=[...Object.values(bosses).flat(),'fishing:0']
function state(key,cycle,n){
 assert(all.includes(key))
 assert(Number.isSafeInteger(cycle)&&cycle>=0)
 assert(Number.isInteger(n)&&n>=0&&n<=(cycle?3:0))
 const [kind,ids]=key.split(':'),id=Number(ids)
 const chapter=Number(Object.keys(bosses).find(i=>bosses[i].includes(key))||0)
 if(!chapter){
  const dive=encounter(false,cycle,n)
  assert.equal(dive.data.form,n)
  dive.skip()
  return {dive}
 }
 let data
 const extra=n-1
 const first=m=>Array.from({length:m},(_,i)=>i)
 if(kind==='cinema'||kind==='usher'){
  const usher=kind==='usher',room=usher?20:id
  const cleared=usher?17:id,defeated=usher?3:thresholds.filter(t=>t<=id).length
  data={cinema:1,seen:first(cleared),cleared,defeated,voices:[],z:doorZ(usher?16:id),
   duel:{room,round:encounters[room][1].length+extra}}
  assert.deepEqual(route(data),{cleared,defeated,due:usher})
 }else if(kind==='forest')data={mask:127,stage:'verge',seen:true,evolution:extra}
 else if(kind==='rome')data={area:'vault',count:12,chase:true,meters:0,hp:1200,evolution:extra}
 else if(kind==='flight')data={phase:n?n+3:2}
 else if(kind==='theatre')data={v:1,phase:id===7?'resolve':'search',wardens:id,found:first(gates[id]).map(i=>i+1),remaining:550000,activeGuardian:{id,phase:(id===7?3:1)+extra}}
 else throw Error('Unsupported script for '+key)
 const entries=fixture(cycle,chapter,data,bosses[chapter].slice(0,bosses[chapter].indexOf(key)))
 const original=Object.getOwnPropertyDescriptor(globalThis,'localStorage')
 try{
  Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:k=>entries[k]??null,setItem:(k,v)=>entries[k]=v}})
  const v=resumeJourney()
  for(let f=0;f<extra;f++)assert(encounterEvent(v,key,f))
  assert.deepEqual(v.data,data)
  assert.equal(v.cycle,cycle)
  assert(!archive().run.victories.includes(key))
 }finally{if(original)Object.defineProperty(globalThis,'localStorage',original);else delete globalThis.localStorage}
 return {chapter,entries}
}
const [key,count='1',form='1',port='4321']=process.argv.slice(2)
if(!key||key==='matrix'){
 let nodes=0
 for(const cycle of [0,1,7,8,9])for(const boss of all){
  if(!cycle)assert.throws(()=>state(boss,cycle,1))
  assert.throws(()=>state(boss,cycle,4))
  for(let n=0;n<=(cycle?3:0);n++){state(boss,cycle,n);nodes++}
 }
 console.log('PASS',nodes,'isolated starts, 30 opponents. NG extensions refused.')
}else{
 const {dive,entries,chapter}=state(key,Number(count),Number(form))
 if(dive){
  for(let i=0;i<32&&dive.status()==='fight';i++)dive.strike(true)
  console.log(key,'after strike sequence',dive.status(),dive.data.form)
 }else{
  assert(/^\d{2,5}$/.test(port)&&+port<=65535)
  const {chromium,webkit}=await import('playwright')
  const browser=await (process.env.IX_ENGINE==='webkit'?webkit:chromium).launch({headless:!process.env.CM_MANUAL})
  try{
   const page=await browser.newPage({locale:'it-IT',serviceWorkers:'block'})
   const errors=[]
   page.on('pageerror',err=>errors.push(err.message))
   const url=new URL('http://127.0.0.1:'+port+'/camera-mia/it/?cm-retry=1#domain-'+chapter)
   await page.addInitScript(({entries,origin})=>{
    if(window!==window.top||location.origin!==origin||sessionStorage.hasProbe)return
    for(const [k,v] of Object.entries(entries))localStorage.setItem(k,v)
    localStorage.setItem('cm.graphics.1','low')
    sessionStorage.hasProbe='1'
   },{entries,origin:url.origin})
   await page.goto(url.href,{waitUntil:'domcontentloaded'})
   await page.locator('#card[open] .primary').click()
   await page.locator('.cr-ui:not([hidden])').waitFor({timeout:60000})
   if(+form)await page.waitForFunction(([k,id])=>JSON.parse(localStorage[k].split('|').slice(1).join('|')).run.forms.includes(id),[journal,key+':'+(+form-1)],{timeout:30000})
   if(+form&&chapter!==4){
    const title=recital(key,+form-1)
    const ui=page.locator('.cr-ui:not([hidden])')
    await ui.getByText(title,{exact:false}).first().waitFor({timeout:8000})
    for(let i=+form;i<3;i++)assert(!(await ui.innerText()).includes(recital(key,i)))
    if(chapter===9)assert(!(await ui.locator('.ix-bout header small').isVisible()))
   }
   console.log('Started',key,count,form)
   assert.deepEqual(errors,[])
   if(process.env.CM_MANUAL)await page.waitForEvent('close',{timeout:240000})
  }finally{await browser.close()}
 }
}
