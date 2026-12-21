import {finder} from './classic-desk'
import {fx} from './audio'

type Start=(signal:AbortSignal,progress:(percent:number)=>void)=>Promise<boolean>

// The Mac and the studio share a modal and one renderer for the whole session.
// A missing graphics context must never hide the files on the Mac.
export function terminal(visit:HTMLDialogElement,start:Start,pause:()=>void,resume:()=>void,returnFromGame=false,finale=false,inspect?:()=>void){
 const root=document.documentElement
 const meter=visit.querySelector<HTMLElement>('.bootMeter')!
 const number=meter.querySelector<HTMLElement>('#bootCount')!
 const bar=meter.querySelector<HTMLElement>('#bootFill')!
 const power=visit.querySelector<HTMLButtonElement>('#macWake')!
 const hint=visit.querySelector<HTMLElement>('#wakeHint')!
 const progressText=hint.querySelector('output')!
 const world=visit.querySelector<HTMLElement>('#world')!
 const desk=visit.querySelector<HTMLElement>('#retro')!
 const file=desk.querySelector<HTMLButtonElement>('#cameraFile')!
 const label=file.getAttribute('aria-label')!
 const fault=visit.querySelector<HTMLDialogElement>('#macFault')!
 const loading=new AbortController()
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let watchdog=0,frame=0,shown=0,target=0,queued=root.hasAttribute('data-wake')
 let available=false,started=false
 let impatient=0,background=false,pending=false,away=false
 delete root.dataset.wake
 if(queued)hint.dataset.queued=''
 delete root.dataset.stalled
 // A direct chapter link has no studio renderer to resume. Show only the
 // room progress until its first frame, without rebooting the Mac on Esc.
 if(returnFromGame&&!finale)visit.dataset.returning=''
 root.dataset.arriving='active'
 if(!visit.open)visit.showModal()
 visit.focus({preventScroll:true})
 fault.querySelector<HTMLButtonElement>('[data-dismiss]')!.onclick=()=>fault.close()
 fault.querySelector<HTMLButtonElement>('[data-retry]')!.onclick=()=>location.reload()
 function phase(name:string){
  clearTimeout(watchdog)
  root.dataset.arriving=name
 }
 function finish(){
  if(root.dataset.arriving!=='enter')return
  clearTimeout(watchdog)
  desk.hidden=true
  delete root.dataset.arriving
  delete visit.dataset.returning
  visit.focus({preventScroll:true})
  visit.dispatchEvent(new Event('cm-entered'))
 }
 function enter(){
  if(root.dataset.arriving!=='desktop')return
  if(background||away||document.hidden){
   pending=true
   file.focus({preventScroll:true})
   return
  }
  pending=false
  // Finishing the background download doesn't imply that the browser
  // has restored WebGL. Keep the desktop usable until the next attempt.
  const gl=available&&world.querySelector('canvas')?.getContext('webgl2')
  if(!gl||gl.isContextLost()){if(!fault.open)fault.showModal();return}
  phase('enter')
  resume()
  if(reduced)finish()
  else watchdog=window.setTimeout(finish,1300)
 }
 world.addEventListener('animationend',e=>{if(e.animationName==='launchStudio')finish()})
 function desktop(){
  if(root.dataset.arriving!=='boot')return
  clearTimeout(impatient)
  phase('desktop')
  visit.dispatchEvent(new Event('classic-release'))
  delete visit.dataset.dive
  delete visit.dataset.ready
  pause()
  if(!started){
   started=true
   finder(visit,new AbortController().signal,enter)
  }
 }
 // Neither the documents nor the arcade needs the 3D room. A direct
 // chapter can end before the studio module has even been requested.
 function backgroundDesktop(){
  // The room may already be ready while the decorative Macintosh parts
  // still hold the opening meter at 97%. Never wait for a second start().
  background=!available
  if(background){
   file.setAttribute('aria-busy','true')
   file.dataset.loading=target+'%'
   file.setAttribute('aria-label',label+' · '+target+'%')
  }
  phase('boot');desktop();guard()
 }
 function earlyDesktop(){
  if(returnFromGame||inspect)return
  impatient=window.setTimeout(()=>{
   if(root.dataset.arriving!=='active'||target===100)return
   backgroundDesktop()
  },200)
 }
 function resumeLaunch(){
  if(!pending||background||away||document.hidden)return
  pending=false
  if(document.activeElement===file)enter()
 }
 function finishBackground(ok:boolean){
  available=ok
  if(!background)return
  background=false
  clearTimeout(watchdog)
  file.removeAttribute('aria-busy')
  file.setAttribute('aria-label',label)
  delete file.dataset.loading
  resumeLaunch()
 }
 file.addEventListener('blur',()=>{pending=false})
 file.addEventListener('keydown',e=>{if(e.key==='Escape')pending=false})
 function zoom(){
  if(root.dataset.arriving!=='ready')return
  phase('boot')
  if(reduced||!visit.hasAttribute('data-classic')){desktop();return}
  visit.addEventListener('classic-end',desktop,{once:true})
  visit.dataset.dive=String(performance.now())
  watchdog=window.setTimeout(desktop,1450)
 }
 power.addEventListener('click',()=>{
  if(queued)return
  queued=true
  hint.dataset.queued=''
  progressText.textContent=shown+'%'
  try{fx(196,-.08,.88);fx(293.66,.08,.72);fx(392,0,.6)}catch{}
  if(shown===100)zoom()
  else earlyDesktop()
 })
 function advance(){
  frame=0
  if(background||started)return
  shown=reduced?target:shown+Math.ceil((target-shown)*.54)
  meter.setAttribute('aria-valuenow',String(shown))
  number.textContent=shown+'%'
  if(queued)progressText.textContent=number.textContent
  bar.style.transform='scaleX('+shown/100+')'
  if(shown<target)frame=requestAnimationFrame(advance)
  else if(shown===100){
   if((returnFromGame||inspect)&&available){
    returnFromGame=false
    visit.dispatchEvent(new Event('classic-release'))
    started=true
    finder(visit,new AbortController().signal,enter)
    phase('enter');finish();resume()
    inspect?.()
    inspect=undefined
    return
   }
   visit.dataset.ready=''
   phase('ready')
   if(queued)zoom()
  }
 }
 function unavailable(){
  if(background){
   loading.abort()
   finishBackground(false)
   return
  }
  if(root.dataset.arriving!=='active'||target===100)return
  delete visit.dataset.returning
  loading.abort()
  visit.dispatchEvent(new Event('classic-release'))
  target=100
  if(!frame)frame=requestAnimationFrame(advance)
 }
 function guard(){
  if(!background&&root.dataset.arriving!=='active')return
  clearTimeout(watchdog)
  if(!away&&!document.hidden)watchdog=window.setTimeout(unavailable,25000)
 }
 function update(value:number){
  if(loading.signal.aborted||value<=target||(started&&!background))return
  if(value===100)available=true
  guard()
  target=value
  if(background){
   file.dataset.loading=value+'%'
   file.setAttribute('aria-label',label+' · '+value+'%')
   return
  }
  if(!frame)frame=requestAnimationFrame(advance)
 }
 function progress(value:number){
  if(value!==100||returnFromGame||inspect||finale||!visit.hasAttribute('data-classic-pending')){
   update(value);return
  }
  // An early click is already queued. Give the imported parts a frame
  // before zooming, but keep the Mac usable on a stalled connection.
  update(97)
  const deadline=window.setTimeout(painted,2500)
  function released(){
   clearTimeout(deadline)
   visit.removeEventListener('classic-painted',painted)
   visit.removeEventListener('classic-release',released)
  }
  function painted(){
   released()
   update(100)
  }
  visit.addEventListener('classic-painted',painted)
  visit.addEventListener('classic-release',released)
 }
 // Finishing a download while suspended must not discard an explicit
 // launch. Blur, Escape and opening a document still cancel it.
 document.addEventListener('visibilitychange',()=>{guard();resumeLaunch()})
 window.addEventListener('pagehide',()=>{away=true;guard()})
 window.addEventListener('pageshow',event=>{
  // An initial load event may still be queued when the visitor leaves.
  // Only a restored document can resume a launch suspended by pagehide.
  if(away&&!event.persisted)return
  away=false;guard();resumeLaunch()
 })
 visit.addEventListener('keydown',e=>{
  if(e.key==='Enter'&&!e.repeat&&e.target===visit&&['ready','active'].includes(root.dataset.arriving??'')){
   e.preventDefault();power.click()
  }
 })
 progress(8)
 if(finale)backgroundDesktop()
 else if(queued)earlyDesktop()
 void start(loading.signal,progress).then(opened=>{
  if(!opened)unavailable()
  else finishBackground(true)
 })
 return ()=>{
  if(root.hasAttribute('data-arriving')||!started)return
  pause()
  phase('desktop')
  desk.hidden=false
  visit.dispatchEvent(new Event('cm-desk'))
  visit.querySelector<HTMLButtonElement>('#cameraFile')!.focus({preventScroll:true})
 }
}
