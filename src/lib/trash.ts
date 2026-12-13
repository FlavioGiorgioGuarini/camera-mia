// One reversible slot. The notebook's saved value is owned by Notes alone.
export function trash(desk:HTMLElement,notes:HTMLTextAreaElement,signal:AbortSignal){
 const icon=desk.querySelector<HTMLButtonElement>('.macBin')!
 const panel=desk.querySelector<HTMLDialogElement>('#macTrash')!
 desk.append(panel)
 const button=(action:string)=>panel.querySelector<HTMLButtonElement>('[data-bin="'+action+'"]')!
 const move=button('move'),restore=button('restore'),clear=button('clear')
 const close=panel.querySelector<HTMLButtonElement>('.binClose')!
 const actions=panel.querySelector<HTMLElement>('.binActions')!
 const confirm=panel.querySelector<HTMLElement>('.binConfirm')!
 const empty=panel.querySelector<HTMLElement>('.binEmpty')!
 const temporary=panel.querySelector<HTMLElement>('.binTemp')!
 const preview=panel.querySelector('pre')!
 const key='camera.retro.notes-bin.1'
 const options={signal}
 let held='',saved=true
 function read(){
  if(!saved)return
  try{held=localStorage.getItem(key)??''}catch{saved=false}
 }
 function update(){
  icon.classList.toggle('hasNote',!!held)
  temporary.hidden=saved
  preview.textContent=panel.open?held:''
  preview.hidden=!held
  empty.hidden=!!held
  actions.hidden=false
  confirm.hidden=true
  move.hidden=!!held
  move.disabled=!notes.value
  restore.hidden=clear.hidden=!held
  restore.textContent=(notes.value?restore.dataset.swap:restore.dataset.normal)!
 }
 function focusAction(){
  ;(held?restore:move.disabled?close:move).focus({preventScroll:true})
 }
 function transfer(next:string,intoNotes?:string){
  // If another tab changed the contents, show the new text for review.
  const before=held
  read()
  if(before!==held){update();focusAction();return}
  if(saved){
   try{
    if(next)localStorage.setItem(key,next)
    else localStorage.removeItem(key)
   }catch{
    saved=false
    update()
    focusAction()
    return
   }
  }
  held=next
  if(intoNotes!==undefined){
   notes.value=intoNotes
   notes.dispatchEvent(new Event('input',{bubbles:true}))
  }
  update()
  // Keep the focus away from a freshly replaced action on double taps.
  close.focus({preventScroll:true})
 }
 function back(){
  if(confirm.hidden)panel.close()
  else{update();clear.focus()}
 }
 read();update()
 icon.addEventListener('click',()=>{
  if(panel.open)return
  read();panel.showModal();update();close.focus({preventScroll:true})
 },options)
 close.addEventListener('click',()=>panel.close(),options)
 panel.addEventListener('close',()=>{if(!panel.open)update()},options)
 panel.addEventListener('cancel',e=>{e.preventDefault();back()},options)
 window.addEventListener('keydown',e=>{
  if(panel.open&&e.key==='Escape'){
   e.preventDefault();e.stopImmediatePropagation();back()
  }
 },{signal,capture:true})
 move.addEventListener('click',()=>{
  if(panel.open&&!held&&notes.value)transfer(notes.value,'')
 },options)
 restore.addEventListener('click',()=>{
  if(panel.open&&held&&confirm.hidden)transfer(notes.value,held)
 },options)
 clear.addEventListener('click',()=>{
  if(!held||!panel.open)return
  actions.hidden=true;confirm.hidden=false;button('cancel').focus()
 },options)
 button('cancel').addEventListener('click',()=>{if(!confirm.hidden)back()},options)
 button('remove').addEventListener('click',()=>{
  if(panel.open&&held&&!confirm.hidden)transfer('')
 },options)
 window.addEventListener('storage',e=>{
  if(saved&&(e.key===key||e.key===null)){
   read();update()
   if(panel.open)close.focus()
  }
 },options)
 signal.addEventListener('abort',()=>{if(panel.open)panel.close();preview.textContent=''}, {once:true})
}
