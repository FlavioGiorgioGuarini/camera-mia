// Treat a direction as a live press. A system callout, app switch or lost
// touch may end the gesture without delivering lostpointercapture to a button.
export function hold(node:HTMLElement,start:(e:PointerEvent)=>void,stop:()=>void,move?:(e:PointerEvent)=>void){
 let active:AbortController|undefined
 function release(){
  if(!active)return
  active.abort()
  active=undefined
  node.removeAttribute('data-held')
  stop()
 }
 node.oncontextmenu=e=>{e.preventDefault();release()}
 node.onselectstart=e=>{e.preventDefault();release()}
 node.onpointerdown=e=>{
  if(e.button!==0||active)return
  e.preventDefault()
  const id=e.pointerId
  try{node.setPointerCapture(id)}catch{return}
  if(!node.hasPointerCapture(id))return
  active=new AbortController()
  const options={signal:active.signal,capture:true}
  const finish=(up:PointerEvent)=>{if(up.pointerId===id)release()}
  window.addEventListener('pointerup',finish,options)
  window.addEventListener('pointercancel',finish,options)
  node.addEventListener('lostpointercapture',finish,options)
  node.addEventListener('pointermove',ev=>{
   if(ev.pointerId!==id)return
   if(!node.hasPointerCapture(id)||ev.pointerType==='mouse'&&!(ev.buttons&1)){release();return}
   if(move){move(ev);return}
   const r=node.getBoundingClientRect()
   if(ev.clientX<r.left-10||ev.clientX>r.right+10||ev.clientY<r.top-10||ev.clientY>r.bottom+10)release()
  },options)
  if(e.pointerType==='touch'){
   const ended=(end:TouchEvent)=>{
    if(!Array.from(end.touches).some(t=>node.contains(t.target as Node)))release()
   }
   window.addEventListener('touchend',ended,options)
   window.addEventListener('touchcancel',ended,options)
  }
  for(const event of ['blur','pagehide','orientationchange','resize'])window.addEventListener(event,release,{signal:active.signal})
  document.addEventListener('visibilitychange',release,options)
  node.dataset.held=''
  start(e)
 }
 return release
}
