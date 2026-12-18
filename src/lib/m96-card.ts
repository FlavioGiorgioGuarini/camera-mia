import {langs} from './catalog'
import {partsCard} from './parts-card'
import {partsLabels} from './parts-labels'
import type {PartsView} from './parts-view'
import {keyMap,switches,unit,footprint,indexOfKey,knobX,knobZ,caption,nativeCode,noteCodes,glyph} from './m96-layout.ts'
import {edit} from './m96-edit.ts'
import {keyAudio} from './m96-audio'
import type {keyboardView} from './m96-view'
import translations from './m96-labels.json'
import '../m96.css'

type Preview=ReturnType<typeof keyboardView>&{close:()=>void;detail:PartsView}
const mod=/^(Shift|Control|Meta|Alt|Fn)/
const notes=['D','E','F','G','A','B♭','C','D']
function node<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,cls=''){
 const e=document.createElement(tag);e.className=cls;parent.append(e);return e
}
function button(parent:HTMLElement,label:string,click:()=>void){
 const b=node('button',parent);b.type='button';b.textContent=label;b.onclick=click;return b
}
export function keyboardCard(host:HTMLElement,lang:string,preview?:Preview,onPress?:(note:number)=>void){
 const board=preview?.board
 const [type,music,layout,light,clear,zoom,prompt,numLabel,space,dialLabel]=translations[lang as keyof typeof translations]||translations.en
 const ui=node('section',host,'m96'),bar=node('div',ui,'m96-tools')
 const choice=node('select',bar)
 choice.setAttribute('aria-label',layout)
 for(const [code,label] of Object.entries({...langs,de:'Deutsch'})){
  const item=node('option',choice);item.value=code
  item.textContent=label+' · '+caption(code);item.selected=code===lang
 }
 const mode=button(bar,'♫ '+music,()=>{
  song=!song
  mode.setAttribute('aria-pressed',String(song));ui.classList.toggle('music',song)
  area.readOnly=song;area.setAttribute('aria-label',song?music:type)
  repaint();focus()
 })
 const zoomIn=button(bar,zoom,()=>{
  const active=bank.classList.toggle('zoom')
  zoomIn.setAttribute('aria-pressed',String(active));bank.scrollLeft=0
 })
 mode.setAttribute('aria-pressed','false');zoomIn.setAttribute('aria-pressed','false')
 const area=node('textarea',ui)
 area.setAttribute('aria-label',type);area.autocomplete='off';area.spellcheck=false
 area.setAttribute('autocorrect','off');area.autocapitalize='off';area.rows=2;area.placeholder=prompt
 const bank=node('div',ui,'m96-pan'),surface=node('div',bank,'m96-board')
 bank.dir='ltr';surface.setAttribute('role','group');surface.setAttribute('aria-label','GamaKay × FREEWOLF M96')
 if(preview)surface.append(preview.canvas)
 else surface.classList.add('flat')
 let closeDetail:(()=>void)|undefined
 if(preview){
  const detail=button(bar,partsLabels(lang)[0],()=>{
   if(closeDetail){
    closeDetail();closeDetail=undefined
   }else{
    reset()
    closeDetail=partsCard(ui,lang,preview.detail)
   }
   bank.hidden=!!closeDetail
   zoomIn.disabled=!!closeDetail
   detail.setAttribute('aria-pressed',String(!!closeDetail))
  })
  detail.setAttribute('aria-pressed','false')
 }
 const foot=node('div',ui,'m96-tools')
 const lamp=button(foot,light,()=>adjust(1))
 button(foot,clear,()=>{area.value='';reset();focus()})
 const info=node('output',foot)
 info.setAttribute('aria-live','off')
 const controller=new AbortController(),{signal}=controller
 let song=false,composing=false,langMap=keyMap(lang)
 let {num,cap,brightness}=board?.locked()||{num:true,cap:false,brightness:4}
 const sticky=new Set<string>(),physical=new Set<string>()
 const touch=new Map<number,{i:number,x:number,y:number,played:boolean,used?:boolean}>()
 const pulses=new Map<number,number>()
 const pad:HTMLButtonElement[]=[]
 const focus=()=>{if(matchMedia('(pointer:fine)').matches)area.focus({preventScroll:true})}
 function state(){
  lamp.textContent=light+' '+brightness+'/5'
  info.textContent=(num?'NUM · ':'')+(cap?'CAPS · ':'')+[...sticky].map(k=>switches[indexOfKey(k)]?.legend).join(' + ')+' '+(song?notes.join(' '):'')
  board?.leds(num,cap,brightness)
  for(const [i,b] of pad.entries()){
   const code=switches[i].code
   if(mod.test(code)||code==='CapsLock'||code==='NumLock')
    b.setAttribute('aria-pressed',String(code==='CapsLock'?cap:code==='NumLock'?num:sticky.has(code)))
  }
 }
 function adjust(step:number){
  brightness=(brightness+step+6)%6
  keyAudio(switches.length);state()
 }
 function repaint(){
  const language=choice.value
  langMap=keyMap(language)
  area.lang=language;area.dir=language==='ar'||language==='he'?'rtl':'ltr'
  board?.change(langMap,song)
  for(const [i,b] of pad.entries()){
   const {base,shift,alt}=langMap[i],code=switches[i].code
   const note=song?noteCodes.indexOf(code):-1
   const label=code==='Space'?space:base
   const labelText=(code.startsWith('Numpad')?numLabel+' ':'')+label+
    (base.toUpperCase()!==shift&&base!==shift?' / '+shift:'')+(alt?' / '+alt:'')+(note>=0?' ♫ '+notes[note]:'')
   b.lang=langMap[i].printable&&note<0?language:lang
   b.textContent=note>=0?notes[note]:base
   b.setAttribute('aria-label',labelText)
   b.title=labelText;b.classList.toggle('note',note>=0)
  }
  state()
 }
 function strike(i:number){
  const k=switches[i]
  if(!k)return
  const n=song?noteCodes.indexOf(k.code):-1
  pad[i].classList.add('down')
  board?.press(i,true)
  keyAudio(i,false,n);if(n>=0)onPress?.(n)
  clearTimeout(pulses.get(i))
  pulses.set(i,window.setTimeout(()=>{pad[i].classList.remove('down');pulses.delete(i)},132))
 }
 function release(i:number){
  if(!switches[i])return
  board?.press(i,false)
  if(!song)keyAudio(i,true)
 }
 function reset(){
  sticky.clear();physical.clear();touch.clear();board?.clear()
  state()
 }
 function typeKey(i:number){
  const {code}=switches[i]
  if(mod.test(code)){if(sticky.has(code))sticky.delete(code);else sticky.add(code);state();return}
  if(code==='NumLock')num=!num
  if(code==='CapsLock')cap=!cap
  if(code==='Escape'){reset();return}
  if(!song&&!composing){
   // A thumb can hold Shift while a second finger taps the letter.
   for(const held of touch.values()){
    const k=switches[held.i].code
    if(!held.played&&mod.test(k)){sticky.add(k);held.used=true}
   }
   const on=(key:string)=>sticky.has(key)||physical.has(key)
   const shift=on('ShiftLeft')||on('ShiftRight'),ctrl=on('ControlLeft')||on('ControlRight')||on('MetaLeft')
   const alt=on('AltRight')||on('AltLeft')
   const value=langMap[i].printable?glyph(langMap[i],shift,cap,alt):code.startsWith('Numpad')?langMap[i].base:''
   edit(area,choice.value,code,value,shift,ctrl&&!alt,num,on('Fn'))
   if(area.selectionEnd===area.value.length)area.scrollTop=area.scrollHeight
  }
  sticky.clear();state()
 }
 function hitArea(button:HTMLButtonElement,x:number,z:number,w:number,d:number){
  const [left,top,width,height]=footprint(x,z,w,d)
  Object.assign(button.style,{left:left*100+'%',top:top*100+'%',width:width*100+'%',height:height*100+'%'})
 }
 for(const [i,k] of switches.entries()){
  const b=node('button',surface,'m96-key');pad.push(b)
  b.type='button';b.tabIndex=i? -1:0;b.dataset.pos=String(i)
  hitArea(b,k.x,k.z,k.w*unit,k.d*unit)
  b.onclick=e=>{
   if(e.detail!==0)return
   strike(i);typeKey(i);release(i)
  }
  // One stop in the Tab order. Move between real switch centres with arrows.
  b.onkeydown=e=>{
   if(!e.key.startsWith('Arrow'))return
   e.preventDefault();e.stopPropagation()
   const horizontal=e.key==='ArrowRight'||e.key==='ArrowLeft'
   const sign=e.key==='ArrowRight'||e.key==='ArrowDown'?1:-1
   let target=i,distance=1e6
   for(const [j,q] of switches.entries()){
    const fwd=sign*(horizontal?q.x-k.x:q.z-k.z),cross=Math.abs(horizontal?q.z-k.z:q.x-k.x)
    const score=fwd+cross*3
    if(fwd>.008&&score<distance){target=j;distance=score}
   }
   b.tabIndex=-1;pad[target].tabIndex=0;pad[target].focus()
  }
 }
 const dial=button(surface,'',()=>adjust(1));dial.className='m96-key dial'
 dial.setAttribute('aria-label',dialLabel+' · '+light)
 hitArea(dial,knobX,knobZ,.027,.027)
 dial.addEventListener('wheel',e=>{e.preventDefault();adjust(e.deltaY<0?1:-1)},{passive:false,signal})
 const at=(e:PointerEvent)=>{
  const el=document.elementFromPoint(e.clientX,e.clientY)
  return el instanceof HTMLButtonElement&&surface.contains(el)&&el.dataset.pos?Number(el.dataset.pos):-1
 }
 surface.addEventListener('pointerdown',e=>{
  if(e.button!==0)return
  const i=at(e)
  if(i<0||composing)return
  // Touch can turn into a scroll at either zoom level. Commit ordinary
  // keys only after a tap, while preserving instant notes and mouse input.
  const played=e.pointerType==='mouse'||song
  if(e.pointerType==='mouse'){e.preventDefault();focus()}
  surface.setPointerCapture(e.pointerId)
  touch.set(e.pointerId,{i,x:e.clientX,y:e.clientY,played})
  if(played){strike(i);typeKey(i)}
 },{signal})
 surface.addEventListener('pointermove',e=>{
  const held=touch.get(e.pointerId)
  if(!held)return
  if(!held.played){
   if(Math.hypot(e.clientX-held.x,e.clientY-held.y)>9)touch.delete(e.pointerId)
   return
  }
  if(!song)return
  const i=at(e)
  if(i<0||held.i===i)return
  release(held.i);held.i=i;strike(i)
 },{signal})
 function up(e:PointerEvent){
  const held=touch.get(e.pointerId)
  if(!held)return
  touch.delete(e.pointerId)
  if(!held.played){
   if(e.type!=='pointerup'||Math.hypot(e.clientX-held.x,e.clientY-held.y)>9)return
   strike(held.i);if(!held.used)typeKey(held.i)
  }
  release(held.i)
 }
 for(const type of ['pointerup','pointercancel','lostpointercapture'] as const)surface.addEventListener(type,up,{signal})
 // Only the deliberately focused scratchpad sees physical key events.
 // Leave all ordinary edits, paste, accents, dead keys and IME to the browser.
 area.addEventListener('compositionstart',()=>{composing=true},{signal})
 area.addEventListener('compositionend',()=>{composing=false},{signal})
 area.addEventListener('keydown',e=>{
  // Some IMEs report 229 on the boundary event even with isComposing false.
  if(e.isComposing||composing||e.keyCode===229||e.key==='Process'||e.key==='Dead'){
   if(e.key==='Escape')e.stopPropagation()
   return
  }
  const code=nativeCode(e.code),i=indexOfKey(code)
  if(i<0)return
  if(!e.repeat){physical.add(code);strike(i)}
  if(code==='CapsLock'||code==='NumLock'){
   if(code==='CapsLock')cap=e.getModifierState('CapsLock')
   else num=e.getModifierState('NumLock')
   state()
  }
  if(!e.ctrlKey&&!e.metaKey&&!e.altKey&&(/^F\d+$/.test(code)||song&&noteCodes.includes(code)))e.preventDefault()
 },{signal})
 area.addEventListener('keyup',e=>{
  const code=nativeCode(e.code)
  if(physical.delete(code))release(indexOfKey(code))
 },{signal})
 area.addEventListener('blur',()=>{physical.clear();composing=false;board?.clear()},{signal})
 window.addEventListener('blur',reset,{signal})
 document.addEventListener('visibilitychange',()=>{if(document.hidden)reset()},{signal})
 choice.onchange=()=>{reset();repaint();focus()}
 repaint();focus()
 return ()=>{
  controller.abort()
  for(const handle of pulses.values())clearTimeout(handle)
  touch.clear();physical.clear();sticky.clear()
  area.value=''
  board?.clear();board?.change(keyMap(lang),false)
  closeDetail?.()
  preview?.close();ui.remove()
 }
}
