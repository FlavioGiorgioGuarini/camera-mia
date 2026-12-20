import assert from 'node:assert/strict'
import {join} from 'node:path'

export async function fight(page,id,touch){
 const ui=page.locator('.cr-ui:not([hidden])')
 const key=String(id+1),forms=new Set(),seen=new Set()
 const gallery=process.env.CM_FRAME_DIR
 await ui.locator('.ix-bout').waitFor()
 const capture=async(tag)=>{
  if(!gallery||seen.has(tag))return
  seen.add(tag)
  await page.screenshot({path:join(gallery,(touch?'webkit':'chrome')+'-'+tag+'.jpg'),quality:83})
 }
 if(id===7&&gallery){
  await page.waitForTimeout(1860);await capture('collapse')
 }
 const until=Date.now()+140000
 let hit=0,last=''
 while(Date.now()<until){
  const [boss,step,need,phase]=await ui.evaluate(el=>[el.dataset.warden,el.dataset.beat,Number(el.dataset.need),el.dataset.form])
  if(!boss)break
  assert.equal(boss,key)
  if(phase)forms.add(phase)
  if(step!==last){
   if(step==='wind'||step==='strike'){
    const n=step==='strike'?1:need+1
    if(step==='strike')hit++
    if(touch)await ui.locator('.cr-choices button').nth(n).tap({timeout:2000})
    else await page.keyboard.press(['KeyA','KeyE','KeyD'][n])
    if(step==='wind')await capture('warden-'+key+'-'+phase)
   }else if(step==='rewind'){
    assert.equal(await ui.getAttribute('data-meridian'),'ready')
    await capture('reset')
    if(gallery){await page.waitForTimeout(4700);await capture('orbits')}
   }else if(step==='fall'&&id===7&&gallery){
    await page.waitForTimeout(2620);await capture('burst')
   }
   last=step
  }
  await page.waitForTimeout(56)
 }
 assert.equal(await ui.getAttribute('data-warden'),null)
 assert.equal(forms.size,id===7?3:1)
 assert(hit>=(id===7?9:3))
 const s=await page.evaluate(()=>JSON.parse(localStorage.getItem('cm.crossing.1')).data)
 assert.equal(s.wardens,id+1)
 console.log('PASS · guardian',key,'forms',forms.size,'hits',hit)
}
