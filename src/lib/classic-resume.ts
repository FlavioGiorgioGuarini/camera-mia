import {chooseLanguage,returnToFile} from './letters'
import {direction} from './cv-edition'
import {containTabOrder} from './focus-dialog'

export function resumeWindow(desk:HTMLElement,signal:AbortSignal){
 const win=desk.querySelector<HTMLDialogElement>('#macCV')!
 const content=win.querySelector<HTMLElement>('.paperText')!
 const index=win.querySelector<HTMLElement>('.paperIndex')!
 const picker=win.querySelector<HTMLSelectElement>('.sheetPicker')!
 const download=win.querySelector('details')!
 const prev=win.querySelector<HTMLButtonElement>('.prevSheet')!
 const next=win.querySelector<HTMLButtonElement>('.nextSheet')!
 const status=win.querySelector('output')!
 containTabOrder(win,signal)
 returnToFile(desk,win,'#resumeFile',signal)
 // The nested dialog trap uses preventScroll. Reveal only the focused
 // control in the document, including PDF choices on short screens.
 win.addEventListener('focusin',event=>{
  const target=event.target as HTMLElement
  if(!download.contains(target))download.open=false
  if(target.matches('.paperIndex button, .resFiles a, .paperText a')){
   target.scrollIntoView({block:'nearest',inline:'nearest'})
  }
 },{signal})
 // The first edition is embedded in the Mac, independent of the network.
 let edition=document.documentElement.lang
 let sections=Array.from(document.querySelector<HTMLTemplateElement>('#cvData')!.content.querySelectorAll('.chapter'),chapter=>({
  title:chapter.querySelector('summary b')!.textContent!,
  entries:Array.from(chapter.querySelectorAll('.entry'),row=>[row.querySelector('h4')!.textContent!,row.querySelector('p')!.textContent!])
 }))
 let privacy=document.querySelector<HTMLTemplateElement>('#cvData')!.content.querySelector('.regulation')!.textContent!
 let page=0
 function read(i:number){
  if(!sections[i])return
  const focused=document.activeElement
  page=i
  const {title,entries}=sections[i]
  content.dir=index.dir=picker.dir=direction(edition)
  content.lang=index.lang=picker.lang=edition
  content.querySelector('h2')!.textContent=title
  content.querySelector('.paperEntries')!.replaceChildren(...entries.map(([key,text])=>{
   const div=document.createElement('div')
   const h=document.createElement('h3'),p=document.createElement('p')
   h.textContent=key;p.textContent=text;div.append(h,p);return div
  }))
  if(i===sections.length-1){
   const gdpr=document.createElement('p');gdpr.className='regulation'
   gdpr.textContent=privacy
   content.querySelector('.paperEntries')!.append(gdpr)
  }
  picker.selectedIndex=page
  prev.disabled=i===0;next.disabled=i===sections.length-1
  status.value='0'+(i+1)+' / 09'
  for(const [k,item] of Array.from(index.children).entries()){
   if(k===i)item.setAttribute('aria-current','page')
   else item.removeAttribute('aria-current')
  }
  content.scrollTop=0
  download.open=false
  if(win.open){
   const tab=index.children[i] as HTMLButtonElement
   // The end-of-page contact is now off screen. Keep Enter from activating
   // an invisible mail link after a keyboard page change.
   const insidePage=focused!==content&&content.contains(focused)
   if(index.contains(focused))tab.focus()
   else if(insidePage||(focused===prev&&prev.disabled)||(focused===next&&next.disabled))content.focus({preventScroll:true})
   tab.scrollIntoView({block:'nearest',inline:'nearest'})
  }
 }
 function populate(){
  index.replaceChildren();picker.replaceChildren()
  sections.forEach(({title},i)=>{
   const tab=document.createElement('button')
   const n=document.createElement('span')
   n.textContent='0'+(i+1)
   tab.append(n,title);tab.onclick=()=>read(i);index.append(tab)
   picker.add(new Option('0'+(i+1)+'  '+title,String(i)))
  })
  read(page)
 }
 chooseLanguage(win,signal,(code,copy)=>{
  edition=code;sections=copy.sections;privacy=copy.privacy
  const files=download.querySelector('.cvEditions')!
  files.prepend(files.querySelector('[data-pdf="'+code+'"]')!)
  populate()
 })
 download.addEventListener('toggle',()=>{if(download.open)download.querySelector('.resFiles')!.scrollTop=0},{signal})
 picker.addEventListener('change',()=>read(picker.selectedIndex),{signal})
 prev.addEventListener('click',()=>read(page-1),{signal})
 next.addEventListener('click',()=>read(page+1),{signal})
 win.querySelector('#macClose')!.addEventListener('click',()=>win.close(),{signal})
 win.addEventListener('click',e=>{
  if(!(e.target as Element).closest('details'))download.open=false
  // Prevent a tap on a page control reaching the desktop underneath.
  e.stopPropagation()
 },{signal})
 function dismissFiles(event:Event){
  if(!download.open||!event.cancelable)return false
  event.preventDefault()
  download.open=false
  download.querySelector('summary')!.focus()
  return true
 }
 // System Back and the gamepad send cancel, a keyboard sends Escape.
 win.addEventListener('cancel',dismissFiles,{signal})
 win.addEventListener('keydown',e=>{
  e.stopPropagation()
  if(e.key==='Escape'&&dismissFiles(e))return
  if(e.target instanceof HTMLSelectElement||download.open||e.altKey||e.ctrlKey||e.metaKey)return
  if((e.key==='Home'||e.key==='End')&&content.contains(e.target as Node))return
  const to=({'ArrowRight':page+1,'ArrowLeft':page-1,Home:0,End:8} as Record<string,number>)[e.key]
  if(typeof to==='number'){e.preventDefault();read(to)}
 },{signal})
 signal.addEventListener('abort',()=>{if(win.open)win.close();index.replaceChildren()},{once:true})
 return ()=>{
  if(win.open)return
  populate()
  win.showModal()
  content.scrollTop=0
 }
}
