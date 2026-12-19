// A document keeps its module map after a failed dynamic import. Retrying
// that import in the same document may return the same rejected promise.
export function reopen(chapter:number){
 const url=new URL(location.href)
 url.searchParams.set('cm-retry',Date.now().toString(36))
 url.hash='domain-'+chapter
 location.replace(url.href)
}

export function consumeRetry(){
 const url=new URL(location.href)
 if(!url.searchParams.has('cm-retry'))return false
 url.searchParams.delete('cm-retry')
 history.replaceState(history.state,'',url.href)
 return true
}

// Keep a hint on this navigation entry only. A renderer/process restart
// can discard the whole document without firing pagehide. Never record the
// PIN here and never use the hint as proof that the garage was unlocked.
export function markGarageTransfer(active:boolean){
 try{
  const state=history.state
  if(state!=null&&Object.getPrototypeOf(state)!==Object.prototype)return
  if(active)history.replaceState({...state,cmGarageAt:Date.now()},'')
  else if(state&&Object.hasOwn(state,'cmGarageAt')){
   const {cmGarageAt,...rest}=state
   history.replaceState(Object.keys(rest).length?rest:null,'')
  }
 }catch{/* A denied history write must not interrupt boarding. */}
}

export function takeGarageTransfer(){
 try{
  const at=history.state?.cmGarageAt
  if(at===undefined)return false
  markGarageTransfer(false)
  const age=Date.now()-at
  return Number.isSafeInteger(at)&&age>=0&&age<5*60_000
 }catch{return false}
}
