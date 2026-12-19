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

// A renderer can disappear without pagehide. Keep only a short-lived time
// hint, never a PIN or proof of access. The game checkpoint owns the unlock.
const transferKey='cm.garage.transfer.1'
function historyHint(at?:number){
 try{
  const state=history.state
  if(state!=null&&Object.getPrototypeOf(state)!==Object.prototype)return
  if(at!==undefined)history.replaceState({...state,cmGarageAt:at},'')
  else if(state&&Object.hasOwn(state,'cmGarageAt')){
   const {cmGarageAt,...rest}=state
   history.replaceState(Object.keys(rest).length?rest:null,'')
  }
 }catch{/* A denied history write must not interrupt boarding. */}
}

export function markGarageTransfer(active:boolean){
 const at=active?Date.now():undefined
 historyHint(at)
 // The current history entry can be lost independently of the tab. Scope
 // this second hint to a reload of the same localized page in this tab.
 try{
  if(at!==undefined)sessionStorage.setItem(transferKey,at+'|'+location.pathname)
  else sessionStorage.removeItem(transferKey)
 }catch{/* The history entry still works with session storage disabled. */}
}

export function takeGarageTransfer(){
 const now=Date.now()
 const fresh=(at:unknown)=>typeof at==='number'&&Number.isSafeInteger(at)&&at<=now&&now-at<5*60_000
 let resume=false
 try{
  const at=history.state?.cmGarageAt
  resume=fresh(at)
  if(at!==undefined)historyHint()
 }catch{/* Try the tab hint. */}
 try{
  const hint=sessionStorage.getItem(transferKey)
  if(hint!==null){
   sessionStorage.removeItem(transferKey)
   const [stamp,path,...extra]=hint.split('|')
   // A denied history write may leave an older entry in place. Validate
   // each hint independently and consume both even when only one is usable.
   if(!resume&&!extra.length&&path===location.pathname&&/^\d+$/.test(stamp)&&fresh(Number(stamp))){
    const nav=performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming|undefined
    resume=nav?.type==='reload'||(document as Document&{wasDiscarded?:boolean}).wasDiscarded===true
   }
  }
 }catch{/* No tab hint. */}
 return resume
}
