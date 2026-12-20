// Bind one contact for the duration of a drag. A browser can decline
// capture, or route the last event to a different element after rotation.
// Only a matching pointerup may count as a tap.
export function followPointer(node:HTMLElement,down:PointerEvent,move:(e:PointerEvent)=>void,
 finish:(up?:PointerEvent,lostCapture?:boolean)=>void){
 const {pointerId:id,pointerType:kind,target}=down
 const button=down.button===1?4:down.button===2?2:1
 const gesture=new AbortController(),options={signal:gesture.signal,capture:true}
 try{node.setPointerCapture(id)}catch{/* Window listeners still own this contact. */}
 function end(up?:PointerEvent,lostCapture=false){
  if(gesture.signal.aborted)return
  gesture.abort()
  if(!up&&node.hasPointerCapture?.(id))node.releasePointerCapture(id)
  finish(up,lostCapture)
 }
 const cancel=()=>end()
 window.addEventListener('pointermove',e=>{
  if(e.pointerId!==id)return
  if(e.pointerType==='mouse'&&!(e.buttons&button)){cancel();return}
  move(e)
 },options)
 window.addEventListener('pointerup',e=>{if(e.pointerId===id)end(e)},options)
 window.addEventListener('pointercancel',e=>{if(e.pointerId===id)cancel()},options)
 node.addEventListener('lostpointercapture',e=>{
  if(e.pointerId===id&&(e.target===node||!node.hasPointerCapture?.(id)))end(undefined,true)
 },options)
 window.addEventListener('pointerout',e=>{
  if(e.pointerId===id&&!e.relatedTarget&&!node.hasPointerCapture?.(id))cancel()
 },options)
 if(kind==='touch'){
  // Do not compare Touch.identifier with PointerEvent.pointerId.
  const touchEnded=(e:TouchEvent)=>{
   if(!Array.from(e.touches).some(t=>t.target===target))cancel()
  }
  window.addEventListener('touchend',touchEnded,options)
  window.addEventListener('touchcancel',touchEnded,options)
 }
 // Capturing blur here also sees controls giving up focus on pointerdown.
 // Only leaving the window should cancel the new drag.
 for(const name of ['blur','pagehide','orientationchange'])window.addEventListener(name,cancel,{signal:gesture.signal})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)cancel()},options)
 return cancel
}
