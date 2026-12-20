import {bossLedger,catalog} from './awards-game'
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
 encore:'M6 5h8l-2 14a8 8 0 0 0 16 0L26 5h8l2 14a16 16 0 0 1-32 0ZM9 13h.1M8 22h.1M31 13h.1M32 22h.1M20 31h.1M20 9l3 5-3 5-3-5Z',
 'cycle.0':'M3 23Q20 4 37 23Q20 42 3 23ZM27 23a7 7 0 1 1-14 0 7 7 0 1 1 14 0ZM20 4v5M7 9l3 4M33 9l-3 4',
 'cycle.1':'M7 20h1m4-6q7 6 0 12m6-17q12 11 0 22m6-27q18 16 0 32',
 'cycle.2':'M5 8l15 5 15-8-4 26-11-3-15 7ZM5 8l26 23M35 5 5 35',
 'cycle.3':'M17 4 6 11l-2 12 10 11 5-11-6-4ZM23 6l12 9-2 11-13 10 6-14-6-5Z',
 'cycle.4':'M4 6l16 9L36 6M8 16l12 7 12-7M13 26l7 8 7-8',
 'cycle.5':'M20 4 3 34h34ZM25 13 13 34M32 25H8M20 4l17 30M19 14l11 20',
 'cycle.6':'M18 5a15 15 0 0 0-5 29l6-12-8-3ZM24 6l-5 10 8 4-6 15a15 15 0 0 0 3-29ZM5 5l3 3m24 24 3 3',
 'cycle.7':'M8 35V18a12 12 0 1 1 24 0v17M15 35V19a5 5 0 0 1 10 0v16M4 35h32M20 2v8m-4-4h8',
 'cycle.8':'M20 8a12 12 0 1 1-.1 0ZM3 28C-1 20 34 8 37 13S5 34 3 28ZM20 17a3 3 0 1 1-.1 0Z',
 'cycle.eternal':'M7 13C19 1 22 37 34 26S27 1 20 20 1 33 4 19M3 11l5 2-1 5M37 29l-5-2 1-5',
 'boss.form':'M15 4 4 12l4 15 8 9-5-16ZM25 4l11 8-4 15-8 9 5-16ZM26 20a6 6 0 1 1-12 0 6 6 0 0 1 12 0ZM20 17v6',
 'boss.win':'M4 10l10 5 3-5-4 10 4 7H8ZM36 10l-10 5-3-5 4 10-4 7h9ZM8 33h9m6 0h9M20 3l3 3-3 3-3-3Z',
 'boss.all':'M20 7l4 8 8 1-6 6 1 8-7-4-7 4 1-8-6-6 8-1ZM8 6q-12 17 4 29M32 6q12 17-4 29'
}

// A manual popover lives above whichever dialog is currently playing. It
// never takes focus or consumes Escape. Only a fresh unlock emits cm:trophy.
export function medalAlerts(lang:string,reduced:()=>boolean){
 const queue:{id:number;audible:boolean;entry?:string}[]=[],seen=new Set<number|string>()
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
 // Popover layout can reflow the observed HUD. Apply positions only once
 // the browser has finished delivering this frame's resize observations.
 let frame=0
 const queuePlacement=()=>{
  if(current&&!frame)frame=requestAnimationFrame(()=>{frame=0;placeBelowHud()})
 }
 const size=new ResizeObserver(queuePlacement)
 window.addEventListener('resize',queuePlacement)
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
   // The top-layer popover moves through body, Finder and CV during the
   // return from the theatre. Watching it and its transient dialog during
   // that handoff can make WebKit resize them again within one delivery.
   // Only the in-game HUD changes independently of viewport / dialog events.
   if(owner.id==='game')owner.querySelectorAll(avoid).forEach(node=>size.observe(node))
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
  const {id,audible,entry}=queue.shift()!,{chapter,rarity}=catalog[id]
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
  name.textContent=entry??copy.names[id]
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
 window.addEventListener('cm:boss',event=>{
  const key=(event as CustomEvent<string>).detail
  if(typeof key!=='string'||seen.has(key))return
  const [family,index,extra,...more]=key.split(':')
  const row=bossLedger().find(b=>b.id===family+':'+index)
  if(!row||more.length||(extra===undefined?!row.defeated:!(/^[012]$/.test(extra)&&row.forms[Number(extra)])))return
  const {bosses}=words??=awardWords(lang)
  const kind=extra===undefined?bosses.win:bosses.form+' '+['I','II','III'][Number(extra)]
  const entry=bosses.opponent(row.id)+' · '+kind
  seen.add(key);queue.push({id:extra===undefined?145:144,audible:controls.fx>0,entry});next()
 })
 // Preserve a running toast through the concert or closing address.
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
