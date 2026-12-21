import {release} from './scene-release'
import {setHidden,setPressed} from './hud-state'
import {award,awardCycle,progress,catalog,syncBossAwards} from '../awards-game'
import {recurrenceCopy} from './recurrence-copy'
import {archive,advance,beginJourney,park,encounterEvent,chronicle,balance,cycleLabel} from './journey'
import {hold} from '../hold'
import {gamepad,gamepadMenu} from './gamepad'
import {prepare} from './staging'
import {lightScene,sampling} from './quality'
import {viewport} from './viewport'
import {compactDevice,graphics,graphicsControl} from '../graphics-profile'
import {reopen} from './recovery'
import {shore} from './shore'
import {landfallSound} from './shore-audio'
import {liquidView} from './liquid-view'
import {cluster} from './instrument'
import {parasite} from './wound'
import * as T from 'three'
import {follow} from '../look'
import {allowPhone,phoneInput} from '../phone-look'
import {orchestra} from './sound'
import type {World,Level,Frame} from './api'
import strings from '../../domain-text.json'
import gameStyle from '../../crossing.css?inline'
import stageControls from '../../stage-controls.css?inline'
import stageStyle from '../../stage.css?inline'
import {stagePreferences,stageMenu} from './stage-menu'
import {stageCopy} from './stage-copy'
import {printCaption} from './stage-caption'
import {labels} from './messages'
import {texts} from '../catalog'
import {base} from '../base'
import {flightFiles} from './flight-files'
import {cycleWorld} from './cycle-world'
import {cycleOf,chapters,chapterNumber,checkpointSlot,type Visit} from './chapters'
type Options={
 phoneLook?:boolean;replay?:boolean;hold?:Promise<void>;onVisible?:()=>void;lang:string;lite:boolean;reduced:boolean;low:boolean
 volume:number;music:boolean;onExit:()=>void;onMac:()=>void;setVolume:(v:number)=>void;visit:Visit
 recover:(options:Options)=>void;paused?:boolean;sensitivity?:number;mute?:boolean
}
export function run(host:HTMLElement,o:Options){
 let reveal=o.onVisible
 function visible(){reveal?.();reveal=undefined}
 const it=o.lang==='it',uiText=labels(o.lang),site=texts(o.lang)
 const t=strings[o.lang as keyof typeof strings]||strings.en
 const ac=new AbortController(),{signal}=ac
 let profile=graphics()
 const compact=compactDevice()||(profile==='auto'&&o.lite)
 let lite=lightScene(profile,compact),pendingSize=false
 const r=new T.WebGLRenderer({antialias:!lite,powerPreference:'high-performance'})
 const glass=liquidView(r)
 const sound=orchestra(o.lang),keys=new Set<string>()
 const ctx=sound.audio.ctx
 let importFailed=false
 let state:'loading'|'play'|'pause'|'dead'|'end'|'lost'|'fail'='loading'
 let departure:ReturnType<typeof flightFiles>|undefined
 function cancelDeparture(){departure?.dispose();departure=undefined}
 let w:World,l:Level|undefined,torch:T.SpotLight,frame=0,last=0,elapsed=0,speech=0,injury=0
 let injuryView:ReturnType<typeof parasite>|undefined,fatal=0,ambush=-18
 let serial=0,save=o.visit,chapter=save.chapter,finished=false,sens=o.sensitivity??1,lantern=true,music=o.music,mute=!!o.mute,volume=o.volume
 const words=recurrenceCopy(o.lang)
 let elapsedPlay=0,report:ReturnType<typeof advance>
 const prizes=()=>progress().flatMap((yes,i)=>yes?[i]:[])
 function flush(){
  if(!save.journey||!elapsedPlay||o.replay)return
  if(park(save,elapsedPlay))elapsedPlay=0
 }
 const logBoss=(key:string,extra?:number)=>{
  if(save.journey&&encounterEvent(save,key,extra))syncBossAwards(chronicle())
 }
 let echo:ReturnType<typeof cycleWorld>|undefined
 let pauseOnReady=!!o.paused
 let held=false,tap=false,skip=false,runFast=false,walkX=0,walkZ=0,lookX=0,lookY=0
 const resolution=sampling(compact),lens=viewport()
 let ratio=1,step=0,clock=0
 let viewWidth=0,viewHeight=0,viewDpr=0
 let finger:{id:number;x:number;y:number;drag:boolean;signal:number;action?:()=>void}|undefined
 const clamp=T.MathUtils.clamp
 const make=<K extends keyof HTMLElementTagNameMap>(tag:K,p:HTMLElement,cls:string,s='')=>{
  const e=document.createElement(tag);e.className='cr-'+cls;e.textContent=s;p.append(e);return e
 }
 const root=make('div',host,'shell');root.dir='ltr';make('style',root,'rules',gameStyle+stageControls+stageStyle)
 const preferences=stagePreferences(root,sound.balance)
 let supplies:ReturnType<typeof import('./forest').prime>|undefined,requested=false
 function prepareTrees(){
  requested=true
  const token=serial,connection=(navigator as Navigator&{connection?:{saveData?:boolean}}).connection
  if(connection?.saveData)return
  void import('./forest').then(mod=>{
   if(token!==serial||signal.aborted||document.hidden||state!=='play')return
   supplies=mod.prime(!lite)
  }).catch(()=>{/* Optional. The ordinary chapter loader owns error recovery. */})
 }
 let ashore:ReturnType<typeof landfallSound>|undefined
 let drift:HTMLElement|undefined
 function mist(color:NonNullable<World['beacon']>){
  if(drift)return
  drift=make('div',root,'mist')
  drift.setAttribute('aria-hidden','true')
  drift.classList.toggle('cr-jade',color==='jade')
  if(o.reduced)drift.classList.add('cr-still')
  for(let i=0;i<16;i++){
   const mote=make('i',drift,'mote')
   mote.style.cssText='--x:'+(16+(41*i)%70)+'%;--y:'+(19+(17*i)%65)+'%;--r:'+(1+(11*i)%5)+'px;--delay:-'+i*.59+'s'
  }
 }
 function closeShore(){
  drift?.remove();drift=undefined;ashore?.dispose();ashore=undefined
 }
 const canvas=r.domElement;canvas.tabIndex=0;canvas.setAttribute('aria-label','Domain');root.append(canvas)
 const cover=make('div',root,'shade'),ui=make('div',root,'ui'),head=make('div',ui,'header')
 let lastHealth=-1
 const mark=make('div',head,'mark','DOMAIN'),hp=make('div',head,'life'),bar=make('div',hp,'bar'),count=make('span',head,'hp')
 const objective=make('div',ui,'objective'),detail=make('div',ui,'detail'),text=make('div',ui,'caption')
 objective.setAttribute('aria-live','polite');text.setAttribute('aria-live','polite')
 const strip=make('div',ui,'strip'),roll=make('i',strip,'roll'),subtitle=make('div',ui,'subtitle')
 strip.setAttribute('role','progressbar')
 subtitle.dir='auto';subtitle.setAttribute('aria-live','polite')
 let tinted=-1,lastPercent=-1
 function screening(){
  const view=w.screening
  if(!view&&lastPercent===-1)return
  root.classList.toggle('cr-screening',!!view)
  root.classList.toggle('cr-turned',!!view?.paused)
  if(!view){lastPercent=-1;subtitle.textContent='';return}
  if(subtitle.textContent!==view.subtitle)subtitle.textContent=view.subtitle
  if(tinted!==view.accent){
   tinted=view.accent
   strip.style.setProperty('--reel','#'+tinted.toString(16).padStart(6,'0'))
  }
  const percent=Math.floor(view.fraction*100)
  if(percent!==lastPercent){
   lastPercent=percent
   strip.setAttribute('aria-label',objective.textContent||'Domain')
   strip.setAttribute('aria-valuenow',String(percent))
  }
  roll.style.transform='scaleX('+view.fraction+')'
 }
 const btn=(p:HTMLElement,cls:string,label:string,act:()=>void)=>{
  const b=make('button',p,cls,label);b.type='button';b.onclick=act;return b
 }
 const dial=cluster(ui,o.lang)
 const nav=make('div',root,'nav'),pause=btn(nav,'round','Ⅱ',()=>menu('pause')),exit=btn(nav,'round','×',o.onExit)
 pause.setAttribute('aria-label',t.pause);exit.setAttribute('aria-label',t.exit)
 const audioLabel=stageCopy(o.lang).sound
 const retryVoiceLabel=uiText.voices+' · '+uiText.retry
 const retryContextLabel=audioLabel+' · '+uiText.retry
 const retryAudio=btn(nav,'retry-audio',retryVoiceLabel,()=>{
  wakeAudio()
  if(voicesOn())void sound.retryVoice()
  canvas.focus({preventScroll:true})
 })
 retryAudio.hidden=true
 const voicesOn=()=>!mute&&preferences.prefs.voices>0
 const audible=()=>volume>0&&(preferences.prefs.effects>0||music&&preferences.prefs.music>0||voicesOn())
 // The studio already wakes on pointerdown and keydown. Keep this explicit
 // request for click, gamepad and a level that finishes loading late.
 function wakeAudio(){
  if(!document.hidden&&ctx.state!=='running'&&ctx.state!=='closed')void ctx.resume().catch(()=>{})
 }
 let seenActions:World['actions'],choice=0
 const controller=gamepad()
 let padAvailable=typeof navigator.getGamepads==='function',padPresent=false,hintUntil=0,verb=''
 const options=make('div',ui,'choices')
 // Touch browsers can deliver pointerup without a compatibility click.
 // Match the contact, not a time interval (the PIN has repeated digits).
 function touchRelease(b:HTMLButtonElement,act:()=>void){
  let contact:number|undefined,mouseDown=false
  b.addEventListener('pointerdown',e=>{
   if(e.button!==0||!e.isPrimary)return
   // hold() runs first on Use. Only fall back when capture was refused.
   const held=b.hasAttribute('data-held')
   const direct=e.pointerType==='touch'||e.pointerType==='pen'
   mouseDown=!held&&!direct
   contact=direct&&!held?e.pointerId:undefined
  })
  b.onpointercancel=e=>{
   if(contact===e.pointerId)contact=undefined
   if(e.isPrimary)mouseDown=false
  }
  b.onpointerup=e=>{
   if(contact!==e.pointerId)return
   contact=undefined
   const r=b.getBoundingClientRect()
   if(state==='play'&&!ui.hidden&&r.width&&r.height&&
      e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom)act()
  }
  // Use may have become the 0 key between pointerdown and click. Only
  // accept a physical click that began here. Keyboard and AT use detail 0.
  b.onclick=e=>{
   const allow=e.detail===0||mouseDown||!('PointerEvent' in window)
   mouseDown=false
   if(allow)act()
  }
 }
 function labelChoices(){
  const active=controller.active(),{choose}=controller.labels()
  const pin=ui.dataset.rmGarage==='pin'
  seenActions?.forEach(({label},i)=>{
   const b=options.children[i] as HTMLButtonElement
   if(!b)return
   const selected=active&&choice===i
   b.textContent=(selected?(options.children.length>1?'‹ '+choose+' ›  ':choose+'  '):active||touch||pin?'':String(i+1)+' · ')+label
   b.style.outline=selected?'2px solid #98fdfd':''
  })
 }
 function choices(){
  if(w.actions===seenActions)return
  const hadFocus=options.contains(document.activeElement)
  if(w.actions?.length!==seenActions?.length||w.actions?.some((a,i)=>a.label!==seenActions?.[i]?.label))choice=0
  seenActions=w.actions;options.replaceChildren()
  root.classList.toggle('cr-stage',chapter===3&&!!seenActions)
  root.classList.toggle('cr-watch',chapter===2&&!!seenActions)
  root.classList.toggle('cr-choose',chapter!==2&&!!seenActions)
  root.classList.toggle('cr-meeting',chapter===6&&w.cinematic&&!!seenActions)
  root.classList.toggle('cr-concert',chapter===6&&!w.cinematic&&!!seenActions)
  seenActions?.forEach(({label,run})=>{
   const b=btn(options,'choice',label,run)
   if((ui.dataset.duel==='fight'||ui.dataset.warden)&&'PointerEvent' in window){
    // Count contact on the displayed cue. Waiting for release can turn a
    // late parry into a shot or consume a second cue on a slow renderer.
    b.onpointerdown=e=>{
     if(e.button===0&&e.isPrimary&&state==='play'&&!ui.hidden)run()
    }
    // Keep keyboard / accessibility activation, ignore compatibility clicks.
    b.onclick=e=>{if(e.detail===0&&state==='play'&&!ui.hidden)run()}
   }else if(ui.dataset.rmGarage)touchRelease(b,run)
  })
  labelChoices()
  if(hadFocus)(options.querySelector('button')??canvas).focus({preventScroll:true})
 }
 const actions=make('div',ui,'actions')
 const light=btn(actions,'light','F ◉',()=>{lantern=!lantern});light.setAttribute('aria-label',uiText.light)
 const sprint=btn(actions,'run',uiText.run,()=>{runFast=!runFast})
 let pressedAt:number|undefined
 function activate(){
  if(state!=='play'||tap)return
  pressedAt=performance.now();tap=true
 }
 const use=btn(actions,'use','E',activate),jump=btn(actions,'skip',uiText.skip,()=>skip=true)
 const shortcuts=`WASD  ${t.move}    ⇧  ${uiText.run}    E  ${uiText.use}    F  ${uiText.light}    P  ${t.pause}    Esc  ${t.exit}`
 const touch=matchMedia('(pointer:coarse)').matches||navigator.maxTouchPoints>0
 const movementHelp=()=>touch?uiText.touch:shortcuts+'\n'+uiText.lock+(chapter===5?'\n'+uiText.etherGuide:'')
 const tip=make('div',ui,'tip',movementHelp())
 make('i',ui,'aim').setAttribute('aria-hidden','true')
 const overlay=make('section',root,'panel');overlay.tabIndex=-1
 for(const e of [objective,detail,text,overlay,use,jump])e.dir='auto'
 function padHelp(menu=false){
  const b=controller.labels()
  const help=`LS  ${t.move}    RS  ${t.turn}    ${b.run}  ${uiText.run}    ${b.use}  ${uiText.use}    ${b.light}  ${uiText.light}    ${b.skip}  ${uiText.skip}    ${b.menu}  ${t.pause}    ◀ ▶  /  ${b.prev} ${b.next}  →  ${b.choose}`
  return menu?help+`\n↑ ↓   ·   RS ↕   ·   ${b.use}  ${uiText.use}   ·   ${b.menu} / ${b.skip}  ${t.resume}`:help
 }
 make('style',root,'pad-rules','.cr-gamepad .cr-panel :focus{outline:2px solid #98fdfd;outline-offset:3px}body:has(.cr-gamepad) #acknowledgements :focus{outline:2px solid currentColor;outline-offset:3px}')
 function pauseHelp(){
  if(controller.active())return padHelp(true)
  if(touch)return uiText.touch
  // Only a cinematic with an interactive gaze uses mouse dragging.
  if(w.cinematic)return w.gaze?shortcuts+'\n'+uiText.dragLook:shortcuts
  if(w.actions||w.driving)return shortcuts
  return movementHelp()
 }
 function showMapping(){
  const active=controller.active(),b=controller.labels()
  root.classList.toggle('cr-gamepad',active)
  tip.textContent=active?padHelp():movementHelp()
  light.textContent=(active?b.light:'F')+' ◉'
  sprint.textContent=(active?b.run+'  ':'')+uiText.run
  jump.textContent=(active?b.skip+'  ':'')+uiText.skip
  use.textContent=(active?b.use+'  ':touch?'':'E  ')+(verb||uiText.use)
  if(state==='pause')refreshPaused?.()
  hintUntil=elapsed+7
  labelChoices()
 }
 function manual(){
  if(controller.active()){controller.release(true);showMapping()}
 }
 root.addEventListener('pointerdown',manual,{signal,capture:true})
 window.addEventListener('keydown',manual,{signal,capture:true})
 function poll(scope:HTMLElement=host){
  if(!padAvailable||document.hidden||!document.hasFocus())return
  if(document.activeElement!==document.body&&!scope.contains(document.activeElement)){
   controller.release();return
  }
  const was=controller.active()
  let stateOfPads:ReadonlyArray<Gamepad|null>
  try{stateOfPads=navigator.getGamepads()??[]}catch{padAvailable=false;stateOfPads=[]}
  padPresent=stateOfPads.some(p=>p?.connected&&p.mapping==='standard')
  const p=controller.read(stateOfPads)
  if(was!==controller.active()){
   showMapping()
   if(was&&state==='play')menu('pause')
   else if(!was&&state==='play')unlock()
  }
  return p
 }
 let credits:HTMLDialogElement|undefined,menuTime=0
 function openCredits(){
  cancelResume()
  document.dispatchEvent(new Event('cm:credits'))
  // The credits are a sibling of #game. Route only the dialog opened
  // from this menu, and wait for neutral at both sides of the transition.
  const layer=document.querySelector<HTMLDialogElement>('#acknowledgements[open]')
  if(!layer||credits)return
  credits=layer;controller.release()
  layer.addEventListener('close',()=>{
   credits=undefined;controller.release()
   if(controller.active()&&!overlay.hidden)overlay.querySelector<HTMLButtonElement>('.cr-acknowledge')?.focus()
  },{once:true,signal})
 }
 function menuInput(now:number){
  if(!padAvailable||signal.aborted||state==='play'||overlay.hidden)return
  const p=poll(credits??host)
  const dt=clamp(now-menuTime,0,50);menuTime=now
  if(padPresent)frame=requestAnimationFrame(menuInput)
  if(!p)return
  if(credits&&!credits.open)return
  if(p.lookY){
   const page=credits?.querySelector<HTMLElement>('#parchment')??overlay
   page.scrollTop+=p.lookY*dt*.64
  }
  if(credits){
   if(p.pause||p.skip)credits.close()
   else gamepadMenu(credits,p)
   return
  }
  if(state==='pause'&&(p.pause||p.skip)){
   const charm=overlay.querySelector<HTMLButtonElement>('.cm-souvenir[aria-expanded=true]')
   if(charm)charm.click()
   else resume()
   return
  }
  gamepadMenu(overlay,p)
 }
 function checkMenu(){
  if(!padAvailable||!['pause','end','dead','fail','lost'].includes(state))return
  cancelAnimationFrame(frame);frame=requestAnimationFrame(menuInput)
 }
 window.addEventListener('gamepadconnected',e=>{if(e.gamepad.mapping==='standard')checkMenu()},{signal})
 window.addEventListener('focus',checkMenu,{signal})
 window.addEventListener('gamepaddisconnected',e=>{
  if(!controller.active(e.gamepad.index))return
  manual()
  if(state==='play')menu('pause')
 },{signal})
 root.classList.toggle('cr-touch',touch)
 const pads=[0,1].map(i=>{
  const pad=make('div',ui,'pad');pad.classList.add(i?'cr-right':'cr-left')
  const knob=make('i',pad,'nub');pad.setAttribute('aria-label',i?t.turn:t.move)
  let id=-1
  const drag=(e:PointerEvent)=>{
   if(e.pointerId!==id||state!=='play')return
   const rect=pad.getBoundingClientRect()
   if(!rect.width||!rect.height){release();return}
   let x=(e.clientX-rect.left-rect.width*.5)/(rect.width*.34),y=(e.clientY-rect.top-rect.height*.5)/(rect.height*.34)
   const d=Math.max(1,Math.hypot(x,y));x/=d;y/=d
   if(i){lookX=x;lookY=y}else{walkX=x;walkZ=-y}
   knob.style.transform='translate('+x*104+'%,'+y*104+'%)'
  }
  const reset=()=>{id=-1;if(i)lookX=lookY=0;else walkX=walkZ=0;knob.style.transform=''}
  const release=hold(pad,e=>{id=e.pointerId;drag(e)},reset,drag)
  return release
 })
 const releaseUse=hold(use,()=>{held=true;activate()},()=>{held=false})
 touchRelease(use,activate)
 // A tap on Use can replace it with Skip before the compatibility click
 // arrives at the same coordinates. Require a contact on Skip itself.
 touchRelease(jump,()=>skip=true)
 function steer(dx:number,dy:number,direct=false){
  if(!w||state!=='play'||(!dx&&!dy)||readingFolio())return
  const d=follow(dx,dy,sens,-1)
  if(w.cinematic){
   if(direct)w.gaze?.turn(d.yaw,d.pitch)
   return
  }
  w.yaw+=d.yaw;w.pitch=clamp(w.pitch+d.pitch,-1.35,1.35)
 }
 let locked=false,restoreMouse=false,freeMouse=false
 // Unlike a cinematic, the archive keeps its buttons and left stick live.
 // Never capture the cursor over an open page, including on resume while
 // the original Start gesture is still active.
 const readingFolio=()=>chapter===5&&ui.hasAttribute('data-folio')
 const canLook=()=>state==='play'&&!signal.aborted&&!w.cinematic&&!w.actions&&!w.driving&&!readingFolio()
 let phoneEnabled=!!o.phoneLook,phoneFailed=false,permission=0,noticeUntil=0
 // Only the ferry invites a look around during a directed shot. Do not
 // steer a vehicle, choose a PIN digit or move a scripted shot by tilting.
 const manualLook=()=>!!finger||!!lookX||!!lookY||locked||freeMouse
 const phoneView=()=>state==='play'&&!signal.aborted&&!w.driving&&!w.guiding&&!w.actions&&w.hp>0&&!readingFolio()&&
  (!w.cinematic||chapter===0&&!!w.gaze)
 const phone=phoneInput(()=>phoneView()&&!manualLook(),()=>{
  phoneEnabled=false;phoneFailed=true;noticeUntil=elapsed+5
  tip.textContent=site.motionFail
 })
 signal.addEventListener('abort',phone.stop,{once:true})
 async function togglePhone(enable:boolean){
  const ticket=++permission
  const allowed=enable&&await allowPhone()
  if(signal.aborted||state!=='pause'||ticket!==permission)return phoneEnabled
  phoneFailed=enable&&!allowed
  phoneEnabled=allowed
  return phoneEnabled
 }
 function turnPhone(dt:number,otherLook:boolean){
  if(!phoneEnabled)return false
  if(!phoneView()){
   if(phone.active())phone.stop()
   return false
  }
  if(!phone.active())phone.start()
  if(otherLook||manualLook()){phone.reset();return false}
  const d=w.cinematic?phone.step(dt):phone.step(dt,w.pitch,1.35)
  if(!d.yaw&&!d.pitch)return false
  // The room's horizontal angle increases clockwise. Three's YXZ yaw
  // increases counterclockwise, so pitch alone keeps the same sign.
  if(w.cinematic)w.gaze?.turn(-d.yaw,d.pitch)
  else{w.yaw-=d.yaw;w.pitch=clamp(w.pitch+d.pitch,-1.35,1.35)}
  return true
 }
 function unlock(){
  locked=freeMouse=false
  if(document.pointerLockElement===canvas)document.exitPointerLock()
 }
 function captureMouse(){
  if(!canLook()||document.pointerLockElement||!document.hasFocus())return
  // Keep relative look inside the canvas if browser policy denies capture.
  freeMouse=true
  if(!canvas.requestPointerLock)return
  try{
   Promise.resolve(canvas.requestPointerLock()).then(()=>{
    if(!canLook()&&document.pointerLockElement===canvas)unlock()
   }).catch(()=>{})
  }catch{}
 }
 canvas.onpointerdown=e=>{
  if(state!=='play'||e.button!==0)return
  if(finger){
   if(e.pointerType==='touch'&&e.pointerId!==finger.id)finger.drag=true
   return
  }
  phone.reset()
  if(document.pointerLockElement===canvas){
   if(!w.cinematic)activate()
   return
  }
  // Start on the trusted press. Trackpads often cross the drag threshold
  // before release, and must not require a second, perfectly still click.
  if(e.pointerType==='mouse'&&canLook()){captureMouse();return}
  try{canvas.setPointerCapture(e.pointerId)}catch{return}
  const {clientX:x,clientY:y}=e
  let call=-1
  if(w.gaze&&w.gaze.signal>=0){
   const r=canvas.getBoundingClientRect()
   if(w.gaze.hit(x-r.left,y-r.top,r.width,r.height))call=w.gaze.signal
  }
  finger={id:e.pointerId,x,y,drag:false,signal:call,action:chapter===1?w.actions?.[0]?.run:undefined}
 }
 canvas.onpointermove=e=>{
  if(document.pointerLockElement===canvas)return
  if(freeMouse&&e.pointerType==='mouse'&&canLook()&&Number.isFinite(e.movementX+e.movementY)){
   steer(e.movementX,e.movementY);return
  }
  if(finger?.id===e.pointerId){
   if(e.pointerType==='mouse'&&!(e.buttons&1)){finger=undefined;return}
   const dx=e.clientX-finger.x,dy=e.clientY-finger.y
   if(!finger.drag&&Math.hypot(dx,dy)<(e.pointerType==='touch'?8:3))return
   finger.drag=true
   steer(dx,dy,true);finger.x=e.clientX;finger.y=e.clientY
  }
 }
 canvas.onpointerup=e=>{
  if(finger?.id!==e.pointerId)return
  const end=finger
  finger=undefined
  if(state!=='play'||end.drag||Math.hypot(e.clientX-end.x,e.clientY-end.y)>(e.pointerType==='touch'?8:4))return
  if(end.signal>=0&&end.signal===w.gaze?.signal)activate()
  else if(ui.dataset.duel==='fight')activate()
  else if(end.action&&end.action===w.actions?.[0]?.run)end.action()
 }
 canvas.onpointercancel=canvas.onlostpointercapture=e=>{if(finger?.id===e.pointerId)finger=undefined}
 document.addEventListener('mousemove',e=>{
  if(locked&&document.pointerLockElement===canvas&&Number.isFinite(e.movementX+e.movementY))steer(e.movementX,e.movementY)
 },{signal})
 document.addEventListener('pointerlockchange',()=>{
  const wasLocked=locked
  locked=document.pointerLockElement===canvas
  finger=undefined
  if(locked&&!canLook())unlock()
  else if(wasLocked&&!locked&&state==='play'){
   // A browser may consume Esc entirely when releasing a pointer lock.
   if(document.hasFocus()&&!document.hidden)o.onExit()
   else menu('pause')
  }
 },{signal})
 let pageStep=0
 function reset(keepMouse=false){
  controller.release()
  phone.reset()
  if(!keepMouse)unlock()
  // A rotation releases continuous movement. Keep discrete inputs already
  // queued for the next frame, but never carry them through a pause or exit.
  if(!keepMouse){pressedAt=undefined;tap=skip=false;pageStep=0}
  releaseUse();keys.clear();finger=undefined;held=runFast=false;pads.forEach(f=>f())
 }
 const code=(k:string)=>Number(keys.has(k))
 const mixAxis=(base:number,axis=0)=>axis?clamp(base+axis,-1,1):base
 window.addEventListener('keydown',e=>{
  if(state==='pause'&&e.code==='KeyP'&&!e.repeat&&host.contains(document.activeElement)){
   e.preventDefault();resume();return
  }
  if(state!=='play'||e.altKey||e.ctrlKey||e.metaKey||e.key==='Tab')return
  // Let the focused control consume its own arrows, digits and type-ahead.
  if(ui.dataset.inspect&&e.target instanceof Element&&(e.target.closest('.rm-bench input,.rm-bench select')||e.target.matches('.rm-orbit')&&e.key.startsWith('Arrow')))return
  // B/02 owns all ten digits, including zero and the numeric keypad.
  // Both listeners are on window in capture phase, so stopPropagation
  // alone cannot keep a menu shortcut from also entering a PIN digit.
  if(ui.dataset.rmGarage==='pin'&&/^(Digit|Numpad)[0-9]$/.test(e.code))return
  if(!e.repeat&&/^Digit[1-9]$/.test(e.code)&&w.actions){
   e.preventDefault();e.stopPropagation();w.actions[Number(e.code[5])-1]?.run();return
  }
  if(e.code==='Space'&&document.activeElement?.tagName==='BUTTON')return
  if(!['KeyW','KeyS','KeyA','KeyD','KeyE','KeyF','ArrowUp','ArrowDown','ArrowLeft','ArrowRight','ShiftRight','ShiftLeft','Space','KeyP'].includes(e.code))return
  e.preventDefault();e.stopPropagation()
  // Capture a tap even if both key events fall between rendered frames.
  if((ui.hasAttribute('data-folio')||ui.dataset.warden||ui.dataset.duel==='fight')&&['KeyA','KeyD','ArrowLeft','ArrowRight'].includes(e.code)){
   if(!e.repeat)pageStep+=e.code==='KeyA'||e.code==='ArrowLeft'?-1:1
   return
  }
  if(!e.repeat){
   if(e.code==='KeyE')activate()
   if(e.code==='KeyF')lantern=!lantern
   if(e.code==='Space')skip=true
   if(e.code==='KeyP'){menu('pause');return}
  }
  keys.add(e.code)
 },{signal,capture:true})
 window.addEventListener('keyup',e=>keys.delete(e.code),{signal})
 const suspend=()=>{
  cancelResume()
  controller.release()
  if(state==='lost'||state==='loading')pauseOnReady=true
  if(state==='play')menu('pause')
  else if(state==='loading'&&ashore){ashore.pause();sound.pause()}
 }
 window.addEventListener('blur',suspend,{signal});document.addEventListener('visibilitychange',()=>{if(document.hidden)suspend()},{signal})
 window.addEventListener('pagehide',suspend,{signal})
 // A call or an audio route change can stop the device clock without hiding
 // the page. Only losing an already running clock should cause a pause.
 let running=ctx.state==='running',playedAudio=false
 function audioChanged(){
  if(ctx.state==='closed'){cancelResume();o.onExit();return}
  const interrupted=running&&ctx.state!=='running'
  running=ctx.state==='running'
  if(running&&state==='play')playedAudio=true
  if(interrupted&&audible()&&(state==='play'||state==='loading'))suspend()
  else if(running&&state==='pause'){
   const requested=waiting!==undefined
   cancelResume()
   if(requested&&!document.hidden)resume()
  }
 }
 ctx.addEventListener('statechange',audioChanged,{signal})
 signal.addEventListener('abort',cancelResume,{once:true})
 overlay.addEventListener('focusin',e=>{
  if(waiting!==undefined&&e.target instanceof Element&&!e.target.matches('.cr-main'))cancelResume()
 },{signal})
 function resize(){
  const width=innerWidth,height=innerHeight,dpr=devicePixelRatio
  // Repeated viewport notifications and a new chapter at the same size
  // must not clear the canvas or restart the adaptive frame budget.
  if(!pendingSize&&width===viewWidth&&height===viewHeight&&dpr===viewDpr)return
  if(state==='play')reset(true)
  else finger=undefined
  ratio=resolution.resize(width,height,dpr,profile)
  r.setDrawingBufferSize(width,height,ratio);pendingSize=false
  viewWidth=width;viewHeight=height;viewDpr=dpr
  if(w)lens.resize(w.camera,width,height)
 }
 window.addEventListener('resize',resize,{signal})
 window.addEventListener('orientationchange',()=>reset(true),{signal})
 canvas.addEventListener('webglcontextlost',e=>{
  e.preventDefault()
  pendingSize=true
  ++serial
  // End, defeat and error menus work without GL. Replaying a completed
  // chapter here would recreate its retired checkpoint.
  if(state==='play'||state==='pause'||state==='loading'){
   pauseOnReady ||= state==='pause'||document.hidden||!document.hasFocus()
   menu('lost')
  }
  cancelDeparture()
  l?.dispose?.();l=undefined
  if(w)release(w.scene)
  glass.dispose()
 },{signal})
 canvas.addEventListener('webglcontextrestored',()=>{if(state==='lost')void start(save)},{signal})
 function retry(visit:Visit){
  if(signal.aborted)return
  if(!r.getContext().isContextLost()){void start(visit);return}
  // A device may never restore this canvas. Replace it only on a user gesture.
  o.recover({...o,visit,volume,music,mute,sensitivity:sens,phoneLook:phoneEnabled,
   paused:pauseOnReady,hold:undefined,onVisible:undefined})
 }
 let refreshPaused:(()=>void)|undefined
 // Build only on demand. A paused panel must never expose an action
 // from an earlier scene, nor enumerate choices the player hasn't seen.
 function currentStep(){
  if(ui.hasAttribute('data-duel')||ui.hasAttribute('data-warden')||ui.hasAttribute('data-rm-garage')||w.actions)
   return uiText.names[chapter]
  const action=verb?use.textContent:''
  return [...new Set([objective.textContent||uiText.names[chapter],detail.textContent,action].filter(Boolean))].join('\n')
 }
 function hud(a:string,b='',c=''){
  if(objective.textContent!==a)objective.textContent=a
  if(detail.textContent!==b)detail.textContent=b
  verb=c
  const label=(controller.active()?controller.labels().use+'  ':touch?'':'E  ')+(c||uiText.use)
  if(use.textContent!==label)use.textContent=label
  use.classList.toggle('cr-live',!!c);root.classList.toggle('cr-beacon',!!c)
 }
 let captionLine='',captionKey='',readingTime=0,plainNotice=false
 function say(line:string,secs=4,key=''){
  // A repeated proximity hint must not restart the pendant swing or reset scrolling.
  if(line!==captionLine||key!==captionKey||(!text.firstChild&&line)){
   // Replace only the spoken words within a take. Keep the speaker,
   // pendant animation and audio source mounted across phrase changes.
   const words=chapter===9&&key&&key===captionKey&&text.querySelector('.cm-words')
   if(words)words.textContent=line.slice(line.indexOf(' · ')+3)
   else printCaption(text,chapter,key,line,o.lang)
   captionLine=line;captionKey=key
  }
  // Physics advances by at most 50 ms per frame. Don't let a slow renderer
  // stretch a four-second instruction across the whole room. Keep scripted
  // captions, voice cues and the audio-led prologue on their scene clocks.
  plainNotice=chapter!==0&&!key&&!w.cinematic
  speech=(plainNotice?readingTime:elapsed)+secs
  if(chapter===0&&line)sound.sayLocal(line.replace('CODEX  /  ',''))
 }
 function line(key:string,secs=4,seek=0,caption?:string){
  const full=sound.line(key,seek,secs)
  say(caption??full,secs,key)
 }
 function checkpoint(data:unknown){
  if(o.replay)return
  save={...save,chapter,data:structuredClone(data)}
  if(save.journey){
   if(!park(save,elapsedPlay))return
   elapsedPlay=0
  }
  const slot=checkpointSlot(save)
  if(!slot)return
  try{localStorage.setItem(slot,JSON.stringify({chapter,data:save.data,cycle:save.cycle}))}catch{}
 }
 function move(f:Frame,canWalk:(x:number,z:number)=>boolean,walk=3.4,sprint=6.7){
  const n=Math.max(1,Math.hypot(f.forward,f.right)),d=f.dt*(f.run?sprint:walk)*w.speed/n
  const c=Math.cos(w.yaw),s=Math.sin(w.yaw)
  const dx=(c*f.right-s*f.forward)*d,dz=(-s*f.right-c*f.forward)*d
  const {x,z}=w.pos
  if(dx||dz){
   if(canWalk(x+dx,z+dz)){w.pos.x+=dx;w.pos.z+=dz}
   else if(dx&&canWalk(x+dx,z))w.pos.x+=dx
   else if(dz&&canWalk(x,z+dz))w.pos.z+=dz
  }
  step+=Math.hypot(x-w.pos.x,z-w.pos.z)
  if(step>1.62){step=0;sound.sound('step',Math.sin(f.time*3)*.35)}
  return x!==w.pos.x||z!==w.pos.z
 }
 function hurt(v:number){
  const combat=v>0&&!w.driving&&chapter>=1&&chapter<=4
  w.hp=clamp(w.hp-v*(combat?balance(w.cycle).damage:1),0,1200)
  if(v<=0)return
  injury=Math.min(1,injury+.48)
  if(!w.mild&&(!w.hp||elapsed-ambush>12&&!w.driving)){
   ambush=elapsed;injuryView?.hit(!w.hp);sound.sound('growl',-.4)
  }
 }
 function row(label:string,initial:number,min:number,max:number,change:(v:number)=>void){
  const line=make('label',overlay,'row',label),input=make('input',line,'range')
  input.type='range';input.min=String(min);input.max=String(max);input.step='.01';input.value=String(initial)
  input.oninput=()=>change(input.valueAsNumber)
 }
 function option(label:string,initial:boolean,change:(v:boolean)=>void){
  const line=make('label',overlay,'row',label),input=make('input',line,'check')
  input.type='checkbox';input.checked=initial;input.onchange=()=>change(input.checked)
 }
 function levels(){sound.levels(volume,music,mute)}
 function menu(next:'pause'|'end'|'dead'|'lost'|'loading'|'fail'){
  cancelResume()
  ++permission;phone.stop()
  if(noticeUntil){noticeUntil=0;tip.textContent=movementHelp()}
  restoreMouse=next==='pause'&&(locked||freeMouse)
  if(next!=='loading')visible()
  if(next==='pause'){flush();ashore?.pause();if(drift)drift.hidden=true}
  else if(next!=='loading'){closeShore();supplies?.discard();supplies=undefined}
  overlay.classList.remove('cr-surfacing')
  overlay.dataset.scene=next
  retryAudio.hidden=true
  refreshPaused=undefined
  state=next;cancelAnimationFrame(frame);l?.pause?.();sound.pause();reset()
  pause.hidden=true;ui.hidden=true;overlay.hidden=false;overlay.replaceChildren()
  make('small',overlay,'id','DOMAIN    /    '+chapterNumber(chapter))
  make('h2',overlay,'title',{pause:t.pause,dead:t.lost,end:uiText.end,lost:'WebGL · '+uiText.error,loading:uiText.names[chapter],fail:uiText.error}[next])
  if(next==='loading'){make('p',overlay,'wait','···');return}
  if(next==='pause'){
   btn(overlay,'main',t.resume,resume)

   row(t.sensitivity,sens,.15,2.4,v=>sens=v)
   row(t.volume,volume,0,1,v=>{volume=v;o.setVolume(v);levels()})
   option(site.music,music,v=>{music=v;levels()})
   option(uiText.voices,!mute,v=>{mute=!v;levels()})
   option(t.low,w.mild,v=>w.mild=o.low=v)
   option(t.motion,!w.reduced,v=>{w.reduced=o.reduced=!v;root.classList.toggle('cm-still-motion',!v)})

  }
  if(next==='end'){
   make('p',overlay,'help',uiText.final)
   const wake=()=>{
    if(state!=='end'||signal.aborted)return
    host.dispatchEvent(new CustomEvent('cm-bedroom-wake',{detail:{reduced:w.reduced}}))
    o.onExit()
   }
   if(report?.ending){
    const result=report
    const elapsed=new Date(result.seconds*1000).toISOString().slice(14,19)
    const panel=make('section',overlay,'orbit')
    panel.dir='auto'
    make('strong',panel,'orbit-title',cycleLabel(result.cycle))
    const end=result.ending==='eternal'?'Eternal Recurrence':result.ending==='singularity'?'The Singularity':'Meridiano'
    make('p',panel,'orbit-story',result.ending==='eternal'?words.eternal:result.cycle>=8?words.mirror:words.motto)
    const stats=make('dl',panel,'orbit-grid')
    const summary=[[words.ending,end],[words.time,Math.floor(result.seconds/3600)+':'+elapsed],
     [words.bosses,result.victories.length],[words.secrets,result.earned.filter(i=>catalog[i]?.secret).length],
     [words.trophies,result.earned.length],[words.reward,'◈ +'+result.reward],['DOMAIN',Math.round(result.next/chapters.length*100)+'%']]
    for(const [key,value] of summary){make('dt',stats,'stat',String(key));make('dd',stats,'value',String(value))}
    btn(overlay,'main',words.explore,wake)
    btn(overlay,'next',words.begin+' · NG+'+(result.cycle+1),()=>{
     if(!confirm(cycleLabel(result.cycle+1)+'\n'+words.confirm))return
     const v=beginJourney(true,prizes(),result.id)
     if(!v){make('p',overlay,'help',words.error);return}
     report=undefined;elapsedPlay=0;retry(v)
    })
    btn(overlay,'next',words.menu,o.onMac).classList.add('cr-mac')
   }else{
    if(save.journey)make('p',overlay,'help',words.error)
    btn(overlay,'main',t.exit,wake)
    btn(overlay,'next','♫  Macintosh',o.onMac).classList.add('cr-mac')
    btn(overlay,'next',t.restart,()=>retry({chapter:0,preview:!!archive().run}))
   }
  }else{
   btn(overlay,next==='pause'?'next':'main',uiText.retry,()=>{
    if(state!==next)return
    if(next==='fail'&&importFailed){reopen(save.chapter);return}
    retry(save)
   })
   btn(overlay,'next',t.exit,o.onExit)
  }
  btn(overlay,'acknowledge',site.credits,openCredits)
  if(next==='pause'){
   refreshPaused=stageMenu(overlay,{
    phone:touch||phoneEnabled?{active:phoneEnabled,failed:phoneFailed,words:site,toggle:togglePhone,recenter:resume}:undefined,
    lang:o.lang,help:pauseHelp,current:currentStep,voices:uiText.voices,music:site.music,extra:l?.programme,
    profile:graphicsControl(o.lang,mode=>{
    // Keep the live level intact. Re-budget on resume and use the new
    // geometry tier on the next level load, including an explicit retry.
    profile=mode;pendingSize=true
    const light=lightScene(profile,compact)
    if(lite!==light){supplies?.discard();supplies=undefined;lite=light}
   }).label
   },preferences)
  }
  overlay.scrollTop=0
  overlay.querySelector<HTMLElement>('.cr-main, .cr-next')?.focus({preventScroll:true})
  if(padAvailable)frame=requestAnimationFrame(menuInput)
 }
 // Resume the scene only when the device clock is available. If activation
 // is denied, keep the checkpoint parked and offer a deliberate silent play.
 let waiting:number|undefined,silentPlay=false
 function cancelResume(){
  if(waiting===undefined&&!silentPlay)return
  clearTimeout(waiting);waiting=undefined;silentPlay=false
  const button=overlay.querySelector<HTMLButtonElement>('.cr-main')
  if(button){
   button.removeAttribute('aria-busy');button.removeAttribute('aria-label')
   button.textContent=t.resume
  }
 }
 function resume(){
  if(!l||signal.aborted||document.hidden||state==='play'||ctx.state==='closed')return
  // A device that never started audio (or a player who chose silence)
  // has no interrupted soundtrack to wait for on an ordinary menu close.
  if(state==='pause'&&playedAudio&&ctx.state!=='running'&&audible()&&!silentPlay){
   if(waiting!==undefined)return
   const button=overlay.querySelector<HTMLButtonElement>('.cr-main')!
   button.setAttribute('aria-busy','true');button.setAttribute('aria-label',retryContextLabel)
   button.textContent='♫ …'
   waiting=window.setTimeout(()=>{
    if(ctx.state==='running'){audioChanged();return}
    cancelResume();silentPlay=true
    button.textContent='🔇 '+t.resume
    button.setAttribute('aria-label',t.resume+' · '+audioLabel+' 0%')
   },1200)
   wakeAudio()
   return
  }
  cancelResume()
  running=ctx.state==='running'
  playedAudio=running
  pauseOnReady=false
  ++permission
  cancelAnimationFrame(frame);controller.release()
  if(pendingSize)resize()
  state='play';overlay.hidden=true;pause.hidden=false;ui.hidden=false;last=performance.now()
  if(phoneEnabled&&phoneView())phone.start()
  wakeAudio()
  canvas.focus({preventScroll:true});sound.resume();clock=sound.now()-elapsed
  l.resume?.(last)
  // Ask while activation from Start/Resume is still available. A long
  // chapter load can outlive it, so a press in the world always retries.
  if(!controller.active()&&(restoreMouse||(chapter===5&&!touch))){
   if(navigator.userActivation?.isActive)captureMouse()
   else if(canLook())freeMouse=true
  }
  restoreMouse=false
  if(drift)drift.hidden=false
  ashore?.wake();ashore?.resume()
  if(chapter===0)sound.speak(elapsed)
  frame=requestAnimationFrame(draw)
 }
 function illuminate(){
  // Compile and draw with the same light inventory. The forest keeps
  // a zero-power slot while reading and the bike supplies Rome's spot.
  const lit=lantern&&!w.cinematic&&chapter!==6&&chapter<9
  torch.visible=chapter===1||lit||(chapter===2&&!w.headlight)
  torch.intensity=lit?(w.beam??115):0
  if(chapter===1){
   // A saved chase can start before the torch has ever been on. Both
   // cameras still sample a shadow texture in every lit material.
   torch.shadow.autoUpdate=lit
   torch.shadow.needsUpdate=lit||!torch.shadow.map
  }
 }
 let land:ReturnType<typeof shore>|undefined
 async function start(visit:Visit,washedAshore=false){
  const token=++serial
  echo?.dispose();echo=undefined
  if(!finished||chapter!==3||visit.chapter!==4)cancelDeparture()
  const advancing=finished&&chapter>0&&visit.chapter===chapter+1&&!visit.preview
  const beacon=chapter===0&&visit.chapter===1?w?.beacon:undefined
  requested=false
  if(!washedAshore||!beacon)closeShore()
  if(visit.chapter!==1){supplies?.discard();supplies=undefined}
  importFailed=false
  if(state==='play')l?.pause?.()
  l?.dispose?.();l=undefined
  void import('./game-preload').then(m=>{
   if(token===serial)return m.warmGame(signal,o.lang,visit)
  }).catch(()=>{})
  chapter=visit.chapter;root.classList.toggle('cr-rome',chapter===2);finished=false;save=visit
  // Persist the crossing before the next import or GPU upload. Direct
  // starts, previews and the prologue reward keep their own save rules.
  if(advancing)checkpoint(undefined)
  root.classList.toggle('cr-theatre',chapter===9)
  if(!controller.active())tip.textContent=movementHelp()
  // Keep the crossing reward even if the first forest upload forces a reload.
  if(beacon)checkpoint({beacon})
  dial();menu('loading');sound.clear()
  if(washedAshore&&beacon){
   mist(beacon)
   overlay.classList.add('cr-surfacing')
   if(!document.hidden)sound.resume()
   ashore=landfallSound(sound.audio.ctx,sound.audio.fx,beacon==='jade')
   if(document.hidden)ashore.pause()
  }
  if(w)release(w.scene)
  root.classList.remove('cm-dub-it')
  r.renderLists.dispose();speech=elapsed=injury=step=fatal=0;ambush=-18;text.textContent='';lantern=true
  hintUntil=7;readingTime=0
  mark.textContent='DOMAIN   /   '+chapterNumber(chapter)+(visit.cycle?' · NG+'+visit.cycle:'');hud('');cover.style.opacity='0'
  const scene=new T.Scene(),camera=lens.create(innerWidth,innerHeight)
  land=washedAshore&&!o.reduced?shore(camera):undefined
  injuryView=chapter&&chapter!==1&&chapter<9?parasite(camera,!lite):undefined
  scene.add(camera);scene.background=new T.Color(0x040608)
  torch=new T.SpotLight(0xffefd7,115,35,.44,.68,1.62);torch.position.set(.13,-.1,-.06);torch.target.position.set(.02,-.1,-7)
  r.shadowMap.enabled=chapter===1
  if(chapter===1){
   r.shadowMap.type=T.PCFShadowMap
   torch.castShadow=true
   torch.shadow.mapSize.setScalar(lite?512:1024)
   torch.shadow.camera.near=.145
   torch.shadow.normalBias=.021
   torch.shadow.bias=-.00013
   torch.shadow.radius=1.6
  }
  camera.add(torch,torch.target)
  w={cycle:visit.journey?cycleOf(visit.cycle):0,
    form:(key,extra)=>{if(token===serial)logBoss(key,extra)},
    victory:key=>{if(token===serial)logBoss(key)},scene,camera,touch,lang:o.lang,high:!lite,reduced:o.reduced,mild:o.low,it,pos:new T.Vector3(),yaw:0,pitch:0,eye:1.64,cinematic:false,speed:1,hp:1200,
    signal,ui,exit:o.onExit,finishChapter:()=>{
     try{localStorage.setItem('cm.completed.'+chapters[chapter].key,'1')}catch{}
    },move,hurt,hud,say,line,audio:sound.audio,sound:sound.sound,music:sound.music,project:sound.project,checkpoint,done:()=>{finished=true}}
  if(chapter===3&&!o.replay)w.boardFlight=()=>{
   if(departure||signal.aborted||token!==serial)return
   departure=flightFiles()
   departure.board()
  }
  if(chapter===4)w.flightFiles=departure
  w.beacon=beacon
  resize();levels()
  try{
   const code=chapters[chapter].load().catch(error=>{
    if(token===serial&&!signal.aborted)importFailed=true
    throw error
   })
   // Overlap scene construction, first uploads and voice decoding. The
   // mixer stays paused until resume(), including lines queued on entry.
   const theatre=chapter===9?visit.data as {phase?:string;found?:unknown}|undefined:undefined
   const phase=theatre?.phase
   // A completed inventory is restored directly into the final dialogue.
   const finale=phase==='resolve'||(phase==='search'&&Array.isArray(theatre?.found)&&theatre.found.length>=23)
   const spoken=phase==='alarm'||phase==='incident'||finale
   // The archive speaks only on pickup, never on entry or when reopening
   // a saved page. Its bank can join the active line at the playhead.
   const voice=sound.narration(chapter,chapter!==5&&(chapter!==9||spoken)).catch(()=>{})
   // A resumed line can start on the very first frame. Decode just the
   // relevant artwork during assembly, never hold the scene for an image.
   if(preferences.prefs.props&&preferences.prefs.subtitles&&(chapter===0||spoken)){
    for(const file of finale?['flavio-pendant.svg']:['props.webp','flavio-pendant.svg']){
     const image=new Image()
     image.src=base+'stage/'+file
     void image.decode?.().catch(()=>{})
    }
   }
   const module=await code
   if(token!==serial||signal.aborted)return
   const factory=chapter===1&&supplies?supplies:module
   const level:Level=await factory.create(w,visit.data)
   if(factory===supplies)supplies=undefined
   if(token!==serial||signal.aborted){level.dispose?.();release(scene);return}
   l=level
   if(level.opening){
    const context=r.getContext()
    const active=()=>token===serial&&!signal.aborted&&!context.isContextLost()
    if(!await prepare(level.opening,active)||!active())return
   }
   if(level.ready||level.opening){
    // Compile in parallel with texture loading, including the oak on the boat.
    // Leave the gameplay clock stopped until the first GPU upload.
    illuminate()
    r.compile(scene,camera)
    level.warmup?.(r)
    const textures=level.ready?await level.ready:[]
    if(token!==serial||signal.aborted)return
    // Include the road materials. Their first use is several minutes into
    // a normal walk. Don't block the first steering input with an upload.
    const gl=r.getContext(),ext=gl.getExtension('KHR_parallel_shader_compile')
    const valid=()=>token===serial&&!signal.aborted&&!gl.isContextLost()
    const breathe=()=>new Promise<void>(ok=>setTimeout(ok,8))
    const deadline=performance.now()+2400
    while(valid()&&ext&&performance.now()<deadline&&r.info.programs?.some(p=>
     p.program&&!gl.getProgramParameter(p.program as WebGLProgram,ext.COMPLETION_STATUS_KHR)
    ))await breathe()
    // Load assets and compile during the approach. Let the mirror free
    // the room's textures before the first large upload on mobile.
    if(compact&&o.hold)await o.hold
    if(!valid())return
    for(let i=0;i<textures.length;i++){
     r.initTexture(textures[i])
     if(chapter===0){
      await breathe()
      if(!valid())return
     }
    }
    if(!w.cinematic){
     camera.position.copy(w.pos);camera.position.y+=w.eye
     camera.rotation.set(w.pitch,w.yaw,0,'YXZ')
    }
    if(!document.hidden){
     level.beforeRender?.(r)
     glass.render(scene,camera,0,0,w.reduced)
     await breathe()
     if(!valid())return
    }
   }
   await voice
   if(token!==serial||signal.aborted||r.getContext().isContextLost())return
   if(o.hold){
    await o.hold
    if(token!==serial||signal.aborted)return
    o.hold=undefined
   }
   if(w.cycle)echo=cycleWorld(w,chapter,w.cycle)
   if(!visit.data&&chapter>0&&save===visit)checkpoint(undefined)
   if(document.hidden||pauseOnReady)menu('pause');else resume()
  }catch(e){if(token===serial&&!signal.aborted){cancelDeparture();console.error(e);menu('fail')}}
 }
 function draw(now:number){
  if(state!=='play'||!l)return
  // The animation frame can arrive before the queued statechange event.
  if(running!==(ctx.state==='running'))audioChanged()
  if(state!=='play'||signal.aborted)return
  const pad=poll()
  if(state!=='play')return
  if(pad?.pause){menu('pause');return}
  const delta=now-last,dt=clamp(delta*.001,0,.05)
  last=now;elapsed=chapter===0?Math.max(elapsed+dt,sound.now()-clock):elapsed+dt
  if(save.journey)elapsedPlay+=clamp(delta*.001,0,.5)
  const next=resolution.sample(delta)
  if(next!==ratio){ratio=next;r.setPixelRatio(next)}
  const horizontal=code('ArrowRight')-code('ArrowLeft'),vertical=code('ArrowDown')-code('ArrowUp')
  if(pad){
   if(pad.light)lantern=!lantern
   if(pad.skip)skip=true
   if(pad.pressed)activate()
   if(w.actions?.length&&w.actions===seenActions){
    if(pad.choice){choice=(choice+pad.choice+w.actions.length)%w.actions.length;labelChoices()}
    if(pad.choose){
     try{w.actions[choice]?.run()}catch(e){console.error(e);menu('fail');return}
     if(signal.aborted||state!=='play')return
    }
   }
  }
  const ax=lookX+horizontal+(pad?.lookX??0),ay=lookY+(w.gaze?vertical:0)+(pad?.lookY??0)
  const steering=!!(ax||ay)
  const tilted=turnPhone(Math.max(0,delta)*.001,steering)
  if(!w.cinematic||w.gaze)steer(ax*dt*610,ay*dt*500,true)
  const f={dt,now:performance.now(),pressedAt,mediaDt:clamp(delta*.001,0,.25),time:elapsed,
   looking:!!finger?.drag||steering||tilted,pageTurns:pageStep,
   forward:mixAxis(code('KeyW')-code('KeyS')-vertical+walkZ,pad?.forward),
   right:mixAxis(code('KeyD')-code('KeyA')+walkX+(w.driving?horizontal:0),pad?.right),
   run:runFast||keys.has('ShiftLeft')||keys.has('ShiftRight')||!!pad?.run,
   use:tap||held||keys.has('KeyE')||!!pad?.use,pressed:tap,light:lantern,skip}
  pageStep=0
  pressedAt=undefined;tap=skip=false
  readingTime+=f.mediaDt
  if((plainNotice?readingTime:elapsed)>speech&&text.firstChild)text.replaceChildren()
  try{
   if(fatal===0)l.tick(f)
   echo?.tick(dt)
   lens.afterTick(w.camera)
   // A trophy replay is a screening only. Never advance the campaign.
   if(o.replay&&(w.driving||finished)){o.onExit();return}
   if(chapter===0){
    if(!requested&&!finished&&elapsed>=54)prepareTrees()
    if(w.beacon&&!f.skip)mist(w.beacon)
   }else if(chapter===1&&ashore){
    if(drift){
     drift.style.opacity=String(1-T.MathUtils.smoothstep(elapsed,.13,.91))
     if(elapsed>=.91){drift.remove();drift=undefined}
    }
    if(elapsed>=3.65)closeShore()
   }
   if(w.hp<=0){
    fatal+=dt;l.defeat?.(fatal)
    if(w.mild||fatal>=1.05||f.skip){menu('dead');return}
   }
   injuryView?.render(dt,w.mild,w.reduced)
   choices();screening();dial(chapter===6&&w.driving&&w.hp>0?w.mach:undefined,chapter===2&&w.hp>0?w.kph:undefined,w.speedLimit)
   if(finished){
    if(chapter<9&&w.hp>0&&(chapter!==0||!f.skip))award('chapter',chapter)
    if(save.journey&&!o.replay){
     const result=advance(save,elapsedPlay,prizes(),w.beacon)
     if(result){
      elapsedPlay=0
      if(result.ending){
       awardCycle(Math.min(8,result.cycle),result.ending==='eternal')
       result.earned=prizes().filter(i=>!result.before.includes(i))
       report=result
      }
     }else if(chapter<chapters.length-1){menu('fail');return}
    }
    if(chapter===chapters.length-1){
     menu('end')
     const slot=checkpointSlot(save)
     if(slot&&(!save.journey||report))try{localStorage.removeItem(slot)}catch{}
    }else void start({chapter:chapter+1,journey:save.journey,preview:save.preview,cycle:save.cycle},chapter===0&&elapsed>=78&&!f.skip)
    return
   }
   if(!w.cinematic){
    w.camera.position.copy(w.pos);w.camera.position.y+=w.eye
    w.camera.rotation.set(w.pitch,w.yaw,0,'YXZ')
   }
   if(land&&!land(elapsed,w.reduced,!!(f.forward||f.right),dt))land=undefined
   illuminate()
   const audioOff=ctx.state!=='running'
   const retryable=audioOff?audible():sound.unavailable()&&volume>0&&voicesOn()
   const label=audioOff?retryContextLabel:retryVoiceLabel
   if(retryable&&retryAudio.textContent!==label)retryAudio.textContent=label
   if(chapter===9)root.classList.toggle('cm-dub-it',sound.audio.italianCast())
   setHidden(retryAudio,!retryable)
   const reading=chapter===1&&!!w.actions
   // Opening the page demonstrates the controls. Keep the impact in view
   // when it closes, even if a checkpoint starts next to the page.
   if(reading||f.pressed||f.looking||f.forward||f.right)hintUntil=0
   root.classList.toggle('cr-reading',reading)
   root.classList.toggle('cm-still-motion',w.reduced)
   root.classList.toggle('cr-film',w.cinematic)
   if(w.cinematic){
    pads[1]()
    if(!w.driving)pads[0]()
   }
   if((locked||freeMouse)&&!canLook())unlock()
   root.classList.toggle('cr-driving',!!w.driving)
   setHidden(jump,!w.cinematic||!!w.driving||reading||(chapter===3&&!!w.actions))
   // A narrow desktop window can wrap the help over a dialogue even in portrait.
   // Defer both hints and phone notices without spending their reading time.
   const captioned=!!text.firstChild||!!w.screening?.subtitle
   const canHint=preferences.prefs.hints&&!ui.hasAttribute('data-folio')&&!w.actions&&!w.driving&&
    (controller.active()||!(touch||w.cinematic))
   if(captioned){
    if(noticeUntil)noticeUntil+=dt
    if(canHint&&hintUntil>elapsed)hintUntil+=dt
   }
   if(noticeUntil&&elapsed>=noticeUntil){noticeUntil=0;tip.textContent=movementHelp()}
   setHidden(tip,captioned||!noticeUntil&&(!canHint||elapsed>hintUntil))
   setPressed(light,lantern);setPressed(sprint,f.run)
   if(lastHealth!==w.hp){
    lastHealth=w.hp
    bar.style.transform='scaleX('+clamp(w.hp/1200,0,1)+')'
    const hpText=Math.round(w.hp)+' HP'
    if(count.textContent!==hpText)count.textContent=hpText
   }
   injury=Math.max(0,injury-dt*.72);cover.style.opacity=String(injury*(w.mild?.34:.88))
   l.beforeRender?.(r)
   glass.render(w.scene,w.camera,w.trip??0,elapsed,w.reduced,w.focus,w.interference)
   visible()
  }catch(e){console.error(e);menu('fail');return}
  frame=requestAnimationFrame(draw)
 }
 void start(save)
 return ()=>{
  if(signal.aborted)return
  flush();++serial;cancelAnimationFrame(frame);ac.abort()
  for(const stop of [reset,cancelDeparture,closeShore,()=>supplies?.discard(),()=>{if(state==='play')l?.pause?.()},
    ()=>echo?.dispose(),()=>l?.dispose?.(),()=>sound.dispose(),
    ()=>w&&release(w.scene),()=>glass.dispose(),()=>r.dispose(),()=>{if(!r.getContext().isContextLost())r.forceContextLoss()},()=>root.remove()]){
   try{stop()}catch(error){console.error(error)}
  }
 }
}
