import {setHidden} from './hud-state'
import type {World} from './api'
import {budgetMs,quickMs,displayTime,frieze,type performanceState} from './theatre-state.ts'
import type {theatreCopy} from './theatre-copy'
import script from './theatre-text.json' with {type:'json'}
import style from './theatre.css?inline'

type State=ReturnType<typeof performanceState>['state']
type Copy=ReturnType<typeof theatreCopy>
const pad=(n:number)=>String(n).padStart(2,'0')
function node<K extends keyof HTMLElementTagNameMap>(parent:HTMLElement,tag:K,cls:string,content=''){
 const e=document.createElement(tag);e.className='ix-'+cls;e.textContent=content;parent.append(e)
 return e
}
export function theatreHud(w:World,s:State,c:Copy){
 const root=node(w.ui!,'div','overlay')
 node(root,'style','theme',style)
 const clock=node(root,'div','clock'),time=node(clock,'b','time'),count=node(clock,'small','count')
 const needle=node(clock,'i','needle');needle.setAttribute('aria-hidden','true')
 clock.dir='ltr';clock.setAttribute('aria-live','off')
 const parts=c.areas.map((a,i)=>{
  const segment=node(clock,'i','notch')
  segment.style.transform='rotate('+i*360/23+'deg)'
  return segment
 })
 const paper=node(root,'section','paper');paper.dir='auto'
 const head=node(paper,'b','heading')
 const phrase=node(paper,'p','message')
 const final=node(paper,'strong','frieze');final.lang='it';final.dir='ltr'
 const signature=node(paper,'small','signature','FGG · Bari · XII 2026')
 const arrow=node(root,'div','arrow','↑');arrow.setAttribute('aria-hidden','true')
 const card=node(root,'div','slip')
 const seal=node(card,'span','engraving')
 seal.setAttribute('aria-hidden','true')
 const glyph=node(card,'strong','serial'),label=node(card,'div','copy')
 label.dir='auto';card.setAttribute('role','status');card.setAttribute('aria-atomic','true')
 let last=-1,shown=0
 function reveal(){
  head.textContent=c.won;phrase.textContent=c.assembly
  final.textContent=frieze(script.it.graffiti,s.found)
  const elapsed=budgetMs-s.remaining
  signature.textContent=(w.it?'':c.reveal+'\n')+'FGG · Bari · XII 2026\n'+
   (elapsed<=quickMs?'★ ':'')+displayTime(elapsed)+' · 23 / 23'
 }
 function insert(id:number){
  if(!w.reduced){
   parts[id-1].animate([{filter:'brightness(3)'},{filter:'brightness(1)'}],{duration:620})
   glyph.animate([{transform:'scale(1.65) rotate(-12deg)'},{transform:'scale(1) rotate(0)'}],{duration:580})
  }
 }
 function update(direction?:number){
  const search=s.phase==='search'
  setHidden(clock,!search)
  const id=s.inscription
  setHidden(card,!id)
  if(shown!==id){
   shown=id
   seal.replaceChildren()
   if(id){
    const path=(n:number,r:number,k:number)=>Array.from({length:n},(_,i)=>{
     const a=2*Math.PI*i*k/n-Math.PI/2
     return (i?'L':'M')+(32+r*Math.cos(a)).toFixed(2)+' '+(32+r*Math.sin(a)).toFixed(2)
    }).join('')+'Z'
    const n=5+id%6
    seal.innerHTML='<svg viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.7"><circle cx="32" cy="32" r="30"/><path d="'+path(n,26,1)+' '+path(n,26,2)+' '+path(3+Math.floor(id/6),12,1)+'"/><circle cx="32" cy="32" r="3" fill="currentColor"/></svg>'
    seal.style.color='hsl('+(id*47%360)+' 80% 75%)'
   }
   card.classList.toggle('ix-coda',s.phase==='resolve'&&!!id)
   glyph.textContent=id?pad(id):'';label.textContent=id?c.graffiti[id-1]:''
  }
  setHidden(arrow,!search||!s.hints||direction===undefined)
  if(!arrow.hidden)arrow.style.transform='rotate('+direction+'rad)'
  // Leave the centre of the frame clear for Flavio's closing address.
  setHidden(paper,s.phase!=='won')
  if(!paper.hidden&&!head.textContent)reveal()
  if(!search)return
  const digits=displayTime(s.remaining)
  if(time.textContent!==digits){
   time.textContent=digits
   needle.style.transform='rotate('+(135-270*s.remaining/budgetMs)+'deg)'
   clock.classList.toggle('ix-critical',s.remaining<180_000)
  }
  if(last!==s.found.size){
   last=s.found.size;count.textContent=pad(last)+' / 23'
   parts.forEach((e,i)=>e.classList.toggle('ix-in',s.found.has(i+1)))
  }
 }
 function programme(panel:HTMLElement){
  for(const key of ['hints','auto','empty'] as const){
   if(key==='empty'&&s.phase!=='tour')continue
   const button=node(panel,'button','option')
   const caption=()=>{
    button.setAttribute('aria-pressed',String(s[key]))
    button.textContent=key==='empty'?s.empty?c.full:c.empty:key==='auto'?c.auto:c.guide
   }
   caption();button.onclick=()=>{s[key]=!s[key];caption()}
  }
  const details=node(panel,'details','book');details.dir='auto'
  node(details,'summary','summary',c.programme)
  node(details,'strong','frieze',frieze(script.it.graffiti,s.found)).dir='ltr'
  const list=node(details,'ol','list')
  c.areas.forEach((a,i)=>{
   const item=node(list,'li','item')
   node(item,'b','where',a)
   if(s.found.has(i+1))node(item,'p','verse',c.graffiti[i])
  })
  if(s.found.size===23)node(details,'p','assembly',c.reveal+' · '+c.assembly)
 }
 return {update,insert,programme,dispose(){root.remove()}}
}
