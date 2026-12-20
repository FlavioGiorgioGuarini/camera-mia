import {award} from './awards-game'
import {classicCopy} from './classic-copy'
import {resumeWindow} from './classic-resume'
import {letterWindow,textWindow,returnToFile} from './letters'
import {texts} from './catalog'
import {trash} from './trash'
import {diskWindow} from './disk'
import {fx} from './audio'
import {containTabOrder} from './focus-dialog'
import {followPointer} from './follow-pointer'

export function finder(visit:HTMLDialogElement,signal:AbortSignal,enter:()=>void){
 const desk=visit.querySelector<HTMLElement>('#retro')!
 const app=desk.querySelector<HTMLButtonElement>('#cameraFile')!
 const resume=resumeWindow(desk,signal)
 const showLetter=letterWindow(desk,signal)
 function letter(){showLetter();award('object','letter')}
 const thanks=textWindow(desk.querySelector<HTMLDialogElement>('#macThanks')!,signal)
 const dedication=desk.querySelector<HTMLDialogElement>('#macOmar')!
 const omar=textWindow(dedication,signal)
 returnToFile(desk,dedication,'#omarFile',signal)
 const restart=desk.querySelector<HTMLDialogElement>('#macRestart')!
 const ripple=desk.querySelector<HTMLElement>('#macRipple')!
 const root=document.documentElement
 const counter='cm.mac.restart.1'
 let count=0,restarting=false,fromSea=false
 try{count=Number(localStorage.getItem(counter))||0}catch{}
 window.addEventListener('cm-fish-landed',()=>{fromSea=true},{signal})
 visit.addEventListener('cm-desk',()=>{
  if(!fromSea)return
  fromSea=false
  desk.dataset.surf=''
  window.setTimeout(()=>delete desk.dataset.surf,1400)
 },{signal})
 restart.addEventListener('click',e=>e.stopPropagation(),{signal})
 restart.addEventListener('keydown',e=>e.stopPropagation(),{signal})
 restart.addEventListener('close',()=>{
  if(restarting||signal.aborted||desk.hidden)return
  if(restart.returnValue!=='restart'){desk.querySelector<HTMLButtonElement>('#macSystem')!.focus();return}
  restarting=true
  // Neither remount the renderer nor discard the live notebook textarea.
  const folder=desk.querySelector<HTMLElement>('#systemFolder')!
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
  desk.hidden=true;root.dataset.reboot='';root.dataset.arriving='boot'
  visit.focus({preventScroll:true})
  if(audio)try{fx(392,0,.32)}catch{}
  window.setTimeout(()=>{
   if(signal.aborted||!visit.open||root.dataset.arriving!=='boot')return
   try{count=Math.max(count,Number(localStorage.getItem(counter))||0)}catch{}
   count++
   try{localStorage.setItem(counter,String(count))}catch{}
   delete root.dataset.reboot
   root.dataset.arriving='desktop'
   desk.hidden=false
   disk(desk.querySelector<HTMLButtonElement>('#macDisk')!)
   folder.querySelector('.macFiles')!.scrollTop=0
   if(count===10){
    ripple.hidden=false
    window.setTimeout(()=>{ripple.hidden=true},1900)
   }
   restarting=false
   if(!panel.hidden&&notes.closest('[data-app=note]:not([hidden])'))notes.focus()
   else close()
  },reduced?320:940)
 },{signal})
 const luck=desk.querySelector<HTMLDialogElement>('#macLuck')!
 luck.addEventListener('keydown',e=>e.stopPropagation(),{signal})
 luck.addEventListener('close',()=>{if(!signal.aborted&&luck.returnValue==='letter')letter()},{signal})
 signal.addEventListener('abort',()=>{if(luck.open)luck.close()},{once:true})
 const disk=diskWindow(desk,signal)
 const heads=[...desk.querySelectorAll<HTMLButtonElement>('button[aria-controls]')]
 const panel=desk.querySelector<HTMLElement>('.retroWindow')!
 const header=panel.querySelector<HTMLElement>('header')!
 const pages=panel.querySelectorAll<HTMLElement>('[data-app]')
 const notes=desk.querySelector<HTMLTextAreaElement>('textarea')!
 const status=panel.querySelector<HTMLElement>('[role=status]')!
 const volume=desk.querySelector<HTMLElement>('[data-command=sound] span')!
 const lang=document.documentElement.lang,m=classicCopy(lang,texts(lang).myRoom)
 const key='camera.notebook.1'
 let audio=true
 const arcade=desk.querySelector<HTMLDialogElement>('#macArcade')!
 containTabOrder(arcade,signal)
 arcade.addEventListener('click',e=>e.stopPropagation(),{signal})
 arcade.addEventListener('keydown',e=>e.stopPropagation(),{signal})
 const surface=arcade.querySelector<HTMLElement>('.arc-app')!
 let session:AbortController|undefined
 function endGame(){
  session?.abort();session=undefined;surface.replaceChildren()
 }
 arcade.addEventListener('close',()=>{
  endGame()
  desk.querySelector<HTMLButtonElement>('#arcadeFile')?.focus({preventScroll:true})
 },{signal})
 signal.addEventListener('abort',()=>{endGame();arcade.close()},{once:true})
 arcade.querySelector('button')!.onclick=()=>arcade.close()
 async function play(){
  if(arcade.open)return
  const run=new AbortController()
  session=run
  surface.textContent='…'
  arcade.showModal()
  try{
   const {mountArcade}=await import('./arcade-mac')
   if(arcade.open&&!run.signal.aborted)mountArcade(surface,lang,run.signal,(hz,pan)=>{if(audio)fx(hz,pan,.13)})
  }catch(error){
   if(run.signal.aborted)return
   console.error(error)
   run.abort();surface.textContent=texts(lang).error
  }
 }
 try{notes.value=localStorage.getItem(key)||''}catch{notes.value=''}
 trash(desk,notes,signal)
 const clock=()=>{
  const now=new Date()
  desk.querySelector('.macClock time')!.textContent=now.toLocaleTimeString(lang,{hour:'2-digit',minute:'2-digit',hour12:false})
  panel.querySelector('time')!.textContent=now.toLocaleTimeString(lang)
  panel.querySelector('[data-app=clock] p')!.textContent=now.toLocaleDateString(lang,{dateStyle:'long'})
 }
 const sound=()=>volume.textContent=audio?m.on:m.off
 sound();clock()
 const timer=setInterval(()=>{if(!desk.hidden&&!document.hidden)clock()},1000)
 const menu=(which?:HTMLButtonElement)=>{
  for(const heading of heads){
   const el=document.getElementById(heading.getAttribute('aria-controls')!)!
   el.hidden=heading!==which||!el.hidden
   heading.setAttribute('aria-expanded',String(!el.hidden))
  }
 }
 let endDrag:(()=>void)|undefined
 const centre=()=>{endDrag?.();panel.style.removeProperty('left');panel.style.removeProperty('top')}
 function close(){panel.hidden=true;centre();app.focus({preventScroll:true})}
 function show(name:'about'|'info'|'note'|'clock'){
  for(const page of pages)page.hidden=page.dataset.app!==name
  header.querySelector('strong')!.textContent=m[name]
  panel.setAttribute('aria-label',m[name]);centre();panel.hidden=false;panel.scrollTop=0
  panel.querySelector('button')!.focus({preventScroll:true})
 }
 function launch(){
  if(audio)try{fx(494,0,.24)}catch{}
  menu();panel.hidden=true
  enter()
 }
 desk.addEventListener('click',e=>{
  if((e.target as Element).closest('.systemLanguage'))return
  const button=(e.target as Element).closest('button')
  if(button?.hasAttribute('aria-controls')){menu(button);return}
  menu()
  if(button===app){launch();return}
  switch(button?.dataset.command){
   case 'omar':omar();break
   case 'restart':if(!restarting&&!restart.open){restart.returnValue='';restart.showModal()}break
   case 'disk':case 'zoomDisk':case 'hideDisk':case 'list':case 'icons':
    panel.hidden=true;disk(button);break
   case 'fortune':luck.returnValue='';luck.showModal();break
   case 'arcade':void play();break
   case 'letter':letter();break
   case 'thanks':thanks();award('object','aunt');break
   case 'resume':resume();break
   case 'close':close();break
   case 'open':launch();break
   case 'paper':desk.dataset.pattern=String(((Number(desk.dataset.pattern)||0)+1)%3);break
   case 'sound':audio=!audio;sound();if(audio)try{fx(392,0,.18)}catch{};break
   case 'save':
    try{
     if(notes.value)localStorage.setItem(key,notes.value)
     else localStorage.removeItem(key)
     status.textContent=m.saved
    }catch{status.textContent='⚠ '+m.local}
    break
   case 'info':case 'note':case 'clock':case 'about':show(button.dataset.command);break
  }
 },{signal})
 notes.addEventListener('input',()=>{status.textContent=m.local},{signal})
 window.addEventListener('keydown',e=>{
  if(desk.hidden||desk.querySelector('dialog[open]'))return
  if(e.key==='Escape'){
   const active=heads.find(el=>el.getAttribute('aria-expanded')==='true')
   if(active||!panel.hidden){e.preventDefault();e.stopPropagation();if(active){menu();active.focus()}else close()}
  }
 },{signal,capture:true})
 header.addEventListener('pointerdown',e=>{
  if(endDrag||(e.target as Element).closest('button')||e.button!==0)return
  const x=e.clientX-panel.offsetLeft,y=e.clientY-panel.offsetTop
  endDrag=followPointer(header,e,m=>{
   if(panel.hidden||desk.hidden){endDrag?.();return}
   const w=panel.offsetWidth/2,h=panel.offsetHeight/2
   panel.style.left=Math.max(w,Math.min(desk.clientWidth-w,m.clientX-x))+'px'
   panel.style.top=Math.max(h+desk.querySelector('.retroBar')!.clientHeight,Math.min(desk.clientHeight-h,m.clientY-y))+'px'
  },()=>{endDrag=undefined})
 },{signal})
 window.addEventListener('resize',centre,{signal})
 signal.addEventListener('abort',()=>{
  endDrag?.()
  clearInterval(timer);menu();panel.hidden=true;desk.hidden=true;notes.value=''
 },{once:true})
 desk.hidden=false
 app.focus({preventScroll:true})
}
