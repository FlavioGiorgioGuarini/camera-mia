import {arcadeCopy} from './arcade-copy'
import {bindArcadeInput} from './arcade-input'
import {Chords,Patience,Rally,Wire,rank,stock,suit,waste,type Direction} from './arcade-rules'
import {screen} from './arcade-paint'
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
function button(parent:HTMLElement,css:string,title:string,action:()=>void){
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
   const board=add(field,'div','arc-cards')
   const back=button(controls,'arc-undo','↶ '+undo,()=>{cards.undo();deal()})
   bindArcadeInput(panel,signal,p=>{
    if(typeof p==='string')return false
    if(p.skip){hub(id);return true}
    if(p.choose&&!cards.result){back.click();return true}
    return false
   })
   function deal(focus?:number){
    const oldFocus=document.activeElement
    board.replaceChildren()
    let toFocus:HTMLButtonElement|undefined
    const order=[stock,waste,7,8,9,10,0,1,2,3,4,5,6]
    for(const pile of order){
     const col=add(board,'div','arc-pile')
     col.dataset.pile=String(pile)
     const stack=cards.piles[pile],face=pile<7?cards.hidden[pile]:stack.length-1
     const dest=cards.accepts(pile)
     if(dest)col.classList.add('arc-valid')
     const step=Math.min(12,75/Math.max(1,stack.length-1))
     for(let i=pile<7?0:Math.max(0,stack.length-1);i<Math.max(1,stack.length);i++){
      const n=stack[i],isStock=pile===stock
      const blank=n===undefined
      const caption=isStock?(blank?'↻':String(stack.length)):blank?(pile<7?'K':pile===waste?'–':suits[pile-7]):ranks[rank(n)]+suits[suit(n)]
      const depth=i
      if(i<face&&pile<7){
       const hidden=add(col,'div','arc-card arc-shut')
       hidden.style.top=i*step+'%';continue
      }
      const key=button(col,'arc-card',caption,()=>{
       const before=cards.moves
       cards.tap(pile,depth)
       if(cards.moves!==before)beep(cards.score===52?740:412)
       deal(pile)
      })
      if(pile<7)key.style.top=i*step+'%'
      if(isStock){
       key.setAttribute('aria-label',draw+' · '+stack.length)
       if(!blank)key.classList.add('arc-stock')
      }else if(!blank&&suit(n)%2)key.classList.add('arc-red')
      else if(blank)key.classList.add('arc-blank')
      if(blank&&(pile===waste||isStock&&!cards.piles[waste].length))key.disabled=true
      if(!blank&&!isStock){
       key.setAttribute('aria-pressed',String(cards.from?.pile===pile&&cards.from.at<=depth))
       if(i===stack.length-1)add(key,'span','',suits[suit(n)]).setAttribute('aria-hidden','true')
      }
      if(pile===focus&&!key.disabled)toFocus=key
     }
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
  let running=false,started=false,timer=0,previous=0
  let paddle=0,stick=0,pointer:{id:number,x:number,y:number}|undefined
  const held=new Set<Direction>()
  function clear(){
   running=false;previous=0;held.clear();pointer=undefined;paddle=stick=0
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
   const dt=previous?Math.min(.1,(now-previous)/1000):0
   previous=now
   const before=m.score
   if(m instanceof Rally){
    const hits=m.hits,rival=m.rival
    m.step(dt,Number(held.has('down'))-Number(held.has('up'))||paddle||stick)
    if(m.hits>hits)beep(260+13*m.hits,m.vx>0?-.6:.6)
    refresh(before,rival)
   }else{
    const token=m instanceof Chords?m.y:m.body[0]
    m.step(dt)
    if(m.result||token!==(m instanceof Chords?m.y:m.body[0]))refresh(before)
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
   if(running||m.result||document.hidden||signal.aborted)return
   running=started=true
   toggle.textContent=pause;cover.hidden=true
   toggle.focus({preventScroll:true})
   timer=requestAnimationFrame(frame)
  }
  start.onclick=go
  function command(direction:Direction){
   if(m.result)return
   if(!running)go()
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
   const key=button(pad,'',sign,()=>command(direction))
   if(m instanceof Rally){
    let press=0
    key.onclick=e=>{
     // Keyboard, gamepad activation and a short tap all move one step.
     if(e.detail&&performance.now()-press>110)return
     command(direction)
     m.target=m.player+(direction==='up'?-24:24)
    }
    key.onpointerdown=e=>{
     if(e.button!==0||m.result)return
     press=performance.now()
     if(!running)go()
     key.setPointerCapture(e.pointerId)
     m.target=undefined;paddle=direction==='up'?-1:1
    }
    key.onlostpointercapture=key.onpointercancel=()=>{paddle=0}
   }
  }
  panel.addEventListener('keydown',e=>{
   if(e.altKey||e.ctrlKey||e.metaKey||m.result)return
   const direction=arrows.get(e.key)
   if(e.code==='KeyP'){e.preventDefault();if(!e.repeat)toggle.click();return}
   if(!direction||!keys.includes(direction))return
   e.preventDefault();e.stopPropagation()
   if(e.repeat&&(m instanceof Rally||direction==='down'||direction==='up'))return
   held.add(direction);command(direction)
  },{signal})
  panel.addEventListener('keyup',e=>{const dir=arrows.get(e.key);if(dir)held.delete(dir)},{signal})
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
   if(m instanceof Chords&&Math.abs(dy)>=Math.abs(dx))pointer=undefined
   if(pointer){pointer.x=e.clientX;pointer.y=e.clientY}
  }
  canvas.onpointerdown=e=>{
   if(!running||pointer||e.button!==0)return
   canvas.setPointerCapture(e.pointerId)
   pointer={id:e.pointerId,x:e.clientX,y:e.clientY}
   if(m instanceof Rally)swipe(e)
  }
  canvas.onpointermove=swipe
  canvas.onlostpointercapture=canvas.onpointercancel=e=>{if(pointer?.id===e.pointerId)pointer=undefined}
  window.addEventListener('blur',stop,{signal})
  window.addEventListener('pagehide',stop,{signal})
  document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()},{signal})
  paint();stop()
 }
 hub()
}
