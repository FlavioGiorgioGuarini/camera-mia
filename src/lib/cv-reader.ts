// Keep one readable document. The object in the facing plate follows the
// heading under the reader's eye, including keyboard and native touch scrolling.
export function reader(dialog:HTMLDialogElement,preview:(id:string)=>void,exhibit:(id:string)=>void,resume:()=>void){
 const scroll=dialog.querySelector<HTMLElement>('.cvScroll')!
 const index=dialog.querySelector<HTMLOutputElement>('output')!
 const tabs=dialog.querySelector<HTMLElement>('.cvTabs')!
 const sections:HTMLElement[]=[],buttons:HTMLButtonElement[]=[]
 let active=-1,shown='',pending=0
 const choose=(i:number)=>{
  const section=sections[i]
  scroll.scrollTop+=section.getBoundingClientRect().top-scroll.getBoundingClientRect().top
  refresh()
 }
 function refresh(){
  pending=0
  if(!dialog.open)return
  const top=scroll.getBoundingClientRect().top
  const edge=top+Math.min(150,scroll.clientHeight*.31)
  const n=scroll.scrollHeight-scroll.scrollTop-scroll.clientHeight<1?8:Math.max(0,sections.filter(s=>s.getBoundingClientRect().top<edge).length-1)
  let id=String(n+1)
  if(n===1){
   const boot=sections[1].querySelector<HTMLElement>('[data-group="boot"]')
   id=boot&&boot.getBoundingClientRect().top<top+scroll.clientHeight*.6?'boot':'thm'
  }
  if(n!==active){
   active=n
   index.value='0'+(n+1)+' / 09'
   buttons.forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)))
  }
  if(id!==shown){shown=id;preview(id)}
 }
 const queue=()=>{if(!pending&&dialog.open)pending=requestAnimationFrame(refresh)}
 scroll.addEventListener('scroll',queue,{passive:true})
 new ResizeObserver(queue).observe(scroll)
 dialog.querySelector<HTMLButtonElement>('.cvBar button')!.onclick=()=>dialog.close()
 dialog.onkeydown=e=>{
  if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
   e.preventDefault()
   const to=Math.max(0,Math.min(8,active+(e.key==='ArrowRight'?1:-1)))
   choose(to)
   if(tabs.contains(document.activeElement))buttons[to].focus({preventScroll:true})
  }
 }
 dialog.onclose=()=>{
  if(dialog.open)return
  cancelAnimationFrame(pending);pending=0;resume()
 }
 return ()=>{
  if(!sections.length){
   for(const chapter of document.querySelector<HTMLTemplateElement>('#cvData')!.content.querySelectorAll('.chapter')){
    const section=document.createElement('section'),title=document.createElement('h3')
    const no=sections.length,tab=document.createElement('button')
    const name=chapter.querySelector('summary b')!
    tab.textContent='0'+(no+1)
    tab.setAttribute('aria-label',tab.textContent+' · '+name.textContent)
    tab.title=name.textContent!
    tab.onclick=()=>choose(no)
    tabs.append(tab);buttons.push(tab)
    title.append(chapter.querySelector('summary span')!.cloneNode(true),name.cloneNode(true))
    section.append(title)
    for(const entry of chapter.querySelectorAll('.entry,.regulation,.j-more'))section.append(entry.cloneNode(true))
    for(const button of section.querySelectorAll<HTMLButtonElement>('[data-exhibit]')){
     button.onclick=()=>exhibit(button.dataset.exhibit!)
    }
    scroll.append(section);sections.push(section)
   }
  }
  active=-1;shown=''
  dialog.classList.remove('unavailable')
  dialog.showModal();scroll.scrollTop=0;refresh();scroll.focus({preventScroll:true})
 }
}
