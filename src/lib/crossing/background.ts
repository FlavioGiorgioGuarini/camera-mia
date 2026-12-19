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

// WebKit can reject in-flight fetches before dispatching pagehide. Give
// the navigation a chance to retire both queues instead of immediately
// requesting the next files from a dying document. No foreground delay.
export function afterPreloadFailure(signal:AbortSignal){
 return new Promise<void>(resolve=>{
  if(signal.aborted)return resolve()
  function finish(){
   clearTimeout(timer)
   signal.removeEventListener('abort',finish)
   resolve()
  }
  const timer=setTimeout(finish,500)
  signal.addEventListener('abort',finish,{once:true})
 })
}
