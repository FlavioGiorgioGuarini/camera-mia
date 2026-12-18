import {catalog} from './awards-game'
import {awardWords} from './awards-words'
import {controls,medalSound} from './audio'

const colors=['#81edc2','#79e5df','#70c1ff','#d298ff','#ffd174','#ff9fc6','#a0fff8','#fff1d8']
const cup='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9H6c0 8 3 12 9 12m13-12h6c0 8-3 12-9 12M20 26v6m-7 2h14"/><path d="M11 6h18c0 12-3 20-9 20s-9-8-9-20Z" fill="currentColor"/><path d="m20 10 1.7 3.5 3.8.6-2.8 2.7.7 3.8L20 18.8l-3.4 1.8.7-3.8-2.8-2.7 3.8-.6Z" fill="#101620" stroke="none"/></svg>'

// A manual popover lives above whichever dialog is currently playing. It
// never takes focus or consumes Escape. Only a fresh unlock emits cm:trophy.
export function medalAlerts(lang:string,reduced:()=>boolean){
 const queue:{id:number;audible:boolean}[]=[],seen=new Set<number>()
 let current:HTMLElement|undefined,words:ReturnType<typeof awardWords>|undefined
 const lifetime=3650
 let timer:number|undefined,deadline=0,remaining=0
 const timeLeft=()=>timer===undefined?remaining:Math.max(0,deadline-performance.now())
 let concert=false
 const host=()=>document.activeElement?.closest('dialog[open]')??
  document.querySelector('#game[open]')??document.querySelector('#visit[open]')??document.body
 // The inspector can move to the right of the room on wide screens.
 // Leave its close button visible, including when a queued alert changes host.
 function clearDismiss(){
  if(!current)return
  current.style.removeProperty('top')
  const close=current.parentElement?.querySelector(':scope > .dismiss')
  if(!close)return
  const b=close.getBoundingClientRect()
  const top=parseFloat(getComputedStyle(current).top)
  const right=innerWidth-parseFloat(getComputedStyle(current).right)
  if(b.left<right&&b.right>right-current.offsetWidth&&b.top<top+current.offsetHeight&&b.bottom>top){
   current.style.top=(b.bottom+6)+'px'
  }
 }
 const size=new ResizeObserver(clearDismiss)
 // A loader may replace its own children without closing its dialog.
 const children=new MutationObserver(()=>{if(current&&!current.isConnected)place()})
 function place(){
  if(!current)return
  const owner=host()
  if(current.parentNode!==owner){
   size.disconnect();children.disconnect()
   // Reparenting restarts CSS animations. Seek all three to the toast's
   // active age, excluding time spent hidden or listening to the concert.
   current.style.setProperty('--medal-delay',(timeLeft()-lifetime)+'ms')
   owner.append(current)
   size.observe(owner)
   children.observe(owner,{childList:true})
  }
  if(current.showPopover&&!current.matches(':popover-open'))current.showPopover()
  clearDismiss()
 }
 const observe=new MutationObserver(place)
 function arm(){
  if(timer!==undefined)return
  deadline=performance.now()+remaining
  timer=window.setTimeout(()=>{
   timer=undefined
   observe.disconnect();children.disconnect();size.disconnect()
   current?.remove();current=undefined
   next()
  },remaining)
 }
 function next(){
  if(current||!queue.length||document.hidden||concert)return
  const {id,audible}=queue.shift()!,{chapter,rarity}=catalog[id]
  const copy=words??=awardWords(lang)
  current=document.createElement('output')
  current.className='medal-alert'
  current.dataset.trophy=String(id)
  if(reduced())current.classList.add('still')
  current.setAttribute('role','status')
  current.setAttribute('aria-live','polite')
  current.setAttribute('aria-atomic','true')
  current.style.setProperty('--medal',colors[rarity])
  if(typeof current.showPopover==='function')current.popover='manual'
  const icon=document.createElement('span'),label=document.createElement('span')
  icon.className='medal-icon';icon.innerHTML=cup
  const meta=document.createElement('span'),name=document.createElement('strong')
  meta.textContent=copy.earned+'  ·  '+copy.rarity[rarity]
  name.textContent=copy.names[id]
  label.append(meta,name)
  current.append(icon,label)
  remaining=lifetime
  place()
  observe.observe(document.body,{subtree:true,attributes:true,attributeFilter:['open']})
  arm()
  if(audible)medalSound(id,rarity,chapter)
 }
 window.addEventListener('cm:trophy',event=>{
  const id=(event as CustomEvent<number>).detail
  if(!Number.isInteger(id)||!catalog[id]||catalog[id].future||seen.has(id))return
  seen.add(id);queue.push({id,audible:controls.fx>0});next()
 })
 // Preserve a running toast through the uninterrupted 15-second performance.
 // New unlocks wait in the queue, including their sound, until the cut ends.
 function hold(){
  if(!current){next();return}
  const held=document.hidden||concert
  current.classList.toggle('held',held)
  current.style.visibility=concert?'hidden':''
  if(!held){arm();return}
  if(timer===undefined)return
  remaining=timeLeft()
  window.clearTimeout(timer);timer=undefined
 }
 document.addEventListener('visibilitychange',hold)
 window.addEventListener('cm:concert',event=>{
  concert=(event as CustomEvent<boolean>).detail
  hold()
 })
 // Restoring a different mix on exit must not unmute pending awards.
 return ()=>{for(const pending of queue)pending.audible=false}
}
