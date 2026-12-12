// A document keeps its module map after a failed dynamic import. Retrying
// that import in the same document may return the same rejected promise.
export function reopen(chapter:number){
 const url=new URL(location.href)
 url.searchParams.set('cm-retry',Date.now().toString(36))
 url.hash=chapter?'domain-'+chapter:'domain'
 location.replace(url.href)
}

export function consumeRetry(){
 const url=new URL(location.href)
 if(!url.searchParams.has('cm-retry'))return false
 url.searchParams.delete('cm-retry')
 history.replaceState(history.state,'',url.href)
 return true
}
