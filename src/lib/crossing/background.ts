// Park optional work until the tab is visible. An abort must also release
// the waiter on browsers that freeze idle callbacks and timers offscreen.
export function visibleAgain(signal:AbortSignal){
 return new Promise<void>(resolve=>{
  if(signal.aborted||!globalThis.document?.hidden)return resolve()
  function wake(){
   if(!signal.aborted&&document.hidden)return
   document.removeEventListener('visibilitychange',wake)
   signal.removeEventListener('abort',wake)
   resolve()
  }
  document.addEventListener('visibilitychange',wake)
  signal.addEventListener('abort',wake,{once:true})
 })
}
