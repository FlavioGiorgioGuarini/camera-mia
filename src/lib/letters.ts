import {base} from './base'
import {direction,edition} from './cv-edition'
import {containTabOrder} from './focus-dialog'
import type {Edition} from './cv-edition'

export function chooseLanguage(win:HTMLDialogElement,signal:AbortSignal,apply:(code:string,copy:Edition)=>void){
 const picker=win.querySelector<HTMLSelectElement>('.editionSelect')!
 let current=picker.value
 picker.addEventListener('change',async()=>{
  const code=picker.value
  picker.disabled=true
  const restoreFocus=document.activeElement===picker
  win.setAttribute('aria-busy','true')
  try{
   const copy=await edition(code)
   if(!signal.aborted){apply(code,copy);current=code}
  }catch{
   picker.value=current
   const target=win.querySelector<HTMLAnchorElement>('.saveTXT')||win.querySelector<HTMLAnchorElement>('.cvEditions a')!
   if(win.id==='macCV')win.querySelector('details')!.open=true
   target.focus()
  }finally{picker.disabled=false;win.removeAttribute('aria-busy')
   if(restoreFocus&&win.open&&document.activeElement===document.body)picker.focus({preventScroll:true})}
 },{signal})
}
export function letterWindow(desk:HTMLElement,signal:AbortSignal){
 const win=desk.querySelector<HTMLDialogElement>('#macLetter')!
 containTabOrder(win,signal)
 const article=win.querySelector('article')!
 const file=win.querySelector('a')!
 const name=win.querySelector('header strong')!
 chooseLanguage(win,signal,(code,copy)=>{
  article.lang=code;article.dir=direction(code)
  win.setAttribute('aria-label',copy.title)
  name.textContent=copy.letterName+'.txt'
  file.download=copy.letterName+'.txt'
  article.querySelector('h2')!.textContent=copy.letterName
  article.querySelector('div')!.replaceChildren(...copy.body.map(text=>{
   const p=document.createElement('p');p.textContent=text;return p
  }))
  file.href=base+'letters/'+code+'.txt'
  file.setAttribute('aria-label',copy.download)
  article.scrollTop=0
 })
 win.addEventListener('click',e=>e.stopPropagation(),{signal})
 win.addEventListener('keydown',e=>e.stopPropagation(),{signal})
 win.querySelector('button')!.addEventListener('click',()=>win.close(),{signal})
 signal.addEventListener('abort',()=>{if(win.open)win.close()},{once:true})
 return ()=>{if(!win.open){win.showModal();article.scrollTop=0}}
}
