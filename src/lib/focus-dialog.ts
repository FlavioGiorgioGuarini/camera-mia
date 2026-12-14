const focusable='a[href],area[href],button, input, select, textarea, summary, [tabindex]:not([tabindex="-1"])'

/** Keep keyboard focus inside nested Macintosh documents in WebKit. */
export function containTabOrder(dialog:HTMLDialogElement,signal:AbortSignal){
 dialog.addEventListener('keydown',event=>{
  if(event.key!=='Tab')return
  const items=Array.from(dialog.querySelectorAll<HTMLElement>(focusable)).filter(item=>{
   const closed=item.closest('details:not([open])')
   const summary=closed?.querySelector(':scope > summary')
   return item.tabIndex>=0&&!item.matches(':disabled')&&
    !item.closest('[hidden],[inert],[aria-hidden="true"]')&&(!closed||item===summary)&&
    getComputedStyle(item).visibility!=='hidden'&&item.getClientRects().length>0
  })
  if(!items.length){event.preventDefault();dialog.focus({preventScroll:true});return}
  const current=items.indexOf(document.activeElement as HTMLElement)
  const next=current<0?(event.shiftKey?items.length-1:0):(current+(event.shiftKey?-1:1)+items.length)%items.length
  event.preventDefault()
  event.stopPropagation()
  items[next].focus({preventScroll:true})
 },{signal})
}
