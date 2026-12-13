import {routeLabels} from './route-labels'
export function showcase(dialog:HTMLDialogElement,pause:()=>void,resume:()=>void){
 const labels=routeLabels(document.documentElement.lang)
 const get=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as E
 const sheets=get<HTMLTemplateElement>('cvData').content
 const sheet=(id:string)=>sheets.getElementById(id)!
 const viewport=get('showroom'),story=get('story'),main=get('storyMain')
 const bt=(s:string)=>dialog.querySelectorAll<HTMLButtonElement>(s)
 const lab=(s:string)=>s==='thm'||s==='boot'
 let viewer:ReturnType<typeof import('./relics').relics>|undefined
 let active='1',epoch=0
 function display(id:string){
  active=id==='2'?'thm':id
  const n=lab(active)?2:Number(active),page=sheet('cv-'+n)
  get('viewerIndex').textContent='0'+n+' / 09'
  const title=document.createElement('h2')
  title.setAttribute('aria-live','polite')
  title.textContent=lab(active)?(active==='thm'?'TryHackMe':'Boot.dev'):page.querySelector('summary b')!.textContent
  main.replaceChildren(title)
  const panel=lab(active)?sheet(active):null
  if(panel){
   const image=panel.querySelector('img')!.cloneNode(true) as HTMLImageElement
   image.loading='eager'
   main.prepend(image)
   const stamp=document.createElement('small');stamp.textContent='CV · 13.12.2026'
   main.append(panel.querySelector('strong')!.cloneNode(true),stamp)
  }
  page.querySelectorAll<HTMLElement>('.entry').forEach(e=>{
   if(!panel||e.dataset.group===active)main.append(e.cloneNode(true))
  })
  if(panel){
   main.append(panel.querySelector('a')!.cloneNode(true))
   const request=panel.querySelector('details')!.cloneNode(true) as HTMLDetailsElement
   request.open=true;main.append(request)
  }
  if(n===4)main.append(sheets.querySelector('[data-vision]')!.cloneNode(true))
  story.scrollTop=0
  for(const b of bt('[data-station]'))b.setAttribute('aria-pressed',String(b.dataset.station===active))
  for(const b of bt('[data-no]')){
   b.setAttribute('aria-pressed',String(Number(b.dataset.no)===n))
   if(Number(b.dataset.no)===n)b.parentElement!.scrollLeft=b.offsetLeft-b.parentElement!.offsetLeft-(b.parentElement!.clientWidth-b.offsetWidth)*.5
  }
  viewer?.set(active)
 }
 for(const b of bt('[data-no]')){
  b.setAttribute('aria-label',sheet('cv-'+b.dataset.no).querySelector('b')!.textContent!)
  b.onclick=()=>display(b.dataset.no!)
 }
 for(const b of bt('[data-station]'))b.onclick=()=>display(b.dataset.station!)
 const order=['1','thm','boot','3','4','5','6','7','8','9']
 const step=(d:number)=>display(order[(order.indexOf(active)+d+order.length)%order.length])
 get('past').onclick=()=>step(-1);get('future').onclick=()=>step(1)
 get('spin').onclick=()=>viewer?.spin()
 get('shut').onclick=()=>dialog.close()
 dialog.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();step(e.key==='ArrowRight'?1:-1)}
 }
 const dossier=get<HTMLDialogElement>('cvScreen'),inline=get('cvItem')
 let pageId='1'
 function release(){
  epoch++;viewer?.close();viewer=undefined
 }
 function unavailable(){
  release()
  dossier.classList.add('unavailable')
  dialog.classList.add('unavailable')
 }
 async function present(host:HTMLElement,id:string){
  if(viewer){viewer.mount(host);viewer.set(id);return}
  const token=++epoch
  try{
   const {relics}=await import('./relics')
   if(epoch!==token||!(host===inline?dossier:dialog).open)return
   viewer=relics(host,labels.drag,unavailable)
   viewer.set(id)
  }catch{if(token===epoch)unavailable()}
 }
 function preview(id:string){
  pageId=id
  if(dialog.open||!dossier.open||dossier.classList.contains('unavailable'))return
  void present(inline,pageId)
 }
 get('cvTurn').onclick=()=>viewer?.spin()
 get('cvZoom').onclick=()=>void open(pageId)
 dossier.addEventListener('close',()=>{if(!dialog.open&&!dossier.open)release()})
 dialog.onclose=()=>{
  if(dialog.open)return
  if(dossier.open)preview(pageId)
  else release()
  resume()
 }
 function open(id:string){
  pause();dialog.classList.remove('unavailable')
  if(!dialog.open)dialog.showModal()
  display(id);get('shut').focus()
  return present(viewport,active)
 }
 return Object.assign(open,{preview})
}
