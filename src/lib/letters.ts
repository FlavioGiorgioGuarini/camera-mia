import {base} from './base'
import {direction,edition} from './cv-edition'
import {containTabOrder} from './focus-dialog'
import type {Edition} from './cv-edition'

// File menu commands disappear before showModal(), so native focus
// restoration can be left without a visible target on the desktop.
export function returnToFile(desk:HTMLElement,win:HTMLDialogElement,file:string,signal:AbortSignal){
 win.addEventListener('close',()=>{
  if(desk.hidden||desk.querySelector('dialog[open]'))return
  const active=document.activeElement
  if(active&&active!==document.body&&active!==desk.closest('dialog')&&!win.contains(active)&&active.getClientRects().length)return
  const icon=desk.querySelector<HTMLButtonElement>(file)
  const target=icon?.getClientRects().length?icon:desk.querySelector<HTMLButtonElement>('[aria-controls="fileCommands"]')
  target?.focus()
 },{signal})
}

export function chooseLanguage(win:HTMLDialogElement,signal:AbortSignal,apply:(code:string,copy:Edition)=>void){
 const picker=win.querySelector<HTMLSelectElement>('.editionSelect')!
 let current=picker.value
 picker.addEventListener('change',async()=>{
  const code=picker.value
  const restoreFocus=document.activeElement===picker
  // Disabling a focused select may synchronously move focus to the body.
  picker.disabled=true
  win.setAttribute('aria-busy','true')
  try{
   const copy=await edition(code)
   if(!signal.aborted){apply(code,copy);current=code}
  }catch{
   picker.value=current
   if(signal.aborted||!win.open)return
   const target=win.querySelector<HTMLAnchorElement>('.saveTXT')||win.querySelector<HTMLAnchorElement>('.cvEditions a')!
   if(win.id==='macCV')win.querySelector('details')!.open=true
   target.focus()
  }finally{
   picker.disabled=false;win.removeAttribute('aria-busy')
   const active=document.activeElement
   if(restoreFocus&&!signal.aborted&&win.open&&(active===document.body||active===win))picker.focus({preventScroll:true})
  }
 },{signal})
}
export function textWindow(win:HTMLDialogElement,signal:AbortSignal){
 containTabOrder(win,signal)
 win.addEventListener('click',e=>e.stopPropagation(),{signal})
 win.addEventListener('keydown',e=>e.stopPropagation(),{signal})
 win.querySelector('button')!.addEventListener('click',()=>win.close(),{signal})
 signal.addEventListener('abort',()=>{if(win.open)win.close()},{once:true})
 return ()=>{if(!win.open)win.showModal()}
}
export function letterWindow(desk:HTMLElement,signal:AbortSignal){
 const win=desk.querySelector<HTMLDialogElement>('#macLetter')!
 const show=textWindow(win,signal)
 returnToFile(desk,win,'#letterFile',signal)
 const article=win.querySelector('article')!
 const file=win.querySelector('a')!
 const name=win.querySelector<HTMLElement>('header strong')!
 chooseLanguage(win,signal,(code,copy)=>{
  article.lang=code;article.dir=direction(code)
  name.textContent=copy.letterName;name.lang=code;name.dir=direction(code)
  file.lang=code
  file.download=copy.letterName+'.txt'
  article.querySelector('h2')!.textContent=copy.letterName
  article.querySelector('div')!.replaceChildren(...copy.body.map(text=>{
   const p=document.createElement('p');p.textContent=text;return p
  }))
  file.href=base+'letters/'+code+'.txt'
  file.setAttribute('aria-label',copy.download+' · '+file.download)
  article.scrollTop=0
 })
 return ()=>{show();article.scrollTop=0}
}
