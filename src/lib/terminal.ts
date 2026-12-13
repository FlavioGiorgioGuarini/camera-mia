import {finder} from './classic-desk'
import {fx} from './audio'

type Start=(signal:AbortSignal,progress:(percent:number)=>void)=>Promise<boolean>

// Percentages measure completed studio stages. The two user gestures are
// independent of network timing, including a screen tap while still loading.
export function terminal(visit:HTMLDialogElement,start:Start){
 const root=document.documentElement
 const meter=visit.querySelector<HTMLElement>('.bootMeter')!
 const number=meter.querySelector<HTMLElement>('#bootCount')!
 const bar=meter.querySelector<HTMLElement>('#bootFill')!
 const power=visit.querySelector<HTMLButtonElement>('#macWake')!
 const exit=visit.querySelector<HTMLAnchorElement>('#bootExit')!
 const world=visit.querySelector<HTMLElement>('#world')!
 const lifecycle=new AbortController(),{signal}=lifecycle
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let watchdog=0,frame=0,shown=0,target=0,queued=root.hasAttribute('data-wake')
 delete root.dataset.wake
 root.dataset.arriving='active'
 function phase(name:string){
  clearTimeout(watchdog)
  root.dataset.arriving=name
 }
 function release(){
  visit.dispatchEvent(new Event('classic-release'))
  delete visit.dataset.dive
  delete visit.dataset.ready
 }
 function finish(success=false){
  if(signal.aborted)return
  lifecycle.abort();release()
  clearTimeout(watchdog)
  cancelAnimationFrame(frame)
  if(!success&&visit.open)visit.close()
  delete root.dataset.arriving
  if(success&&visit.open)visit.focus({preventScroll:true})
 }
 function guard(){
  if(root.dataset.arriving!=='active')return
  clearTimeout(watchdog)
  if(!document.hidden)watchdog=window.setTimeout(()=>{
   finish()
   document.getElementById('enter')?.focus({preventScroll:true})
  },25000)
 }
 function enter(){
  if(signal.aborted||root.dataset.arriving!=='desktop')return
  phase('enter')
  if(reduced){finish(true);return}
  world.addEventListener('animationend',e=>{if(e.animationName==='launchStudio')finish(true)},{signal})
  watchdog=window.setTimeout(()=>finish(true),1300)
 }
 function desktop(){
  if(signal.aborted||root.dataset.arriving!=='boot')return
  phase('desktop');release()
  finder(visit,signal,enter)
 }
 function zoom(){
  if(signal.aborted||root.dataset.arriving!=='ready')return
  phase('boot')
  if(reduced||!visit.hasAttribute('data-classic')){desktop();return}
  visit.addEventListener('classic-end',desktop,{once:true,signal})
  visit.dataset.dive=String(performance.now())
  watchdog=window.setTimeout(desktop,2450)
 }
 power.addEventListener('click',()=>{
  if(queued)return
  queued=true
  try{fx(196,-.08,.88);fx(293.66,.08,.72);fx(392,0,.6)}catch{}
  if(shown===100&&root.dataset.arriving==='ready')zoom()
 },{signal})
 function display(value:number){
  shown=value
  meter.setAttribute('aria-valuenow',String(value))
  number.textContent=value+'%'
  bar.style.transform='scaleX('+value/100+')'
 }
 function advance(){
  frame=0
  display(reduced?target:shown+Math.ceil((target-shown)*.54))
  if(shown<target)frame=requestAnimationFrame(advance)
  else if(shown===100){
   visit.dataset.ready=''
   phase('ready')
   if(queued)watchdog=window.setTimeout(zoom,260)
  }
 }
 function progress(value:number){
  if(signal.aborted||value<=target)return
  guard()
  target=value
  if(!frame)frame=requestAnimationFrame(advance)
 }
 const cancel=()=>finish()
 window.addEventListener('hashchange',cancel,{signal})
 document.addEventListener('visibilitychange',guard,{signal})
 visit.addEventListener('close',cancel,{signal})
 exit.addEventListener('click',cancel,{signal})
 visit.querySelector('#retro a')!.addEventListener('click',cancel,{signal})
 visit.addEventListener('keydown',e=>{
  if(e.defaultPrevented)return
  if(e.key==='Enter'&&e.target===visit&&root.dataset.arriving==='ready'){
   e.preventDefault();power.click()
  }else if(e.key==='Escape'){
   e.preventDefault();finish()
   document.getElementById('enter')?.focus({preventScroll:true})
  }
 },{signal})
 display(0);progress(8)
 void start(signal,progress).then(opened=>{if(!opened)finish()})
}
