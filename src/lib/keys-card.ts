import {keysStage,type KeysMode} from './keys-stage'
import {profiles,lxPads,lxZones,type InstrumentId} from './profiles'
import {keysCopy,type KeyPart} from './keys-copy'
import {keysPlay,noteName,type Source} from './keys-play'
import {keyPresets} from './keys-synth'
import {bindKeysInput} from './keys-input'
import {controlLabel,controlRest,controlsFor,keywavePitch} from './keys-controls.ts'
import style from './keys-card.css?inline'

const clamp=(v:number)=>Math.max(0,Math.min(v,1))
const keys='AWSEDFTGYHUJKOLP'
const modes=['play','inspect','explode','cover'] as const
const devices=['m','rise','lx'] as const
type Stage=ReturnType<typeof keysStage>
type Touch={x:number,y:number,hit:ReturnType<Stage['pick']>,key?:number,touch:boolean}
export function keysCard(body:HTMLElement,lang:string,initial:InstrumentId,reduced:boolean,source:Source){
 const copy=keysCopy(lang),abort=new AbortController(),{signal}=abort
 function el<K extends keyof HTMLElementTagNameMap>(parent:HTMLElement,tag:K,cls='',text=''){
  const node=document.createElement(tag);node.className=cls;node.textContent=text;parent.append(node);return node
 }
 function button(parent:HTMLElement,label:string,fn:()=>void){
  const node=el(parent,'button','',label);node.type='button';node.onclick=fn;return node
 }
 function pressed(node:HTMLElement,active:boolean){node.setAttribute('aria-pressed',String(active))}
 const root=el(body,'section','keys-lab')
 const heading=body.closest('dialog')?.querySelector('h2')
 if(heading)heading.textContent=copy.title
 el(root,'style','',style)
 const tabs=el(root,'div','kl-tabs')
 const models=devices.map((v,i)=>{
  const b=button(tabs,profiles[v].name,()=>load(v));b.dataset.device=v
  b.dir='ltr';b.dataset.index='0'+(i+1)
  return b
 })
 const strip=el(root,'div','kl-strip')
 const bar=el(strip,'div','kl-row')
 const options=modes.map(v=>{const b=button(bar,copy[v],()=>view(v));b.dataset.view=v;return b})
 const readout=el(strip,'output','kl-display','—')
 readout.dir='ltr';readout.setAttribute('aria-live','off')
 const host=el(root,'div','kl-stage')
 let stage:Stage|undefined
 try{stage=keysStage(host,reduced,copy.title)}catch(e){console.error('Keyboard 3D',e);host.hidden=true}
 const toolbar=el(root,'div','kl-strip')
 const hint=el(toolbar,'span','kl-hint')
 const optics=el(toolbar,'div','kl-row');optics.dir='ltr'
 const minus=button(optics,'←',()=>stage?.orbit(-.12,0))
 const plus=button(optics,'→',()=>stage?.orbit(.12,0))
 const higher=button(optics,'↑',()=>stage?.orbit(0,.1))
 const lower=button(optics,'↓',()=>stage?.orbit(0,-.1))
 const range=el(optics,'input');range.type='range';range.min='1';range.max='5';range.step='.05';range.value='1'
 range.setAttribute('aria-label',copy.zoom)
 range.oninput=()=>{stage?.zoom(+range.value);access()}
 button(optics,copy.reset,()=>view(mode))
 const info=el(root,'div','kl-info')
 const parts=el(info,'div','kl-row')
 const description=el(info,'p'),notice=el(info,'small')
 const panel=el(root,'div','kl-strip kl-play')
 const timbre=el(panel,'label'),primary=el(timbre,'span','',copy.preset)
 const program=el(timbre,'select')
 for(const name of keyPresets)program.add(new Option(name,name))
 const shift=el(panel,'div','kl-row')
 const down=button(shift,'−',()=>octave(-1))
 const transpose=el(shift,'span')
 const up=button(shift,'+',()=>octave(1))
 down.setAttribute('aria-label',copy.octave+' −');up.setAttribute('aria-label',copy.octave+' +')
 button(panel,copy.mute,silence)
 const midi=el(panel,'div','kl-row')
 const connect=button(midi,copy.connect,plug)
 const ports=el(midi,'select');ports.hidden=true;ports.setAttribute('aria-label',copy.connect)
 ports.dir='auto'
 const status=el(root,'div','kl-status');status.setAttribute('role','status')
 // Native controls stay available with a keyboard, a controller or no WebGL.
 const manualCC=el(root,'div','kl-row kl-cc')
 el(manualCC,'span','',copy.parts.controls)
 const dial=el(manualCC,'select','kl-cc-pick')
 dial.dir='ltr';dial.setAttribute('aria-label',copy.parts.controls)
 const amount=el(manualCC,'input','kl-cc-value')
 amount.type='range';amount.dir='ltr';amount.min='0';amount.step='1'
 const number=el(manualCC,'bdi');number.dir='ltr'
 let bending=false
 function syncDial(){
  const c=controlsFor(id)[dial.selectedIndex]
  if(!c||!player)return
  const max=c.cc===128?128:127
  const value=String(Math.round((player.controls.get(c.cc)??c.rest)*max))
  if(amount.max!==String(max))amount.max=String(max)
  if(amount.value!==value)amount.value=value
  const reading=String(Math.round((player.controls.get(c.cc)??c.rest)*127))
  if(number.textContent!==reading){
   number.textContent=reading
   amount.setAttribute('aria-valuetext',reading)
  }
 }
 function selectDial(i:number){
  const c=controlsFor(id)[i]
  if(!c)return
  dial.selectedIndex=i
  amount.setAttribute('aria-label',copy.parts.controls+' · '+controlLabel(c))
  syncDial()
 }
 dial.onchange=()=>selectDial(dial.selectedIndex)
 amount.oninput=()=>{
  const c=controlsFor(id)[dial.selectedIndex]
  if(!c||mode!=='play')return
  bending=c.cc===128
  player.init();player.control(c.cc,+amount.value/+amount.max)
 }
 const center=()=>{
  if(bending){bending=false;player.control(128,.5)}
 }
 for(const event of ['blur','pointerup','pointercancel','keyup'])amount.addEventListener(event,center,{signal})
 const zones=el(root,'div','kl-zones')
 zones.setAttribute('role','group');zones.setAttribute('aria-label',copy.zones[3])
 let stack=false,divide=false
 const layer=button(zones,'Layer',()=>{stack=!stack;applyZones()})
 const split=button(zones,'Split',()=>{divide=!divide;applyZones()})
 layer.title=copy.zones[1];layer.setAttribute('aria-label','Layer · '+layer.title)
 split.title=copy.zones[0];split.setAttribute('aria-label','Split · '+split.title)
 const point=el(el(zones,'label','',copy.zones[2]),'select')
 point.dir='ltr'
 for(let i=0;i<profiles.lx.keyCount;i++){
  const key=profiles.lx.firstNote+i
  point.add(new Option(key+' · '+noteName(key),String(key)))
 }
 point.selectedIndex=lxZones.splitNote-profiles.lx.firstNote
 const secondary=el(el(zones,'label','',copy.preset+' B'),'select')
 for(const name of keyPresets)secondary.add(new Option(name,name))
 secondary.selectedIndex=1
 point.onchange=secondary.onchange=applyZones
 const routing=el(zones,'small','',copy.zones[3]+' · ')
 el(routing,'bdi','','MIDI '+lxZones.globalChannel+' → A · '+lxZones.layerChannel+'/'+lxZones.splitChannel+' → B').dir='ltr'
 const bank=el(root,'div','kl-bank')
 const padLabel=el(bank,'label','',copy.padMap)
 const selector=el(padLabel,'select')
 lxPads.forEach((_,i)=>selector.add(new Option(String(i+1),String(i))))
 const pads=el(bank,'div','kl-pads')
 pads.dir='ltr';pads.setAttribute('role','group');pads.setAttribute('aria-label',copy.parts.pads)
 const triggers=lxPads[0].map((_,i)=>{
  const b=button(pads,'',()=>{
   if(id!=='lx'||mode!=='play')return
   const name='pad'+i,owner=player
   const voice=owner.virtual(name,lxPads[selector.selectedIndex][i],.85,.32,.5,i+1)
   setTimeout(()=>{if(owner.active.get(name)===voice)owner.off(name,.5)},160)
  })
  b.value=String(-i-1)
  return b
 })
 selector.onchange=remap
 const guide=el(root,'small','kl-hint',copy.navigate);guide.id='kl-note-help'
 const padGuide=el(guide,'bdi');padGuide.dir='ltr'
 let layout=''
 const keyboard=el(root,'div','kl-notes');keyboard.dir='ltr'
 keyboard.setAttribute('role','group');keyboard.setAttribute('aria-label',copy.parts.keys)
 keyboard.setAttribute('aria-describedby',guide.id)
 let cursor:HTMLButtonElement|undefined,heldPad:HTMLButtonElement|undefined
 function selectNote(b:HTMLButtonElement){
  if(cursor===b)return
  if(cursor)cursor.tabIndex=-1
  b.tabIndex=0;cursor=b
 }
 function moveNote(delta:number){
  if(!cursor)return
  const index=Number(cursor.value)-profiles[id].firstNote+delta
  const b=keyboard.children[Math.max(0,Math.min(keyboard.childElementCount-1,index))] as HTMLButtonElement
  b.focus()
 }
 const footer=el(root,'div','kl-strip kl-specs')
 const dimensions=el(footer,'span');dimensions.dir='ltr'
 const links=el(footer,'div','kl-row')
 const link=(title:string)=>{
  const a=el(links,'a','',title+' ↗');a.target='_blank';a.rel='noopener noreferrer';return a
 }
 const manual=link(copy.manual),site=link(copy.site),patent=link('GB2515286A')
 patent.href='https://patents.google.com/patent/GB2515286A/en'
 let id=initial,mode:KeysMode='play',offset=0,connected=false,player:ReturnType<typeof keysPlay>
 const touches=new Map<number,Touch>()
 const lit=new Set<HTMLButtonElement>()
 function display(text:string){
  syncDial()
  const value=text||((profiles[id].mpe?'MPE':'MIDI')+' / '+profiles[id].keyCount)
  if(readout.textContent!==value)readout.textContent=value
  for(const key of lit)if(!player?.visible.has(Number(key.value))){lit.delete(key);delete key.dataset.sounding}
  if(player)for(const key of player.visible.keys()){
   const b=key<0?triggers[-key-1]:keyboard.children[key-profiles[id].firstNote] as HTMLButtonElement|undefined
   if(b&&!lit.has(b)){b.dataset.sounding='';lit.add(b)}
  }
 }
 function silence(){touches.clear();heldPad=undefined;bending=false;player?.silence()}
 function unplug(){
  player?.unplug();connected=false
  ports.hidden=true;ports.replaceChildren();connect.textContent=copy.connect;status.textContent=''
 }
 function plug(){
  if(connected){unplug();return}
  connected=true;connect.textContent=copy.disconnect
  void player.plug(ports,result=>{
   if(result==='blocked'||result==='unsupported'){
    unplug();status.textContent=result==='blocked'?copy.denied:copy.unsupported
   }else status.textContent=result==='missing'?copy.waiting:''
  },copy.waiting,()=>connect.focus())
 }
 function preset(delta=0){
  touches.clear()
  program.selectedIndex=(program.selectedIndex+delta+keyPresets.length)%keyPresets.length
  player.program(program.selectedIndex)
 }
 program.onchange=()=>preset()
 function applyZones(){
  if(id!=='lx')return
  for(const [pointer,t] of touches)if(t.hit?.note!==undefined&&!t.hit.pad)touches.delete(pointer)
  pressed(split,divide);pressed(layer,stack);point.disabled=!divide
  player.zones(divide,stack,secondary.selectedIndex,point.selectedIndex+profiles.lx.firstNote)
 }
 function remap(){
  const index=selector.selectedIndex
  if(id!=='lx'||!lxPads[index])return
  for(const [pointer,touch] of touches)if(touch.hit?.pad)touches.delete(pointer)
  player.padMap(index)
  triggers.forEach((b,i)=>{
   const note=lxPads[index][i],pitch=noteName(note)
   b.textContent='P'+(i+1)+' · '+pitch
   b.setAttribute('aria-label',copy.parts.pads+' '+(i+1)+', '+pitch+', MIDI '+note)
  })
 }
 function octave(step:number){
  const p=profiles[id]
  offset=Math.min(12*Math.floor((128-p.keyCount-p.firstNote)/12),Math.max(-12*Math.floor(p.firstNote/12),offset+step*12))
  player.transpose(offset)
  transpose.textContent=copy.octave+' '+(offset>0?'+':'')+(offset/12)
  down.disabled=p.firstNote+offset<12;up.disabled=p.firstNote+p.keyCount+offset>116
  for(const b of keyboard.querySelectorAll('button')){
   const pitch=Number(b.value)+offset
   b.textContent=noteName(pitch)
   b.setAttribute('aria-label',b.textContent+' · MIDI '+pitch)
  }
  if(id==='lx')for(let i=0;i<point.options.length;i++){
   const pitch=profiles.lx.firstNote+i+offset
   point.options[i].textContent=pitch+' · '+noteName(pitch)
  }
 }
 function access(){
  const flat=mode==='play'
  range.disabled=!stage
  higher.hidden=lower.hidden=flat
  for(const b of [minus,plus,higher,lower]){
   b.disabled=!stage||flat&&+range.value<=1
   b.setAttribute('aria-label',(flat?copy.zoom:copy.rotate)+' '+b.textContent)
  }
 }
 function part(name:KeyPart){
  for(const b of parts.querySelectorAll('button'))pressed(b,b.value===name)
  description.textContent=copy.detail[name]
 }
 function view(next:KeysMode){
  silence();mode=next
  options.forEach((b,i)=>{pressed(b,modes[i]===next);b.disabled=!stage&&i!==0})
  hint.textContent=next==='play'?copy.hint+(id!=='lx'?' · '+copy.glide:''):copy.rotate+' · '+copy.zoom
  info.hidden=next==='play'
  const list:KeyPart[]=mode==='cover'?['case']:id==='lx'?['keys','wheels','pads','controls','ports','shell']:['keys','controls','ports','shell','frame','board']
  parts.replaceChildren()
  for(const k of list)button(parts,copy.parts[k],()=>part(k)).value=k
  notice.textContent=id==='lx'?copy.external:copy.schematic
  part(list[0])
  stage?.view(next);range.value='1';access()
  keyboard.hidden=guide.hidden=mode!=='play'
  manualCC.hidden=mode!=='play'||id==='m'
  zones.hidden=bank.hidden=id!=='lx'||mode!=='play'
 }
 function load(next:InstrumentId){
  unplug();player?.close()
  id=next;offset=0
  const p=profiles[id]
  models.forEach((b,i)=>pressed(b,devices[i]===id))
  dimensions.textContent=p.keyCount+'  /  '+[p.widthMM,p.depthMM,p.heightMM].join(' × ')+' mm  /  '+p.massG+' g'
  dimensions.title=p.ports.join(' · ')
  manual.href=p.manual;site.href=p.url;patent.hidden=!p.mpe
  if(stage){
   stage.canvas.setAttribute('aria-label',p.name)
   stage.instrument(id)
  }
  player=keysPlay(id,source,stage,display,program.selectedIndex)
  dial.replaceChildren()
  for(const c of controlsFor(id))dial.add(new Option(controlLabel(c),String(c.cc)))
  selectDial(0)
  primary.textContent=copy.preset+(id==='lx'?' A':'')
  cursor=undefined;keyboard.replaceChildren()
  const anchor=id==='m'?48:60
  for(let i=0;i<p.keyCount;i++){
   const k=p.firstNote+i
   const b=button(keyboard,'',()=>{
    selectNote(b)
    const name='n'+k,voice=player.virtual(name,k),owner=player
    setTimeout(()=>{if(owner.active.get(name)===voice)owner.off(name,.45)},410)
   })
   b.value=String(k);b.tabIndex=-1
   b.onfocus=()=>selectNote(b)
   if(k===anchor)selectNote(b)
   const shortcut=keys[k-anchor]
   if(shortcut)b.setAttribute('aria-keyshortcuts',shortcut)
   if(noteName(k).includes('♯'))b.className='kl-sharp'
  }
  remap();applyZones();octave(0);view('play')
 }
 function bind(s:Stage){
  const canvas=s.canvas
  const force=(e:PointerEvent)=>e.pointerType==='mouse'?.35:e.pressure||.43
  function release(pointer:number,cancelled:boolean){
   const t=touches.get(pointer)
   if(!t)return
   touches.delete(pointer)
   if(t.hit?.cc===128)player.control(128,.5)
   player.off('p'+pointer,.46,cancelled)
  }
  canvas.addEventListener('pointerdown',e=>{
   if(e.button!==0)return
   e.preventDefault()
   release(e.pointerId,true)
   // A delayed touch or a browser without capture can still play a key.
   // Track its release at the window, independently of other fingers.
   try{canvas.setPointerCapture(e.pointerId)}catch{/* Window fallback below. */}
   const hit=s.pick(e.clientX,e.clientY)
   if(mode==='play'&&hit?.octave){octave(hit.octave);return}
   if(mode==='play'&&hit?.preset){preset(hit.preset);return}
   if(mode==='play'&&id==='lx'&&(hit?.kind==='split'||hit?.kind==='layer')){
    (hit.kind==='split'?split:layer).click();return
   }
   touches.set(e.pointerId,{x:e.clientX,y:e.clientY,hit,key:hit?.note,touch:e.pointerType==='touch'})
   if(mode!=='play'){
    if(hit?.part&&Object.hasOwn(copy.parts,hit.part))part(hit.part as KeyPart)
    return
   }
   if(!hit)return
   if(hit.note!==undefined){
    const vel=clamp(.45+force(e)*.64+.16*(1-hit.v))
    player.virtual('p'+e.pointerId,hit.note,vel,force(e),hit.wave?hit.v:.5,hit.pad)
   }else if(hit.cc!==undefined){
    player.init()
    selectDial(controlsFor(id).findIndex(c=>c.cc===hit.cc))
    if(hit.kind==='toggle')player.control(hit.cc,(player.controls.get(hit.cc)??0)>.5?0:1)
    else if(id==='rise'&&hit.kind==='slider')player.control(hit.cc,hit.v)
    else if(hit.kind==='xy'){player.control(hit.cc,hit.u);player.control(hit.ccY,hit.v)}
   }
  },{signal})
  window.addEventListener('pointermove',e=>{
   const touch=touches.get(e.pointerId)
   if(!touch)return
   if(e.pointerType==='mouse'&&!(e.buttons&1)){release(e.pointerId,true);return}
   const {hit,x,y}=touch,name='p'+e.pointerId
   const dx=(x-e.clientX)/canvas.clientWidth,dy=(y-e.clientY)/canvas.clientHeight
   touch.x=e.clientX;touch.y=e.clientY
   if(mode!=='play'||!hit){s.orbit(dx,dy);return}
   if(hit.cc!==undefined){
    if(hit.kind==='toggle')return
    const base=player.controls.get(hit.cc)??controlRest(id,hit.cc)
    const delta=hit.spanY?(y-e.clientY)/hit.spanY:dy*2.7
    if(hit.kind==='xy'){
     if(dx)player.control(hit.cc,clamp(base+(hit.spanX?(e.clientX-x)/hit.spanX:-6*dx)))
     if(dy)player.control(hit.ccY,clamp((player.controls.get(hit.ccY)??.5)+delta))
    }else if(dy)player.control(hit.cc,clamp(base+delta))
    return
   }
   if(hit.note===undefined||hit.pad)return
   const next=s.pick(e.clientX,e.clientY)
   if(hit.wave&&next?.wave&&id!=='lx'){
    const glide=keywavePitch(id,next.u)-keywavePitch(id,hit.u)
    player.glide(name,glide,force(e),next.v,next.note)
   }else if(!hit.wave&&next?.note!==undefined&&!next.pad&&touch.key!==next.note){
    touch.key=next.note;player.virtual(name,next.note,.73,force(e))
   }
  },{signal,capture:true})
  const end=(e:PointerEvent)=>release(e.pointerId,e.type!=='pointerup')
  window.addEventListener('pointerup',end,{signal,capture:true})
  window.addEventListener('pointercancel',end,{signal,capture:true})
  canvas.addEventListener('lostpointercapture',end,{signal})
  window.addEventListener('pointerout',e=>{
   if(!e.relatedTarget&&touches.has(e.pointerId)&&!canvas.hasPointerCapture?.(e.pointerId))release(e.pointerId,true)
  },{signal,capture:true})
  // An OS gesture can end the touch stream without a matching pointer
  // event. Touch identifiers and pointer IDs are not interchangeable.
  const finishTouches=(e:TouchEvent)=>{
   if(!touches.size||Array.from(e.touches).some(t=>t.target===canvas))return
   for(const [pointer,t] of touches)if(t.touch)release(pointer,e.type==='touchcancel')
  }
  for(const name of ['touchend','touchcancel'] as const)window.addEventListener(name,finishTouches,{signal,capture:true,passive:true})
 }
 function key(e:KeyboardEvent){
  if(e.target instanceof HTMLSelectElement||e.altKey||e.ctrlKey||e.metaKey||e.isComposing||mode!=='play')return
  if(cursor&&e.target===cursor){
   const delta=noteMoves.get(e.key)
   if(delta!==undefined){
    e.preventDefault();e.stopPropagation();moveNote(delta);return
   }
   if(e.code==='Space'||e.key===' '){
    e.preventDefault();e.stopPropagation()
    if(!e.repeat)player.virtual('Space',Number(cursor.value))
    return
   }
  }
  if(e.code.length!==4)return
  const i=e.code.startsWith('Key')?keys.indexOf(e.code.slice(3)):-1
  if(i<0)return
  e.preventDefault();e.stopPropagation()
  if(!e.repeat)player.virtual(e.code,(id==='m'?48:60)+i)
 }
 const noteMoves=new Map<string,number>([['ArrowLeft',-1],['ArrowRight',1],['ArrowUp',12],['ArrowDown',-12],['Home',-128],['End',128]])
 const card=body.closest('dialog')!
 function close(){abort.abort();player?.close();stage?.close();root.remove()}
 try{
  load(initial)
  if(stage)bind(stage)
  bindKeysInput(card,signal,(p,dt,labels)=>{
   if(labels&&labels.prev!==layout){
    layout=labels.prev
    padGuide.textContent=' · 🎮 ← → ±1 · '+labels.prev+' / '+labels.next+' ±12 · '+labels.use+' '+copy.play
   }
   const focused=document.activeElement
   if(heldPad&&(!p?.use||p.skip||p.menuY||heldPad!==focused||mode!=='play')){
    player.off('controller',.45);heldPad=undefined
   }
   if(!p||p.skip)return false
   if(mode!=='play'){
    // Keep ordinary right-stick scrolling elsewhere in the dialog.
    if(stage&&optics.contains(focused)&&(p.lookX||p.lookY)&&!p.menuX&&!p.menuY&&!p.pressed){
     stage.orbit(p.lookX*dt*.55,-p.lookY*dt*.82)
     return true
    }
    return false
   }
   if(!cursor||cursor!==focused||p.menuY)return false
   // Horizontal edges move by one pitch and shoulders by one octave.
   // Up and down remain available to leave the row in a single press.
   const delta=p.menuX||12*p.choice
   if(delta)moveNote(delta)
   if(p.pressed||heldPad&&heldPad!==cursor){
    player.virtual('controller',Number(cursor.value));heldPad=cursor
   }
   return !!(delta||p.pressed)
  })
  card.addEventListener('keydown',key,{signal})
  window.addEventListener('keyup',e=>{
   const space=e.code==='Space'||e.key===' '
   if(space&&player.active.has('Space'))e.preventDefault()
   player.off(space?'Space':e.code,.45)
  },{signal})
  window.addEventListener('blur',silence,{signal})
  window.addEventListener('pagehide',silence,{signal})
  document.addEventListener('visibilitychange',()=>document.hidden?silence():stage?.update(),{signal})
  return close
 }catch(e){close();throw e}
}
