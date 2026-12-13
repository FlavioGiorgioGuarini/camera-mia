type Start=(signal:AbortSignal,progress:(percent:number)=>void)=>Promise<boolean>

// Percentages measure completed startup stages, not elapsed time or bytes.
// A single overlay survives showModal(), including the first WebGL draw.
export function terminal(visit:HTMLDialogElement,start:Start){
 const root=document.documentElement
 const meter=visit.querySelector<HTMLElement>('.bootMeter')!
 const number=meter.querySelector<HTMLElement>('#bootCount')!
 const bar=meter.querySelector<HTMLElement>('#bootFill')!
 const exit=visit.querySelector<HTMLAnchorElement>('#bootExit')!
 const lifecycle=new AbortController(),{signal}=lifecycle
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let watchdog=0,frame=0,shown=0,target=0,completeAt=0
 root.dataset.arriving='active'

 function finish(success=false){
  if(signal.aborted)return
  lifecycle.abort()
  clearTimeout(watchdog)
  cancelAnimationFrame(frame)
  if(!success&&visit.open)visit.close()
  delete root.dataset.arriving
  if(success&&visit.open)visit.focus({preventScroll:true})
 }
 function guard(){
  clearTimeout(watchdog)
  if(!document.hidden)watchdog=window.setTimeout(()=>{
   finish()
   document.getElementById('enter')?.focus({preventScroll:true})
  },25000)
 }
 function display(value:number){
  shown=value
  meter.setAttribute('aria-valuenow',String(value))
  number.textContent=value+'%'
  bar.style.transform='scaleX('+value/100+')'
 }
 function advance(now:number){
  frame=0
  if(completeAt&&now>=completeAt){finish(true);return}
  display(reduced?target:shown+Math.ceil((target-shown)*.54))
  if(shown<target)frame=requestAnimationFrame(advance)
  else if(shown===100){
   // Keep the final reading legible across refresh rates. No minimum intro.
   completeAt||=now+(reduced?0:115)
   frame=requestAnimationFrame(advance)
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
 window.addEventListener('keydown',e=>{
  if(e.key==='Escape'){
   e.preventDefault()
   finish()
   document.getElementById('enter')?.focus({preventScroll:true})
  }
 },{capture:true,signal})
 display(0)
 progress(8)
 void start(signal,progress).then(opened=>{if(!opened)finish()})
}
