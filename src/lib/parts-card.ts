import type {PartsView} from './parts-view'
import {followPointer} from './follow-pointer'
import type {MxControl} from './mx-master'
import {partsLabels} from './parts-labels'
import {keyAudio} from './m96-audio'
import {award} from './awards-game'
import {assemblySound} from './exploded-audio'
import {mxNotes} from './mx-notes'
import {mxRing} from './mx-ring'
import '../parts.css'

function element<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,cls=''){
 const e=document.createElement(tag);e.className=cls;parent.append(e);return e
}
function button(parent:HTMLElement,label:string,fn:()=>void){
 const b=element('button',parent)
 b.type='button';b.textContent=label;b.onclick=fn
 return b
}
const expandLabels:Record<string,string>={
 it:'Vista immersiva',en:'Immersive view',fr:'Vue immersive','pt-BR':'Visualização imersiva',es:'Vista inmersiva',
 ja:'没入表示','zh-Hans':'沉浸视图',ar:'عرض غامر',he:'תצוגה סוחפת',ko:'몰입형 보기',sw:'Onyesho pana',
 pl:'Widok immersyjny',ru:'Режим погружения',uk:'Режим занурення'
}

// Keep the same preview, camera, selected part and guide timeline across
// layout changes. The device controls stay in the compact inspector.
function immersive(pane:HTMLElement,bar:HTMLElement,lang:string,signal:AbortSignal){
 const card=pane.closest('dialog')
 if(!card)return
 const toggle=button(bar,expandLabels[lang]??expandLabels.en,()=>set(!pane.hasAttribute('data-wide')))
 toggle.className='parts-wide'
 toggle.setAttribute('aria-pressed','false')
 let previous=0
 function set(on:boolean){
  if(!card)return
  if(on)previous=card.scrollTop
  pane.toggleAttribute('data-wide',on)
  toggle.setAttribute('aria-pressed',String(on))
  toggle.focus({preventScroll:true})
  card.scrollTop=on?0:previous
 }
 card.addEventListener('keydown',e=>{
  if(e.key!=='Escape'||e.isComposing||!pane.hasAttribute('data-wide'))return
  e.preventDefault();e.stopPropagation()
  if(!e.repeat)set(false)
 },{signal,capture:true})
 card.addEventListener('cancel',e=>{
  if(!pane.hasAttribute('data-wide')||!e.cancelable)return
  e.preventDefault();set(false)
 },{signal})
}
export function partsCard(host:HTMLElement,lang:string,view:PartsView){
 const [title,spread,close,all,transparent,rotate,home,zoom,hint,notice,...keyboard]=partsLabels(lang)
 const open=view.mouse&&lang==='it'?'Decostruzione':spread
 const controller=new AbortController(),{signal}=controller
 const pane=element('section',host,'parts-view'),bar=element('div',pane,'parts-tools')
 const {canvas}=view
 canvas.setAttribute('aria-label',title+'. '+hint)
 const names=view.names(lang,keyboard)
 const audio=view.mouse?assemblySound():undefined
 let extended=false,ghost=false,spin=false,earned=false
 const expand=button(bar,open,()=>show(!extended))
 const picker=element('select',bar)
 picker.setAttribute('aria-label',all)
 for(const name of [all,...names])element('option',picker).textContent=name
 picker.onchange=()=>show(picker.selectedIndex>0||extended)
 const trace=button(bar,transparent,()=>{ghost=!ghost;show(extended)})
 const spinButton=button(bar,rotate,()=>{
  spin=!spin;view.rotate(spin);spinButton.setAttribute('aria-pressed',String(spin))
 })
 const restore=button(bar,home,reset)
 pane.append(canvas)
 const footer=element('div',pane,'parts-tools')
 const magnify=element('label',footer)
 magnify.textContent=zoom
 const slider=element('input',magnify)
 slider.type='range';slider.min='1';slider.max='3';slider.step='.05';slider.value='1'
 slider.oninput=()=>view.zoom(Number(slider.value))
 const info=element('output',footer)
 info.setAttribute('aria-live','polite')
 let motion:HTMLInputElement|undefined,note:HTMLElement|undefined,opacity:HTMLInputElement|undefined
 if(view.mouse){
  const rail=element('div',pane,'parts-track')
  const label=element('label',rail)
  label.textContent=open
  motion=element('input',label)
  motion.type='range';motion.min='0';motion.max='1000';motion.value='0'
  motion.oninput=()=>{
   const value=Number(motion!.value)/1000
   picker.selectedIndex=0;show(value>0)
   view.scrub(value)
  }
  const veil=element('label',rail)
  veil.textContent=transparent;veil.hidden=true
  opacity=element('input',veil)
  opacity.type='range';opacity.min='1';opacity.max='40';opacity.value='9'
  opacity.oninput=()=>view.opacity(Number(opacity!.value)/100)
  note=element('div',pane,'parts-note')
  note.hidden=true
  view.connect(lang,names,(t,silent)=>{
   motion!.value=String(Math.round(t*1000))
   motion!.setAttribute('aria-valuetext',Math.round(100*t)+'%')
   audio?.tick(t,silent)
  })
 }
 const actionButtons=new Map<MxControl,HTMLButtonElement>()
 let toggleRing:(()=>void)|undefined
 function show(opened:boolean){
  audio?.stop()
  extended=opened
  if(!extended)picker.selectedIndex=0
  trace.disabled=picker.selectedIndex===0
  if(trace.disabled)ghost=false
  expand.textContent=extended?close:open
  expand.setAttribute('aria-pressed',String(extended))
  trace.setAttribute('aria-pressed',String(ghost))
  view.show(extended,picker.selectedIndex-1,ghost)
  info.textContent=extended?picker.selectedOptions[0].textContent:hint
  if(note&&view.parts&&opacity){
   const piece=view.parts[picker.selectedIndex-1]
   note.hidden=!piece
   note.textContent=piece?mxNotes(lang,piece):''
   opacity.parentElement!.hidden=!ghost
  }
  if(extended&&!earned){earned=true;award('object','exploded')}
 }
 function reset(){
  cancel()
  view.reset();slider.value='1'
  if(opacity){opacity.value='9';view.opacity(.09)}
  spin=false;spinButton.setAttribute('aria-pressed','false')
  show(false)
 }
 function input(control:MxControl,amount=1){
  const state=view.hit(control,amount)
  if(!state)return
  const label=view.label(lang,control)
  info.textContent=label+(control==='easy'?' · '+(state.slot+1):control==='power'?(state.on?' ●':' ○'):'')
  actionButtons.get('mode')?.setAttribute('aria-pressed',String(state.ratchet))
  actionButtons.get('power')?.setAttribute('aria-pressed',String(state.on))
  keyAudio(control==='middle'?13:0)
  if(control==='haptic'&&state.on)toggleRing?.()
 }
 if(view.mouse){
  const bank=element('div',pane,'parts-keys')
  for(const key of view.controls){
   const b=button(bank,view.label(lang,key),()=>input(key))
   actionButtons.set(key,b)
  }
  toggleRing=mxRing(pane,actionButtons.get('haptic')!,canvas,expand,spinButton,restore,signal)
  immersive(pane,bar,lang,signal)
  bar.append(restore)
  canvas.addEventListener('wheel',e=>{
   if(e.ctrlKey||document.activeElement!==canvas)return
   e.preventDefault()
   const thumb=e.shiftKey||Math.abs(e.deltaX)>Math.abs(e.deltaY)
   input(thumb?'thumbWheel':'wheel',Math.sign(thumb&&e.deltaX?e.deltaX:e.deltaY))
  },{signal,passive:false})
  canvas.addEventListener('contextmenu',e=>e.preventDefault(),{signal})
 }
 element('small',pane).textContent=notice
 let grab:{id:number,x:number,y:number,moved:boolean,button:number,touch:boolean}|undefined
 let pinch:{id:number,x:number,y:number,gap:number,scale:number}|undefined
 let release:(()=>void)|undefined,releasePinch:(()=>void)|undefined
 function cancel(){
  const first=release,second=releasePinch
  release=releasePinch=undefined
  grab=pinch=undefined
  first?.();second?.()
 }
 canvas.addEventListener('pointerdown',e=>{
  if(grab){
   if(view.mouse&&!pinch&&grab.touch&&e.pointerType==='touch'&&grab.id!==e.pointerId){
    grab.moved=true
    pinch={id:e.pointerId,x:e.clientX,y:e.clientY,gap:Math.max(1,Math.hypot(grab.x-e.clientX,grab.y-e.clientY)),scale:Number(slider.value)}
    releasePinch=followPointer(canvas,e,move,cancel)
   }
   return
  }
  if((!view.mouse&&e.button!==0)||e.button>2)return
  e.preventDefault()
  canvas.focus({preventScroll:true})
  grab={id:e.pointerId,x:e.clientX,y:e.clientY,moved:false,button:e.button,touch:e.pointerType==='touch'}
  release=followPointer(canvas,e,move,finish)
 },{signal})
 canvas.addEventListener('pointermove',e=>{
  if(!grab&&view.mouse&&extended&&e.pointerType==='mouse'){
   const r=canvas.getBoundingClientRect()
   view.hover((e.clientX-r.left)/r.width,(e.clientY-r.top)/r.height)
  }
 },{signal})
 function move(e:PointerEvent){
  if(!grab)return
  if(pinch){
   const finger=e.pointerId===grab.id?grab:pinch
   finger.x=e.clientX;finger.y=e.clientY
   slider.value=String(pinch.scale*Math.hypot(grab.x-pinch.x,grab.y-pinch.y)/pinch.gap)
   view.zoom(Number(slider.value));return
  }
  if(e.pointerId!==grab.id)return
  const dx=e.clientX-grab.x,dy=e.clientY-grab.y
  if(!grab.moved&&Math.hypot(dx,dy)<5)return
  grab.moved=true;grab.x=e.clientX;grab.y=e.clientY
  view.turn(dx*.011,dy*.011)
 }
 function finish(e?:PointerEvent){
  const released=grab
  cancel()
  if(!e||!released||released.moved||Math.hypot(e.clientX-released.x,e.clientY-released.y)>=5)return
  const rect=canvas.getBoundingClientRect()
  if(!rect.width||!rect.height||e.clientX<rect.left||e.clientX>rect.right||e.clientY<rect.top||e.clientY>rect.bottom)return
  if(released.button){input(released.button===2?'right':'middle');return}
  const hit=view.pick((e.clientX-rect.left)/rect.width,(e.clientY-rect.top)/rect.height)
  if(hit?.control)input(hit.control)
  else if(hit?.key!==undefined){view.key(hit.key);keyAudio(hit.key)}
  else if(hit?.part!==undefined&&extended){
   picker.selectedIndex=picker.selectedIndex===hit.part+1?0:hit.part+1
   show(true)
  }else if(view.mouse&&!extended)input('left')
 }
 canvas.addEventListener('pointerleave',()=>view.hover(-1,-1),{signal})
 canvas.addEventListener('keydown',e=>{
  const x=Number(e.key==='ArrowRight')-Number(e.key==='ArrowLeft')
  const y=Number(e.key==='ArrowDown')-Number(e.key==='ArrowUp')
  if(x||y){e.preventDefault();view.turn(x*.14,y*.14)}
  if(e.key==='Home'){e.preventDefault();reset()}
 },{signal})
 reset()
 return ()=>{controller.abort();cancel();audio?.stop();view.connect(lang,[]);view.reset();pane.remove()}
}
