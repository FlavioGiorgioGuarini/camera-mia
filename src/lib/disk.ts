export function diskWindow(desk:HTMLElement,signal:AbortSignal){
 const win=desk.querySelector<HTMLElement>('#systemFolder')!
 const bar=win.querySelector<HTMLElement>('.folderTitle')!
 const files=win.querySelector<HTMLElement>('.macFiles')!
 const zoom=win.querySelector<HTMLButtonElement>('[data-command=zoomDisk]')!
 const change=win.querySelector<HTMLButtonElement>('.diskInfo button')!
 function reset(){
  win.style.removeProperty('left');win.style.removeProperty('top')
  win.classList.remove('moved')
 }
 let drag:{id:number,dx:number,dy:number}|undefined
 bar.addEventListener('pointerdown',e=>{
  if((e.target as Element).closest('button')||e.button!==0||win.classList.contains('max'))return
  const r=win.getBoundingClientRect()
  drag={id:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top}
  bar.setPointerCapture(e.pointerId)
 },{signal})
 bar.addEventListener('pointermove',e=>{
  if(drag?.id!==e.pointerId)return
  const minY=desk.querySelector('.retroBar')!.getBoundingClientRect().bottom
  const right=desk.clientWidth-win.offsetWidth
  const bottom=desk.clientHeight-win.offsetHeight
  win.classList.add('moved')
  win.style.left=Math.max(0,Math.min(right,e.clientX-drag.dx))+'px'
  win.style.top=Math.max(minY,Math.min(bottom,e.clientY-drag.dy))+'px'
 },{signal})
 bar.addEventListener('lostpointercapture',()=>{drag=undefined},{signal})
 window.addEventListener('resize',reset,{signal})
 bar.addEventListener('dblclick',e=>{if(!(e.target as Element).closest('button'))zoom.click()},{signal})
 files.addEventListener('keydown',e=>{
  if(!['ArrowRight','ArrowLeft','ArrowUp','ArrowDown'].includes(e.key))return
  e.preventDefault();e.stopPropagation()
  const items=Array.from(files.querySelectorAll('button'))
  const from=items.indexOf(e.target as HTMLButtonElement)
  items[(from+items.length+(['ArrowRight','ArrowDown'].includes(e.key)?1:-1))%items.length].focus()
 },{signal})
 return (button:HTMLButtonElement)=>{
  const command=button.dataset.command
  if(command==='hideDisk'){
   win.hidden=true
   desk.querySelector<HTMLButtonElement>('#macDisk')!.focus({preventScroll:true})
   return
  }
  win.hidden=false
  if(command==='zoomDisk'||command==='disk'){
   reset()
   const full=command==='zoomDisk'&&!win.classList.contains('max')
   win.classList.toggle('max',full)
   zoom.setAttribute('aria-label',(full?zoom.dataset.shrink:zoom.dataset.grow)!)
   if(command==='disk')desk.querySelector<HTMLButtonElement>('#cameraFile')!.focus({preventScroll:true})
   return
  }
  const list=button===change?!win.classList.contains('list'):command==='list'
  win.classList.toggle('list',list)
  for(const item of desk.querySelectorAll<HTMLElement>('[data-command=list],[data-command=icons]')){
   item.setAttribute('aria-pressed',String((item.dataset.command==='list')===list))
  }
  change.setAttribute('aria-label',(list?change.dataset.icons:change.dataset.list)!)
  files.scrollTop=0
 }
}
