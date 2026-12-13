// Populate from the nine public HTML chapters. Native text and scroll remain
// available even if 3D rendering stops, and the same actions open the exhibits.
export function reader(dialog:HTMLDialogElement,exhibit:(id:string)=>void,resume:()=>void){
 const scroll=dialog.querySelector<HTMLElement>('.cvScroll')!
 const index=dialog.querySelector<HTMLOutputElement>('output')!
 const stripe=dialog.querySelector<HTMLElement>('.cvProgress')!
 const sections:HTMLElement[]=[]
 const refresh=()=>{
  const edge=scroll.getBoundingClientRect().top+scroll.clientHeight*.37
  const n=sections.filter(s=>s.getBoundingClientRect().top<edge).length
  const span=Math.max(1,scroll.scrollHeight-scroll.clientHeight)
  index.value='0'+(scroll.scrollTop>=span-1?9:Math.max(n,1))+' / 09'
  stripe.style.transform='scaleX('+Math.min(1,(scroll.scrollTop+scroll.clientHeight)/scroll.scrollHeight)+')'
 }
 scroll.addEventListener('scroll',refresh,{passive:true})
 dialog.querySelector('button')!.onclick=()=>dialog.close()
 dialog.onclose=()=>{if(!dialog.open)resume()}
 return ()=>{
  if(!sections.length){
   for(const chapter of document.querySelectorAll('#cv .chapter')){
    const section=document.createElement('section')
    const title=document.createElement('h3')
    title.append(chapter.querySelector('summary span')!.cloneNode(true),chapter.querySelector('summary b')!.cloneNode(true))
    section.append(title)
    for(const entry of chapter.querySelectorAll('.entry,.j-more'))section.append(entry.cloneNode(true))
    for(const button of section.querySelectorAll<HTMLButtonElement>('[data-exhibit]')){
     button.onclick=()=>exhibit(button.dataset.exhibit!)
    }
    scroll.append(section);sections.push(section)
   }
  }
  dialog.showModal();scroll.scrollTop=0;refresh();scroll.focus({preventScroll:true})
 }
}
