import {catalog} from './awards-game'
import {awardWords} from './awards-words'
import {controls,medalSound} from './audio'

const colors=['#81edc2','#79e5df','#70c1ff','#d298ff','#ffd174','#ff9fc6','#a0fff8','#fff1d8']
const cup='<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 9H6c0 8 3 12 9 12m13-12h6c0 8-3 12-9 12M20 26v6m-7 2h14"/><path d="M11 6h18c0 12-3 20-9 20s-9-8-9-20Z" fill="currentColor"/><path d="m20 10 1.7 3.5 3.8.6-2.8 2.7.7 3.8L20 18.8l-3.4 1.8.7-3.8-2.8-2.7 3.8-.6Z" fill="#101620" stroke="none"/></svg>'

// Small line drawings of the same reliefs as the collectible medals.
const symbols:Record<string,string>={
 'abyss.dive':'M4 10q4-5 8 0t8 0t8 0t8 0M20 6v20a7 7 0 0 1-14 0v-6l5 4M28 17v16m-5-5 5 5 5-5',
 'abyss.hit':'M20 6a14 14 0 1 1-.1 0ZM20 2v9m0 18v9M2 20h9m18 0h9M23 20a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
 'abyss.win':'M4 8l16 6L36 8l-3 15-6-4-7 14-7-14-6 4ZM15 19h10M4 35 36 3',
 'abyss.clean':'M20 4 5 10q0 19 15 26Q35 29 35 10ZM12 19l6 6 10-11',
 garage:'M4 33V17l10-6v6l10-6v6l4-1V5h6v28ZM10 24h1m6 0h1m6 0h1',
 explode:'M3 12l17-8 17 8-17 8ZM3 20l17 8 17-8M3 28l17 8 17-8',
 twingo:'M24 3 8 23h10l-2 14 16-21H22Z M4 10h8M28 30h8',
 gnlc:'M5 26V18a15 15 0 0 1 30 0v8M5 21h7v12H5zM35 21h-7v12h7zM17 18v7m6-11v11',
 escape:'M3 10 37 4M22 13a5 5 0 1 1-10 0 5 5 0 1 1 10 0ZM17 18l3 9m-10 2 20-4M14 30l1 5 12-2-1-5',
 skyfall:'M31 4 9 19a8 8 0 1 0 12 11L36 9M24 18l11-12M10 26a4 4 0 1 0 8 0 4 4 0 1 0-8 0',
 hourglass:'M7 4h26M7 36h26M10 4v7l10 9 10-9V4M10 36v-7l10-9 10 9v7M14 32l6-4 6 4M15 10h10',
 seventh:'M20 3C6 3 12 22 20 22S34 3 20 3ZM4 36l2-8 7-5 7 11 7-11 7 5 2 8M18 25h4l-2 4z',
 maw:'M4 13Q20-3 36 13L30 24l-3-13-7 6-7-6-3 13ZM6 28l7 2 3-7 4 6 4-6 3 7 7-2Q20 42 6 28Z',
 encore:'M6 5h8l-2 14a8 8 0 0 0 16 0L26 5h8l2 14a16 16 0 0 1-32 0ZM9 13h.1M8 22h.1M31 13h.1M32 22h.1M20 31h.1M20 9l3 5-3 5-3-5Z'
}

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
 // Keep notifications clear of hatches, the current task and its hint.
 // Measure the resting box, not the animated translation on entry.
 // Navigation is a sibling of the HUD, and its audio retry is absolutely positioned.
 const avoid=':scope > .dismiss, .cr-nav, .cr-nav .cr-retry-audio, .cr-ui :is(.cr-header,.cr-objective,.cr-detail,.cr-caption,.cr-actions,.ix-clock,.rm-panel)'
 function placeBelowHud(){
  if(!current)return
  current.style.removeProperty('top')
  const owner=current.parentElement
  if(!owner)return
  const style=getComputedStyle(current)
  const right=innerWidth-parseFloat(style.right),left=right-current.offsetWidth
  const top=parseFloat(style.top),height=current.offsetHeight
  const blocks=Array.from(owner.querySelectorAll(avoid),e=>e.getBoundingClientRect())
   .filter(b=>b.height>0&&b.width>0&&b.left<right+4&&b.right>left-4)
   .sort((a,b)=>a.top-b.top)
  let y=top
  for(const b of blocks){
   if(b.top>=y+height+6)break
   y=Math.max(y,Math.ceil(b.bottom+6))
  }
  if(y!==top&&y+height<=innerHeight-4)current.style.top=y+'px'
 }
 const size=new ResizeObserver(placeBelowHud)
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
   size.observe(current)
   owner.querySelectorAll?.(avoid).forEach(node=>size.observe(node))
   children.observe(owner,{childList:true})
  }
  if(current.showPopover&&!current.matches(':popover-open'))current.showPopover()
  placeBelowHud()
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
  const symbol=symbols[catalog[id].key]
  icon.className='medal-icon'
  icon.innerHTML=symbol?'<svg viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+symbol+'"/></svg>':cup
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
