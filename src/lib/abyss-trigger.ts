// Pointer capture is optional. Only the finger that started the volley
// steers it, leaving the other hand free to dodge or pause.
export function harpoonTrigger(ui:HTMLElement,signal:AbortSignal,ready:()=>boolean,
 aim:(e:PointerEvent)=>void,queue:(seconds:number)=>void){
 let stop:((cancelled:boolean)=>void)|undefined
 const cancel=()=>stop?.(true)
 signal.addEventListener('abort',cancel,{once:true})
 ui.addEventListener('pointermove',e=>{
  if(!stop&&e.pointerType==='mouse'&&ready())aim(e)
 },{signal})
 ui.addEventListener('pointerdown',e=>{
  if(e.button!==0||stop||!ready()||(e.target as Element).closest('button'))return
  e.preventDefault()
  const id=e.pointerId,contact=e.target,gesture=new AbortController()
  const options={signal:gesture.signal,capture:true}
  try{ui.setPointerCapture(id)}catch{/* The window still receives the gesture. */}
  stop=cancelled=>{
   stop=undefined
   gesture.abort()
   if(cancelled)queue(0)
   if(ui.hasPointerCapture?.(id))ui.releasePointerCapture(id)
  }
  const end=(ev:PointerEvent)=>{
   if(ev.pointerId===id)stop?.(ev.type!=='pointerup')
  }
  window.addEventListener('pointerup',end,options)
  window.addEventListener('pointercancel',end,options)
  ui.addEventListener('lostpointercapture',end,options)
  window.addEventListener('pointermove',ev=>{
   if(ev.pointerId!==id)return
   if(ev.pointerType==='mouse'&&!(ev.buttons&1)){cancel();return}
   aim(ev)
  },options)
  window.addEventListener('pointerout',ev=>{
   if(ev.pointerId===id&&!ev.relatedTarget&&!ui.hasPointerCapture?.(id))cancel()
  },options)
  if(e.pointerType==='touch'){
   // A system gesture may end touch delivery without a pointer event.
   const finish=(ev:TouchEvent)=>{
    if(!Array.from(ev.touches).some(t=>t.target===contact))stop?.(ev.type==='touchcancel')
   }
   window.addEventListener('touchend',finish,options)
   window.addEventListener('touchcancel',finish,options)
  }
  window.addEventListener('orientationchange',cancel,options)
  aim(e)
  queue(.12) // preserve a short tap entirely between two frames
 },{signal})
 return {held:()=>!!stop,cancel}
}
