// The panel opens a local set of shortcuts. Reuse the inspector buttons so
// the guide, part selection, audio and unlocks all follow the same path.
export function mxRing(pane:HTMLElement,pad:HTMLButtonElement,canvas:HTMLCanvasElement,
 expand:HTMLButtonElement,rotate:HTMLButtonElement,home:HTMLButtonElement,signal:AbortSignal){
 const card=pane.closest('dialog')
 const guide=pane.querySelector<HTMLButtonElement>('[data-mx-tour=start]')
 if(!card||!guide)return
 const ring=document.createElement('div')
 ring.dataset.mxRadial=''
 ring.hidden=true
 ring.setAttribute('role','group')
 ring.setAttribute('aria-label','MX · Actions Ring')
 pad.dataset.mxRing=''
 pad.setAttribute('aria-expanded','false')
 const tag=document.createElement('span')
 tag.textContent='Actions Ring'
 pad.append(tag)
 const dial=document.createElement('div')
 dial.dir='ltr'
 ring.append(dial);pane.append(ring)
 let origin:HTMLElement=pad
 function close(restore:boolean){
  if(ring.hidden)return
  ring.hidden=true
  pad.setAttribute('aria-expanded','false')
  if(restore)origin.focus({preventScroll:true})
 }
 const keys=['explode','tour','rotate','reset']
 const paths=[
  'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
  'M7 3l14 9-14 9z',
  'M17 7l4 4 2-5M21 11a10 6 0 1 0-3 6M12 2v20',
  'M3 4v6h6M3 10a9 9 0 1 1 2 8'
 ]
 const originals=[expand,guide,rotate,home]
 const choices=originals.map((target,i)=>{
  const b=document.createElement('button')
  b.type='button';b.dataset.mxAction=keys[i]
  b.innerHTML='<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[i]+'"/></svg><span dir="auto"></span>'
  b.onclick=()=>{
   close(false)
   target.click()
   if(target!==guide)canvas.focus({preventScroll:true})
  }
  dial.append(b)
  return b
 })
 const centre=document.createElement('button')
 centre.type='button';centre.textContent='×'
 centre.setAttribute('aria-label',card.querySelector('.dismiss')?.getAttribute('aria-label')||'Esc')
 centre.onclick=()=>close(true)
 dial.append(centre)
 card.addEventListener('keydown',e=>{
  if(ring.hidden||e.isComposing)return
  if(e.key==='Escape'){
   e.preventDefault();e.stopImmediatePropagation()
   if(!e.repeat)close(true)
   return
  }
  if(!ring.contains(e.target as Node))return
  const step=e.key==='ArrowRight'||e.key==='ArrowDown'?1:e.key==='ArrowLeft'||e.key==='ArrowUp'?-1:0
  if(!step)return
  e.preventDefault();e.stopPropagation()
  choices[(choices.indexOf(document.activeElement as HTMLButtonElement)+4+step)%4].focus({preventScroll:true})
 },{signal,capture:true})
 card.addEventListener('cancel',e=>{
  if(!ring.hidden&&e.cancelable){e.preventDefault();e.stopImmediatePropagation();close(true)}
 },{signal,capture:true})
 card.addEventListener('pointerdown',e=>{
  const node=e.target as Element
  if(ring.hidden||pad.contains(node))return
  if(!ring.contains(node))close(false)
  else if(!node.closest('button'))close(true)
 },{signal,capture:true})
 // WebKit can blur a focused button on touch before dispatching its click.
 // Dismiss only once focus has actually moved to a different control.
 card.addEventListener('focusin',e=>{
  if(!ring.hidden&&e.target!==card&&e.target!==pad&&!ring.contains(e.target as Node))close(false)
 },{signal})
 return ()=>{
  if(!ring.hidden){close(true);return}
  origin=document.activeElement===pad?pad:canvas
  choices.forEach((b,i)=>{
   const target=originals[i]
   b.querySelector('span')!.textContent=target.getAttribute('aria-label')||target.textContent
   if(target===rotate)b.setAttribute('aria-pressed',target.getAttribute('aria-pressed')||'false')
  })
  ring.hidden=false
  pad.setAttribute('aria-expanded','true')
  ring.scrollIntoView({block:'nearest',behavior:'instant'})
  choices[0].focus({preventScroll:true})
 }
}
