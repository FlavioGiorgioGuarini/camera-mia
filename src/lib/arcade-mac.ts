import {arcadeCopy,cardCopy} from './arcade-copy'
import {bindArcadeInput} from './arcade-input'
import {Chords,Patience,Rally,Wire,rank,stock,suit,waste,type Direction} from './arcade-rules'
import {screen} from './arcade-paint'
import {followPointer} from './follow-pointer'
import arcadeStyle from './arcade-mac.css?inline'

const modes=['chords','patience','wire','rally'] as const
const machines=[Chords,Patience,Wire,Rally] as const
const ranks=['A','2','3','4','5','6','7','8','9','10','J','Q','K']
const suits=['♠','♥','♣','♦']
const symbols={up:'↑',down:'↓',left:'←',right:'→'}
const arrows=new Map<string,Direction>([['ArrowUp','up'],['ArrowDown','down'],['ArrowLeft','left'],['ArrowRight','right']])
function add<K extends keyof HTMLElementTagNameMap>(parent:HTMLElement,tag:K,css:string,text=''){
 const e=document.createElement(tag)
 e.className=css;e.textContent=text;parent.append(e)
 return e
}
function button(parent:HTMLElement,css:string,title:string,action:(e:PointerEvent)=>void){
 const el=add(parent,'button',css,title)
 el.type='button';el.onclick=action
 return el
}

