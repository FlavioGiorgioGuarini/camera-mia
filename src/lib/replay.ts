import {controls,memorySound} from './audio'
import {wind,type MemoryObject} from './lift'
import {trace} from './objects-foley'
import {base} from './catalog'

type Viewer={canvas:HTMLCanvasElement;rotate:(count:number)=>void;close:()=>void}
type Desk={wound:()=>number;turns:(id:string)=>number;act:(id:string,count:number)=>void;spool:(distance:number)=>void;inspect:(id:string,label:string)=>Viewer}

// The visitor explicitly turns the object to set a side. Free inspection
// (orbiting it with a finger or the arrow keys) never advances the puzzle.
export function keepsake(body:HTMLElement,t:Record<string,string>,desk:Desk|undefined,id:MemoryObject,label:string){
 const tape=id==='tape',model=desk?.inspect(id,label+' · '+t.rotate)
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 let count=desk?.turns(id)??0,frame=0,distance=desk?.wound()??0,previous=0
 let sample:ReturnType<typeof memorySound>
 let contact:ReturnType<typeof memorySound>
 const panel=document.createElement('section')
 panel.className='keepsake';panel.setAttribute('aria-label',label)
 const photo=new Image();if(!tape)photo.src=base+'art/leon.webp';photo.alt=t.ring
 const fallback=document.createElement('div')
 fallback.className='tape'
 const visual=model?.canvas??(tape?fallback:photo)
 const strip=document.createElement('div')
 strip.className='memoryControls'
 const button=(name:string,run:()=>void)=>{
  const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=run
  strip.append(b);return b
 }
 const info=document.createElement('output')
 info.className='sideCode';info.dir='ltr';info.setAttribute('aria-live','polite')
 const traceBar=document.createElement('canvas'),paint=traceBar.getContext('2d')!
 traceBar.width=900;traceBar.height=70;traceBar.className='trace';traceBar.setAttribute('aria-hidden','true')
 const side=():0|1=>count%2?1:0
 function meter(time=0){
  paint.clearRect(0,0,900,70)
  const k=side()
  for(let i=0;i<180;i++){
   const height=2+31*trace(k,i/30)*(.4+.6*Math.abs(Math.sin(i*17)))
   paint.fillStyle=i/30<time?'#ff8b57':k?'#96dce5':'#e5d7c0'
   paint.fillRect(i*5,35-height,3,height*2)
  }
 }
 function advance(){
  if(!sample)return
  const t=sample.seconds()
  // Keep the winding position on stop and on a side change.
  const next=wind(side(),t)
  distance+=next-previous;previous=next
  desk?.spool(distance)
  if(!reduced)meter(t)
  if(t>=6||document.hidden){halt();return}
  frame=requestAnimationFrame(advance)
 }
 function halt(){
  cancelAnimationFrame(frame);frame=0
  if(!sample)return
  sample.stop();sample=undefined;previous=0
  play!.setAttribute('aria-pressed','false');play!.textContent=t.listen+' · 0:06'
  meter()
 }
 function refresh(){
  if(tape){
   info.value=side()?'B · 3 1 4 2':'A · DATA SISMIC #01'
   fallback.textContent=info.value;meter()
  }
 }
 const turn=button(t.rotate,()=>{
  halt()
  if(model&&photo.parentElement){photo.replaceWith(model.canvas);detail?.setAttribute('aria-pressed','false')}
  count++
  contact?.stop();contact=memorySound(id)
  desk?.act(id,count)
  if(model)model.rotate(count)
  else if(!tape)photo.style.transform='perspective(500px) rotateY('+(Math.sin(count)*38)+'deg)'
  else if(!reduced)fallback.animate([{transform:'rotateY(-80deg)'},{transform:'rotateY(0deg)'}],{duration:380,easing:'ease-out'})
  refresh()
  if(!tape||side())window.dispatchEvent(new CustomEvent('cm:inspect',{detail:id}))
 })
 turn.className='turnObject'
 const play=tape?button(t.listen+' · 0:06',()=>{
  if(sample){halt();return}
  refresh()
  if(!controls.fx){info.value+=' · '+t.effects+' 0%';return}
  contact?.stop()
  sample=memorySound('tape',side())
  if(!sample)return
  play!.textContent=t.stop;play!.setAttribute('aria-pressed','true')
  advance()
 }):undefined
 if(play){play.className='playTrace';play.setAttribute('aria-pressed','false')}
 const detail=!tape&&model?button(t.closeup,()=>{
  const show=!!model.canvas.parentElement
  if(show)model.canvas.replaceWith(photo)
  else photo.replaceWith(model.canvas)
  detail!.setAttribute('aria-pressed',String(show))
 }):undefined
 if(detail){detail.setAttribute('aria-pressed','false');detail.className='showDetail'}
 panel.append(visual,strip)
 if(tape){
  const caption=document.createElement('small');caption.textContent=t.demoTrace
  panel.append(info,traceBar,caption)
 }
 body.append(panel)
 refresh()
 if(tape&&side())window.dispatchEvent(new CustomEvent('cm:inspect',{detail:id}))
 function stopHidden(){if(document.hidden){halt();contact?.stop()}}
 document.addEventListener('visibilitychange',stopHidden)
 return ()=>{
  document.removeEventListener('visibilitychange',stopHidden)
  halt();contact?.stop();model?.close()
 }
}
