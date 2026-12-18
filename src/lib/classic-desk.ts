import {award} from './awards-game'
import {classicCopy} from './classic-copy'
import {resumeWindow} from './classic-resume'
import {letterWindow,textWindow} from './letters'
import {texts} from './catalog'
import {trash} from './trash'
import {diskWindow} from './disk'
import {controls,fx,scoreBus} from './audio'
import {libretto} from './crossing/filo-copy'
import {readMemory} from './crossing/filo-memory'

export function finder(visit:HTMLDialogElement,signal:AbortSignal,enter:()=>void){
 const desk=visit.querySelector<HTMLElement>('#retro')!
 const app=desk.querySelector<HTMLButtonElement>('#cameraFile')!
 const resume=resumeWindow(desk,signal)
 const showLetter=letterWindow(desk,signal)
 function letter(){showLetter();award('object','letter')}
 const thanks=textWindow(desk.querySelector<HTMLDialogElement>('#macThanks')!,signal)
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
 const thread=desk.querySelector<HTMLButtonElement>('[data-command=thread]')!
 const score=libretto(lang)
 let stop:undefined|(()=>void),serial=0
 function stopThread(){++serial;stop?.();stop=undefined}
 function refreshThread(){
  const memory=readMemory()
  thread.hidden=!memory
  thread.disabled=!audio||!controls.music
  if(memory)thread.textContent='♫ '+score.thread+' · '+(memory.ending==='choir'?score.choir:score.solo)
 }
 function playThread(){
  const take=readMemory(),output=audio&&scoreBus()
  if(!take||!output)return
  stopThread()
  const at=serial
  void Promise.all([import('./crossing/filo-score'),output.ctx.resume()]).then(([{replay}])=>{
   if(!signal.aborted&&!desk.hidden&&serial===at)stop=replay(take,output.ctx,output.bus)
  }).catch(()=>{if(serial===at)app.focus()})
 }
 refreshThread()
 window.addEventListener('cm:filo',refreshThread,{signal})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)stopThread()},{signal})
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
 const centre=()=>{panel.style.removeProperty('left');panel.style.removeProperty('top')}
 function close(){panel.hidden=true;centre();app.focus({preventScroll:true})}
 function show(name:'about'|'info'|'note'|'clock'){
  for(const page of pages)page.hidden=page.dataset.app!==name
  header.querySelector('strong')!.textContent=m[name]
  panel.setAttribute('aria-label',m[name]);centre();panel.hidden=false;panel.scrollTop=0
  panel.querySelector('button')!.focus({preventScroll:true})
 }
 function launch(){
  if(audio)try{fx(494,0,.24)}catch{}
  stopThread();menu();panel.hidden=true
  enter()
 }
 desk.addEventListener('click',e=>{
  if((e.target as Element).closest('.systemLanguage'))return
  const button=(e.target as Element).closest('button')
  if(button?.hasAttribute('aria-controls')){refreshThread();menu(button);return}
  menu()
  if(button===app){launch();return}
  switch(button?.dataset.command){
   case 'disk':case 'zoomDisk':case 'hideDisk':case 'list':case 'icons':
    panel.hidden=true;disk(button);break
   case 'fortune':luck.returnValue='';luck.showModal();break
   case 'letter':letter();break
   case 'thanks':thanks();award('object','aunt');break
   case 'resume':resume();break
   case 'close':close();break
   case 'open':launch();break
   case 'paper':desk.dataset.pattern=String(((Number(desk.dataset.pattern)||0)+1)%3);break
   case 'thread':playThread();break
   case 'sound':audio=!audio;stopThread();refreshThread();sound();if(audio)try{fx(392,0,.18)}catch{};break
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
 let drag:{id:number;x:number;y:number}|undefined
 header.addEventListener('pointerdown',e=>{
  if((e.target as Element).closest('button')||e.button!==0)return
  header.setPointerCapture(e.pointerId)
  drag={id:e.pointerId,x:e.clientX-panel.offsetLeft,y:e.clientY-panel.offsetTop}
 },{signal})
 header.addEventListener('pointermove',e=>{
  if(!drag||drag.id!==e.pointerId)return
  const w=panel.offsetWidth/2,h=panel.offsetHeight/2
  panel.style.left=Math.max(w,Math.min(desk.clientWidth-w,e.clientX-drag.x))+'px'
  panel.style.top=Math.max(h+desk.querySelector('.retroBar')!.clientHeight,Math.min(desk.clientHeight-h,e.clientY-drag.y))+'px'
 },{signal})
 header.addEventListener('lostpointercapture',()=>{drag=undefined},{signal})
 window.addEventListener('resize',centre,{signal})
 signal.addEventListener('abort',()=>{
  stopThread();clearInterval(timer);menu();panel.hidden=true;desk.hidden=true;notes.value=''
 },{once:true})
 desk.hidden=false
 app.focus({preventScroll:true})
}
