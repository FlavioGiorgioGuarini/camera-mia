import {padStatus,setPadTelemetry} from './pad-status'
import {requestSony,watchSony} from './sony-hid'
import './pad-status.css'
import {gamepad,gamepadMenu,onPadSlot} from './crossing/gamepad'
import {arcadeInput} from './arcade-input'
import {keysInput} from './keys-input'
import './studio-pad.css'

type Room=Pick<Awaited<ReturnType<typeof import('./room').createRoom>>,'padMotion'|'padConfirm'|'cancelView'|'home'>
type Input=Parameters<typeof gamepadMenu>[1]

// Links, file pickers, the external logo and on-screen movement keys remain manual.
function controls(panel:HTMLElement){
 return Array.from(panel.querySelectorAll<HTMLElement>('button:enabled,input:enabled:is([type=range],[type=checkbox],[type=radio]),select:enabled,summary'))
  .filter(e=>!e.closest('a,[inert],[hidden],[aria-hidden=true],[aria-disabled=true],#dpad,[data-id=logo],.pad-status')&&
   !(e.tabIndex===-1&&e.closest('.kl-notes'))&&e.getClientRects().length&&getComputedStyle(e).visibility==='visible')
}
function navigate(panel:HTMLElement,p:Input,desk:boolean,studio:boolean){
 const list=controls(panel)
 const i=list.indexOf(document.activeElement as HTMLElement),focus=list[i]
 const axis=p.menuY||p.menuX
 if(!focus){
  if(studio&&p.pressed&&!axis)return false
  const initial=desk?'#cameraFile':studio?'#menu':'.primary'
  const first=list.find(e=>e.matches(initial))??list[0]
  first?.focus()
  if(!desk||!first||!p.pressed||axis||document.activeElement!==first)return true
 }
 // The shared helper handles sliders, selects and clicks on a verified focus target.
 if(p.menuX&&!p.menuY&&(focus instanceof HTMLSelectElement||focus?.matches('input[type=range]'))){
  gamepadMenu(panel,p)
 }else if(axis&&focus){
  const next=(i+axis+list.length)%list.length
  list[next].focus()
 }else if(p.pressed){
  gamepadMenu(panel,p)
 }
 return true
}
function scroll(panel:HTMLElement,dy:number){
 if(panel.id==='macOmar'){panel.querySelector('article')!.scrollTop+=dy;return}
 // The D-pad moves between controls. The right stick reads the active
 // document without moving focus onto an email address or a download.
 if(panel.id==='macCV'||panel.id==='macLetter'){
  const paper=panel.id==='macCV'
   ?panel.querySelector<HTMLElement>('details[open] .resFiles')??panel.querySelector<HTMLElement>('.paperText')
   :panel.querySelector<HTMLElement>('.letterBody')
  if(paper)paper.scrollTop+=dy
  return
 }
 let el=document.activeElement instanceof HTMLElement?document.activeElement:null
 while(el&&panel.contains(el)&&el!==panel){
  if(el.scrollHeight>el.clientHeight&&/^(auto|scroll)$/.test(getComputedStyle(el).overflowY))break
  el=el.parentElement
 }
 const target=el&&panel.contains(el)?el:panel
 target.scrollTop+=dy
}