export function mountArcade(app:HTMLElement,lang:string,life:AbortSignal,sound:(hz:number,pan:number)=>void){
 const panel=app.closest<HTMLDialogElement>('dialog')!
 // Keep the rules inside the lazy module. Astro otherwise includes the
 // extracted stylesheet on every localized page, even before unlocking.
 const sheet=add(panel,'style','',arcadeStyle)
 const title=panel.querySelector('header strong')!
 const words=arcadeCopy[lang]??arcadeCopy.en
 const [games,,,,,play,pause,resume,restart,undo,won,over,draw,best,points]=words
 const beep=(hz:number,pan=0)=>{try{sound(hz,pan)}catch{/* A muted or unavailable audio context must not block play. */}}
 let session:AbortController|undefined
 // Enter activates buttons on keydown. A held press can follow focus from
 // the launcher to the stock, or from Pause straight to Resume.
 app.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.repeat)e.preventDefault()},{signal:life})
 life.addEventListener('abort',()=>{session?.abort();sheet.remove();title.textContent=games},{once:true})
 const highKey=(id:number)=>'cm.arcade.'+modes[id]+'.1'
 function bestOf(id:number){
  try{return Math.max(0,Number(localStorage.getItem(highKey(id)))||0)}catch{return 0}
 }
 function clean(){
  session?.abort()
  app.replaceChildren()
 }
 function hub(last=0){
  clean()
  app.dataset.arcade='hub'
  title.textContent=games
  const grid=add(app,'div','arc-hub')
  for(const [i,name] of modes.entries()){
   const card=button(grid,'arc-icon','',()=>open(i))
   card.dataset.machine=name
   const canvas=add(card,'canvas','')
   canvas.setAttribute('aria-hidden','true')
   screen(canvas,new machines[i](),true)()
   const row=add(card,'span','arc-label')
   add(row,'small','','0'+(i+1))
   add(row,'strong','',words[i+1])
   if(i===last)card.focus({preventScroll:true})
  }
 }
 function open(id:number){
  clean()
  session=new AbortController()
  const {signal}=session
  const machine=new machines[id]()
  title.textContent=words[id+1]
  app.dataset.arcade=modes[id]
  const nav=add(app,'div','arc-nav')
  button(nav,'arc-back','‹ '+games,()=>hub(id))
  const score=add(nav,'span','arc-score')
  score.setAttribute('role','status')
  let record=bestOf(id)
  function showScore(){
   if(machine.score>record){
    record=machine.score
    try{localStorage.setItem(highKey(id),String(record))}catch{/* Optional device record. */}
   }
   const total=machine instanceof Patience?machine.score+'/52':machine instanceof Rally?machine.score+' – '+machine.rival:String(machine.score)
   score.textContent=total+(machine instanceof Wire||machine instanceof Chords?'   ★ '+record:'')
   score.setAttribute('aria-label',points+' '+total+' · '+best+' '+record)
  }
  showScore()
  const restartBtn=button(nav,'arc-reset','↻',()=>open(id))
  restartBtn.setAttribute('aria-label',restart);restartBtn.title=restart
  const field=add(app,'div','arc-field')
  field.dir='ltr'
  const controls=add(app,'div','arc-controls')
  const help=add(app,'p','arc-help',words[id+15])
  help.id='arc-help'
  const cover=add(field,'div','arc-cover')
  cover.dir=document.documentElement.dir
  const status=add(cover,'strong','')
  status.setAttribute('role','status')
  const start=button(cover,'arc-play',play,()=>{})
  start.setAttribute('aria-describedby',help.id)
  cover.hidden=true
  function finish(){
   cover.hidden=false
   status.textContent=machine.result==='win'?won:over
   start.textContent=restart;start.onclick=()=>open(id)
   start.focus({preventScroll:true})
   beep(machine.result==='win'?740:96)
  }
  if(machine instanceof Patience){
   const cards=machine
   const names=cardCopy[lang]??cardCopy.en
   const [,,,,ace,jack,queen,king,discard,foundation,column,empty,valid,recycle,hidden]=names
   const rankNames=[ace,...ranks.slice(1,10),jack,queen,king]
   const board=add(field,'div','arc-cards')
   board.setAttribute('role','group')
   board.setAttribute('aria-label',words[id+1])
   board.setAttribute('aria-describedby',help.id)
   // Keep Tab available for moving between piles and the game controls.
   // Within a tall run skip the covered cards and reveal the new focus.
   board.addEventListener('keydown',e=>{
    if(e.altKey||e.ctrlKey||e.metaKey||!['ArrowUp','ArrowDown','Home','End'].includes(e.key))return
    const active=document.activeElement as HTMLElement|null,col=active?.parentElement
    if(!active||!col||Number(col.dataset.pile)>=7)return
    const row=Array.from(col.querySelectorAll<HTMLElement>('button:enabled'))
    const i=row.indexOf(active)
    if(i<0)return
    e.preventDefault()
    const target=e.key==='Home'?0:e.key==='End'?row.length-1:i+(e.key==='ArrowDown'?1:-1)
    row[target]?.focus()
   },{signal})
   const back=button(controls,'arc-undo','↶ '+undo,()=>{cards.undo();deal()})
   bindArcadeInput(panel,signal,p=>{
    if(typeof p==='string')return false
    if(p.skip){hub(id);return true}
    if(p.choose){back.click();return true}
    return false
   })
   function deal(focus?:number,focusAt?:number){
    const oldFocus=document.activeElement
    const offsets=Array.from(board.children,col=>col.scrollTop)
    board.replaceChildren()
    board.inert=!!cards.result
    // Undoing a winning move reopens the board, including keyboard input.
    if(!cards.result)cover.hidden=true
    let toFocus:HTMLButtonElement|undefined
    const order=[stock,waste,7,8,9,10,0,1,2,3,4,5,6]
    for(const pile of order){
     const col=add(board,'div','arc-pile')
     col.dataset.pile=String(pile)
     const stack=cards.piles[pile],face=pile<7?cards.hidden[pile]:stack.length-1
     const dest=cards.accepts(pile)
     if(dest)col.classList.add('arc-valid')
     for(let i=pile<7?0:Math.max(0,stack.length-1);i<Math.max(1,stack.length);i++){
      const n=stack[i],isStock=pile===stock
      const blank=n===undefined
      const caption=isStock?(blank?'↻':String(stack.length)):blank?(pile<7?'K':pile===waste?'–':suits[pile-7]):ranks[rank(n)]+suits[suit(n)]
      const depth=i
      if(i<face&&pile<7){
       add(col,'div','arc-card arc-shut');continue
      }
      const key=button(col,'arc-card',caption,()=>{
       if(signal.aborted||cards.result)return
       const before=cards.moves
       cards.tap(pile,depth)
       if(cards.moves!==before&&!cards.result)beep(412)
       deal(pile,cards.moves===before?depth:undefined)
      })
      if(pile<7)key.onfocus=()=>key.scrollIntoView({block:'nearest',inline:'nearest'})
      if(isStock){
       key.setAttribute('aria-label',blank?recycle+' · '+cards.piles[waste].length:draw+' · '+stack.length)
       if(!blank)key.classList.add('arc-stock')
      }else{
       const zone=pile<7?column+' '+(pile+1):pile===waste?discard:foundation
       const card=blank?empty+(pile===waste?'':' · '+(pile<7?king:names[pile-7])):
        rankNames[rank(n)]+' · '+names[suit(n)]
       const position=pile<7&&!blank?' · '+(i+1)+'/'+stack.length+(face?' · '+hidden+' '+face:''):''
       key.setAttribute('aria-label',zone+' · '+card+position+(dest&&i===Math.max(0,stack.length-1)?' · '+valid:''))
       if(blank)key.classList.add('arc-blank')
       else if(suit(n)%2)key.classList.add('arc-red')
      }
      if(blank&&(pile===waste||isStock&&!cards.piles[waste].length))key.disabled=true
      if(!blank&&!isStock){
       key.setAttribute('aria-pressed',String(cards.from?.pile===pile&&cards.from.at<=depth))
       if(i===stack.length-1)add(key,'span','',suits[suit(n)]).setAttribute('aria-hidden','true')
      }
      // Selecting or toggling a run keeps focus on its head. An actual
      // move puts focus on the new top card of the destination.
      if(pile===focus&&!key.disabled&&(focusAt===undefined||focusAt===depth))toFocus=key
     }
    }
    // A redraw replaces all columns. Restore each independently, exposing
    // the receiving card of a legal destination even in a long pile.
    for(let i=0;i<order.length;i++){
     if(order[i]>=7)continue
     const col=board.children[i]
     if(cards.accepts(order[i]))col.scrollTop=col.scrollHeight
     else if(offsets[i])col.scrollTop=offsets[i]
    }
    back.disabled=!cards.history.length
    showScore()
    if(cards.result)finish()
    else if(toFocus)toFocus.focus({preventScroll:true})
    else if(oldFocus!==back||back.disabled)board.querySelector<HTMLButtonElement>('button:enabled')?.focus({preventScroll:true})
   }
   deal();return
  }
  const m=machine
  const canvas=add(field,'canvas','arc-screen')
  canvas.setAttribute('aria-label',words[id+1])
  canvas.setAttribute('aria-describedby',help.id)
  const paint=screen(canvas,m)
  let running=false,started=false,timer=0,previous=0,pending=0
  let paddle=0,stick=0,pointer:{id:number,x:number,y:number}|undefined
  const held=new Set<Direction>()
  const presses=new Map<Direction,{id:number,at:number,touch:boolean}>()
  let releasePaddle:(()=>void)|undefined,releaseScreen:(()=>void)|undefined
  let quickTap:{direction:Direction,player:number}|undefined
  function clear(){
   releasePaddle?.();releaseScreen?.()
   running=false;previous=pending=0;held.clear();presses.clear();pointer=quickTap=undefined;paddle=stick=0
   if(m instanceof Rally)m.target=undefined
   cancelAnimationFrame(timer);timer=0
  }
  signal.addEventListener('abort',clear,{once:true})
  function refresh(before:number,rival=0){
   if(before!==m.score||m instanceof Rally&&rival!==m.rival){
    beep(before!==m.score?659:100)
    showScore()
   }
   paint()
   if(m.result){clear();toggle.disabled=true;finish()}
  }
  function frame(now:number){
   if(!running||signal.aborted)return
   if(document.hidden||!panel.open){stop();return}
   // Bound work per frame without dropping game time on a slow display.
   // Blur, visibility loss and pause clear the backlog before resuming.
   pending+=Math.max(0,now-previous)/1000
   previous=Math.max(previous,now)
   const dt=Math.min(1,pending)
   pending-=dt
   const before=m.score
   if(m instanceof Rally){
    const hits=m.hits,rival=m.rival
    m.step(dt,Number(held.has('down'))-Number(held.has('up'))||paddle||stick)
    if(m.hits>hits)beep(260+13*m.hits,m.vx>0?-.6:.6)
    refresh(before,rival)
   }else{
    const token=m instanceof Chords?m.y:m.body[0]
    const drops=m instanceof Chords?m.drops:0
    m.step(dt)
    if(m.result||token!==(m instanceof Chords?m.y:m.body[0])||m instanceof Chords&&m.drops!==drops)refresh(before)
   }
   if(running)timer=requestAnimationFrame(frame)
  }
  const toggle=button(controls,'arc-pause',pause,()=>running?stop():go())
  function stop(){
   if(m.result)return
   clear()
   cover.hidden=false;status.textContent=started?pause:''
   start.textContent=started?resume:play;toggle.textContent=start.textContent
   if(panel.open&&!document.hidden&&document.hasFocus())start.focus({preventScroll:true})
  }
  function go(){
   if(running||m.result||document.hidden||!document.hasFocus()||!panel.open||signal.aborted)return
   running=started=true
   previous=performance.now()
   toggle.textContent=pause;cover.hidden=true
   toggle.focus({preventScroll:true})
   timer=requestAnimationFrame(frame)
  }
  start.onclick=go
  function command(direction:Direction){
   if(m.result)return
   if(!running)go()
   if(!running)return
   if(m instanceof Rally){m.target=undefined;return}
   const before=m.score
   m.steer(direction)
   if(m instanceof Chords)refresh(before)
  }
  bindArcadeInput(panel,signal,p=>{
   if(typeof p==='string'){
    stick=0
    if(p==='disconnect'&&running)stop()
    return false
   }
   if(p.skip){if(running)stop();else hub(id);return true}
   if(m.result)return false
   if(p.pause){if(running)stop();else go();return true}
   if(!running)return false
   // While playing, steer the machine directly. The ordinary dialog focus
   // order is available again on pause, at game over and in the launcher.
   if(m instanceof Rally){
    stick=p.dpadY||-p.forward
    if(stick)m.target=undefined
   }else if(p.menuY)command(p.menuY<0?'up':'down')
   else if(p.menuX)command(p.menuX<0?'left':'right')
   else if(m instanceof Chords&&(p.pressed||p.choose))command(p.pressed?'up':'down')
   return true
  })
  const pad=add(controls,'div','arc-pad')
  pad.dir='ltr'
  const keys:Direction[]=m instanceof Rally?['up','down']:['left','up','down','right']
  for(const direction of keys){
   const sign=m instanceof Chords&&direction==='up'?'↻':symbols[direction]
   const step=direction==='up'?-1:1
   const key=button(pad,'',sign,e=>{
    // Click can arrive after pause or blur. Keyboard, controller and
    // assistive activations have no pointer down to match.
    if(e.detail){
     const press=presses.get(direction)
     // Mobile WebKit can deliver a touch as pointer 0, then dispatch its
     // compatibility click as mouse 1. Pause still clears the press.
     if(!press)return
     if(e.pointerId>0&&e.pointerId!==press.id&&!(press.touch&&e.pointerType==='mouse'))return
     presses.delete(direction)
     if(m instanceof Rally&&performance.now()-press.at>110)return
    }
    command(direction)
    if(m instanceof Rally&&running)m.target=m.player+step*24
   })
   key.onpointerdown=e=>{
    if(e.button!==0||m.result)return
    releasePaddle?.()
    presses.set(direction,{id:e.pointerId,at:performance.now(),touch:e.pointerType==='touch'})
    if(!(m instanceof Rally))return
    if(!running)go()
    if(!running)return
    releasePaddle=followPointer(key,e,()=>{},(up,lostCapture)=>{
     releasePaddle=undefined
     paddle=0
     // WebKit can deliver a valid compatibility click after capture loss.
     if(!up&&!lostCapture)presses.delete(direction)
    })
    m.target=undefined;paddle=step
   }
   key.onpointercancel=e=>{
    if(presses.get(direction)?.id===e.pointerId)presses.delete(direction)
   }
  }
  panel.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||m.result)return
   const direction=arrows.get(e.key)
   if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)toggle.click();return}
   if(!direction||!keys.includes(direction))return
   e.preventDefault();e.stopPropagation()
   if(e.repeat&&(!held.has(direction)||m instanceof Rally||direction==='down'||direction==='up'))return
   command(direction)
   if(!running)return
   if(m instanceof Rally)quickTap={direction,player:m.player}
   held.add(direction)
  },{signal})
  panel.addEventListener('keyup',e=>{
   const dir=arrows.get(e.key)
   if(!dir||!held.delete(dir))return
   // A quick key tap can begin and end between two animation frames.
   if(m instanceof Rally&&quickTap?.direction===dir){
    if(!held.size&&m.player===quickTap.player)m.target=m.player+(dir==='up'?-24:24)
    quickTap=undefined
   }
  },{signal})
  function swipe(e:PointerEvent){
   if(!pointer||e.pointerId!==pointer.id||!running)return
   const r=canvas.getBoundingClientRect()
   if(m instanceof Rally){
    if(r.height)m.target=(e.clientY-r.top)*200/r.height
    return
   }
   const dx=e.clientX-pointer.x,dy=e.clientY-pointer.y
   const edge=Math.max(16,Math.min(r.width,r.height)*.07)
   if(Math.max(Math.abs(dx),Math.abs(dy))<edge)return
   command(Math.abs(dx)>Math.abs(dy)?dx>0?'right':'left':dy>0?'down':'up')
   if(m instanceof Chords&&Math.abs(dy)>=Math.abs(dx))releaseScreen?.()
   if(pointer){pointer.x=e.clientX;pointer.y=e.clientY}
  }
  canvas.onpointerdown=e=>{
   if(!running||pointer||e.button!==0)return
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
   releaseScreen=followPointer(canvas,e,swipe,up=>{
    pointer=releaseScreen=undefined
    if(!up&&m instanceof Rally)m.target=undefined
   })
   if(m instanceof Rally)swipe(e)
  }
  window.addEventListener('blur',stop,{signal})
  window.addEventListener('pagehide',stop,{signal})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal})
  paint();stop()
 }
 hub()
}