export function studioPad(room:()=>Room|undefined){
 if(typeof navigator.getGamepads!=='function')return
 onPadSlot(padStatus(requestSony))
 watchSony(setPadTelemetry)
 const controller=gamepad(),root=document.documentElement
 const visit=document.querySelector<HTMLDialogElement>('#visit')!
 const game=document.querySelector<HTMLDialogElement>('#game')!
 const desk=visit.querySelector<HTMLElement>('#retro')!
 const arcade=desk.querySelector<HTMLDialogElement>('#macArcade')!
 const app=desk.querySelector<HTMLButtonElement>('#cameraFile')!
 const power=visit.querySelector<HTMLButtonElement>('#macWake')!
 const menu=visit.querySelector<HTMLButtonElement>('#menu')!
 const mirror=visit.querySelector<HTMLButtonElement>('#toDomain')!
 let frame=0,last=0
 let heldIn:HTMLElement|undefined
 function stopInput(disconnected=false){
  heldIn=undefined
  keysInput()
  if(root.hasAttribute('data-studio-pad'))arcadeInput(arcade,disconnected?'disconnect':'release')
  room()?.padMotion()
  delete root.dataset.padAim
 }
 function clear(disconnected=false){
  stopInput(disconnected)
  if(controller.active())controller.release(true)
  delete root.dataset.studioPad
 }
 function suspend(){
  cancelAnimationFrame(frame);frame=0;last=0
  clear();controller.release(true)
 }
 function wake(){
  if(!frame&&!document.hidden&&document.hasFocus()&&!game.open)frame=requestAnimationFrame(read)
 }
 function read(now:number){
  frame=0
  if(game.open||document.hidden||!document.hasFocus()){suspend();return}
  let pads:ReadonlyArray<Gamepad|null>
  try{pads=navigator.getGamepads()??[]}catch{suspend();return}
  if(!pads.some(g=>g?.connected&&g.mapping==='standard')){clear(true);return}
  wake()
  const dt=Math.max(0,Math.min(.06,(now-last)/1000));last=now
  const active=document.activeElement
  const layer=active?.closest<HTMLDialogElement>('dialog[open]')??
   document.querySelector<HTMLDialogElement>('dialog[open]:not(#visit)')??(visit.open?visit:null)
  if(!layer||active!==document.body&&!layer.contains(active)){
   clear();controller.release();return
  }
  // The desktop and room share #visit. Require neutral when a continuous
  // gesture crosses that boundary or a dialog, retaining the selected pad.
  const phase=root.dataset.arriving,studio=layer===visit&&phase===undefined
  const owner=layer===visit&&!studio?desk:layer
  if(heldIn&&heldIn!==owner){
   stopInput()
   controller.release()
  }
  const p=controller.read(pads)
  if(!p){
   if(!controller.active())clear(true)
   return
  }
  if(!root.hasAttribute('data-studio-pad')){
   root.dataset.studioPad=''
   const keys=controller.labels()
   menu.dataset.padKey=keys.menu;mirror.dataset.padKey=keys.choose
   app.dataset.padKey=power.dataset.padKey=keys.use
  }
  const moving=!!(p.right||p.forward||p.lookX||p.lookY)
  heldIn=moving||p.use||p.dpadY||p.run?owner:undefined
  // Left-stick menu edges are for dialogs. In the studio only the D-pad and
  // shoulder buttons change focus; walking cannot select a button.
  const input=studio?{...p,menuX:p.choice&&p.menuX,menuY:p.menuX?0:p.choice}:p
  if(studio&&moving&&!p.choice&&!p.pause&&!p.skip&&!p.choose){
   if(active!==visit)visit.focus({preventScroll:true})
   if(!root.hasAttribute('data-pad-aim'))root.dataset.padAim=''
   room()?.padMotion(p)
  }else room()?.padMotion()
  if(!studio||p.choice||p.skip||p.pause||p.choose)delete root.dataset.padAim
  // Forward neutral frames too, so releasing a stick stops the paddle.
  if(keysInput(layer,p,dt,controller.labels()))return
  if(layer===arcade&&arcadeInput(arcade,p))return
  if(!studio&&p.lookY)scroll(layer,p.lookY*dt*560)
  if(!(input.pressed||input.menuX||input.menuY||p.skip||p.pause||p.choose))return
  if(layer!==visit){
   if(p.skip){
    if(typeof layer.requestClose==='function')layer.requestClose()
    else if(layer.dispatchEvent(new Event('cancel',{cancelable:true})))layer.close()
   }else navigate(layer,p,false,false)
   return
  }
  if(phase==='ready'||phase==='active'){
   if(p.pressed)power.click()
   else if(p.menuX||p.menuY)power.focus()
   return
  }
  if(phase==='desktop'){
   const windowPanel=desk.querySelector<HTMLElement>('.retroWindow:not([hidden])')
   const heading=desk.querySelector<HTMLButtonElement>('button[aria-controls][aria-expanded=true]')
   if(p.skip){
    if(heading){heading.click();heading.focus()}
    else if(windowPanel)windowPanel.querySelector<HTMLButtonElement>('[data-command=close]')?.click()
    else (app.getClientRects().length?app:desk.querySelector<HTMLButtonElement>('#macDisk'))?.focus()
   }else if(p.pause){
    const button=desk.querySelector<HTMLButtonElement>('#macSystem')!
    button.focus();button.click()
   }else{
    const commands=heading&&document.getElementById(heading.getAttribute('aria-controls')!)
    if(heading&&commands&&!commands.contains(active)){
     if(input.pressed)heading.click()
     else controls(commands)[0]?.focus()
    }else navigate(commands||windowPanel||desk,p,true,false)
   }
   return
  }
  if(!studio||visit.classList.contains('through'))return
  if(p.skip){
   if(!room()?.cancelView()){room()?.home();visit.focus({preventScroll:true})}
  }else if(p.pause||p.choose){
   if(visit.classList.contains('clean'))room()?.cancelView()
   const action=p.pause?menu:mirror
   action.click()
  }else if(!navigate(visit,input,false,true))room()?.padConfirm()
 }
 window.addEventListener('gamepadconnected',wake)
 window.addEventListener('gamepaddisconnected',e=>{if(controller.active(e.gamepad.index))clear(true)})
 window.addEventListener('blur',suspend)
 window.addEventListener('focus',wake)
 window.addEventListener('pagehide',suspend)
 window.addEventListener('pageshow',wake)
 document.addEventListener('visibilitychange',()=>document.hidden?suspend():wake())
 window.addEventListener('pointerdown',e=>{
  if(!(e.target instanceof Element&&e.target.closest('.pad-status')))clear()
 },true)
 window.addEventListener('keydown',()=>clear(),true)
 game.addEventListener('close',wake)
 wake()
}
