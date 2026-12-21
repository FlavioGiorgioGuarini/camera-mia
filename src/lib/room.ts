import {compactDevice,graphics,graphicsControl} from './graphics-profile'
import {lightScene,sampling,type Profile} from './crossing/quality'
import {trophies} from './trophies'
import {award,progress as trophyProgress} from './awards-game'
import {awardWords} from './awards-words'
import {routeLabels} from './route-labels'
import {classic} from './classic'
import {signedPaper} from './folio-paper'
import {hold} from './hold'
import {roomMotion} from './room-motion'
import {bedroomWake,wakeDuration} from './bedroom-wake'
import {clipRay,sightLines,visibleHit} from './sight'
import {surface} from './finish'
import {retireUndercoats} from './patina'
import {parkMaps,parkStudio} from './park-maps'
import {gallery} from './awards'
import {gateClock,opening,rendezvous,liquidLayer} from './sluice'
import {inks,type Proof} from './foil'
import {fishing} from './balcony'
import {composition} from './framing'
import {wirePickLayer} from './fairy-lights'
import {threadNames} from './light-mix'
import {inspection} from './inspection'
import {travelCopy} from './travel-copy'
import {optics} from './optics'
import {follow} from './look'
import {followPointer} from './follow-pointer'
import {allowPhone,phoneInput,phoneSensitivity} from './phone-look'
import * as T from 'three'
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js'
import {gear,vision} from './catalog'
import {makeStudio} from './studio'
import {switchBus,tide,touchSound} from './audio'
import {rippleSound} from './mercury-audio'
import {keyAudio} from './m96-audio'
import {keyboardView} from './m96-view'
import {partsView} from './parts-view'
import {nearestPad} from './push'
import {adjust,kit,playPad} from './performance'
export async function createRoom(dialog:HTMLDialogElement,t:Record<string,string>,open:(id:string)=>void,progress?:(percent:number)=>void){
 const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches
 const compact=compactDevice(),resolution=sampling(compact,true)
 let profile=graphics(),lite=lightScene(profile,compact),pixel=1,lost=false
 const element=document.createElement('canvas')
 const context=element.getContext('webgl2',{antialias:!lite,powerPreference:'high-performance'})
 if(!context)throw new Error(t.error)
 progress?.(25)
 const r=new T.WebGLRenderer({canvas:element,context}),s=new T.Scene(),c=new T.PerspectiveCamera(56,1,.012,245)
 c.layers.enable(1)
 r.toneMapping=T.AgXToneMapping;r.toneMappingExposure=.97
 let post:ReturnType<typeof optics>|undefined
 const el=r.domElement,host=dialog.querySelector<HTMLElement>('#world')!,tags=dialog.querySelector<HTMLElement>('#tags')!,buttons=dialog.querySelector<HTMLElement>('#controls')!
 host.append(el)
 let intro:ReturnType<typeof classic>|undefined,prepared=false
 function releaseIntro(){
  intro=undefined
  // The Mac has just freed its meshes and textures. Warm one frame under
  // Finder before the file is interactive. An early boot can precede setup.
  if(!prepared||!running||document.hidden||lost||context!.isContextLost()||document.documentElement.dataset.arriving!=='desktop')return
  c.lookAt(aim);c.updateMatrixWorld()
  r.render(s,c)
 }
 if(progress&&!dialog.hasAttribute('data-returning')&&document.documentElement.dataset.arriving==='active'){
  try{intro=classic(r,dialog,reduced,releaseIntro)}
  catch{delete dialog.dataset.classic}
 }
 let env:T.WebGLRenderTarget|undefined
 function lightRoom(){
  const factory=new T.PMREMGenerator(r),lighting=new RoomEnvironment()
  // Stay within PMREM's twenty taps on a 256px cube face.
  env=factory.fromScene(lighting,.039)
  s.environment=env.texture;s.environmentIntensity=.34
  lighting.dispose();factory.dispose()
 }
 function releaseLighting(){
  s.environment=null;env?.dispose();env=undefined
 }
 r.shadowMap.enabled=!lite;r.shadowMap.type=T.PCFShadowMap
 progress?.(31)
 const {keyboardRig,mouseRig,reflect,ripple,spool,wound,proof,printSign:printWall,targets,act:moveStudio,tick,revealTray,inspectMouse,armPosition,engaged,putDown}=await makeStudio(s,lite,reduced,t,progress,profile==='auto'&&!compact)
 // The browser may have recycled WebGL during the network wait, before
 // our listeners were installed. resume() lights only a usable context.
 lost=context.isContextLost()
 const chime=rippleSound(switchBus)
 function disturb(uv:T.Vector2,x:number){
  if(ripple.touch(uv)&&typeof AudioContext!=='undefined')chime.play(2*x/innerWidth-1,uv.y)
 }
 function act(id:string,value?:number){
  moveStudio(id,value)
  if(id==='sash'&&engaged(id))award('window.open')
  if(id==='fan'&&engaged(id))award('fan.on')
  if(id==='phone'&&value===1&&engaged('phone-back'))award('phone.reverse')
 }
 s.background=new T.Color(0x282534)
 const status=document.createElement('span');status.id='tip';status.role='status';dialog.append(status)
 const advice=dialog.querySelector<HTMLElement>('#retro')!.dataset
 let orientation=0
 dialog.addEventListener('cm-entered',()=>{
  if(orientation||crossing||mode!=='home'||panel.open||dialog.classList.contains('clean'))return
  orientation=1
  if(!status.textContent)note(document.documentElement.hasAttribute('data-studio-pad')?'Ⓡ ↔':advice.look!)
 })
 function looked(){
  if(orientation!==1)return
  orientation=2
  if(!status.textContent||status.textContent===advice.look||status.textContent===t.drag||status.textContent==='Ⓡ ↔')note('◇ '+advice.select!)
 }
 function explored(){
  orientation=3
  if(status.textContent===advice.look||status.textContent==='◇ '+advice.select||status.textContent==='Ⓡ ↔')status.textContent=''
 }
 let timer=0
 function note(text:string){clearTimeout(timer);status.textContent=text;timer=window.setTimeout(()=>status.textContent='',4500)}
 // Clear only the free-camera prompt. Leave sensor and WebGL alerts intact.
 function dismissWalkTip(){
  if(status.textContent!==t.drag)return
  clearTimeout(timer);status.textContent=''
 }
 const v=(x:number,y:number,z:number)=>new T.Vector3(x,y,z),goal=v(.2,.52,0),look=v(1.63,.24,0),aim=look.clone()
 let crossing=false,free=false,mode='home',yaw=0,pitch=0,selected='',speed=1
 const keys=new Set<string>(),ray=new T.Raycaster()
 ray.layers.enable(wirePickLayer)
 function where(id:string){return targets[id].getWorldPosition(new T.Vector3())}
 const dist:Record<string,number>={ring:.085,tape:.26,mac:.65,monitor:.89,mouse:.29,key:.64}
 const motionPath=roomMotion()
 let waking:ReturnType<typeof bedroomWake>|undefined,wakeTime=0
 function endWake(){
  if(!waking)return false
  waking=undefined
  dialog.classList.remove('awakening')
  dialog.style.removeProperty('--lid')
  return true
 }
 function awaken(still:boolean){
  cancelInput();home()
  // Finish the old mirror move so it cannot resume after the last frame.
  motionPath.update(2,c.position,aim,goal,look)
  if(still||reduced||lost||matchMedia('(prefers-reduced-motion: reduce)').matches)return
  waking=bedroomWake(where('bed'));wakeTime=0
  dialog.style.setProperty('--lid','1')
  dialog.classList.add('awakening')
 }
 let detour=false
 function cans(id:string){
  const p=where(id),left=id==='aiaiai',u=targets[id].userData.progress||0
  const raised=T.MathUtils.smoothstep(u,.13,.95)
  // Follow from above the laptop and pull back as the earcups leave the shelf.
  look.set(p.x-.327*raised,p.y+.229*raised,p.z+(left?.03:.016)*raised)
  goal.copy(look).add(v(-(c.aspect<1?.328:.273),.151-.118*raised,(left?.113:.067)-.206*raised))
 }
 function focus(id:string){
  explored()
  const seat=targets.chair
  const chairView=id==='sit'||id==='wires'
  // Clear the backrest on the way in, the keyboard shelf on the way out.
  detour=!reduced&&(chairView||mode==='wires'||seat.userData.seated||
   (free&&c.position.z>.4&&['ring','mouse','tape','passport'].includes(id)))
  seat.userData.seated=id==='sit'
  dismissWalkTip()
  selected=id;putDown(id);free=false;mode=id;resetSensors()
  if(chairView||id==='chair'){
   if(id==='sit'){
    goal.set(c.aspect<1?.50:.65,.487,c.aspect<1?.14:0)
    look.set(1.63,c.aspect<1?.62:.32,c.aspect<1?.161:0);selected=''
   }else if(id==='wires'){
    goal.set(.375,-.245,0);look.set(1.58,-.54,0)
   }else{
    goal.set(c.aspect<1?-.61:-.515,.35,.19);look.set(.542,-.13,.91)
   }
   syncControls();return
  }
  if(id==='garland'){
   // Frame the whole suspended return, including its clips and the turn
   // around the monitor, above the lighting panel.
   const d=c.aspect<1?1.8:2.45
   goal.set(1.93-d,.728,.615);look.set(1.93,.711,.776)
   act('garland');syncControls();return
  }
  if(id==='lamp'||id==='lens'){
   // Keep the frame clear for the cable, lens and supporting gooseneck.
   const detail=id==='lens'
   if(detail){
    goal.set(1.553,.229,.257);look.set(1.605,.102,.216)
   }else{
    const tall=c.aspect<1
    goal.set(tall?.58:.635,.214,tall?.237:.225)
    look.set(1.61,.045,tall?.179:.141)
   }
   syncControls();return
  }
  const p=where(id);if(id==='mic')p.add(v(-.067,.515,-.247))
  if(id==='mouse'||id==='key'){revealTray();p.x=id==='mouse'?1.085:1.10}
  if(id==='desk'){home();look.y=0;return}
  if(id==='trophies'){
   const tan=Math.tan(c.fov*Math.PI/360)
   goal.copy(p).add(v(0,0,.06+Math.max(.375/tan,.264/(tan*c.aspect))))
  }
  else if(id==='instruments'){
   p.y+=.62;p.z+=.072
   const tan=Math.tan(c.fov*Math.PI/360)
   const d=.185+Math.max(.55/tan,.795/(tan*c.aspect))
   goal.copy(p).add(v((c.aspect<1?.06:.16)*d,.625*d,.781*d))
  }
  else if(id==='mirror'){
   const tan=Math.tan(c.fov*Math.PI/360)
   goal.copy(p).add(v(0,c.aspect<1?.224:.39,Math.max(.764/tan,.417/(tan*c.aspect))))
  }
  else if(id==='window'){
   const factor=Math.tan(c.fov*Math.PI/360)
   goal.copy(p).add(v(-.006,-.084,Math.min(1.60,Math.max(.805/factor,.624/(factor*c.aspect)))))
   p.y-=.036
  }
  else if(id==='phone'){
   // The handset lifts into the gap ahead of the interface. Use final
   // coordinates so interrupting the move never changes the camera target.
   p.set(1.247,.18132,-.205)
   const distance=Math.max(.219,.145/Math.tan(c.fov*Math.PI/360),.077/(c.aspect*Math.tan(c.fov*Math.PI/360)))
   goal.copy(p).add(v(-.955*distance,.30*distance,-.073*distance))
  }
  else if(id==='mic')goal.set(c.aspect<1?.49:.856,.794,-.129)
  else if(id==='buds'){
   p.y+=.012
   goal.copy(p).add(v(c.aspect<1?-.118:-.085,.057,-.018))
  }
  else if(id==='ath'||id==='aiaiai')cans(id)
  else if(id==='bag')goal.set(-.29,.19,-.99)
  else if(id==='fan'){
   p.y+=.31
   // Look down the outlet axis at rest, clear of the sweep on either side.
   const offset=c.aspect<1?.52:.615
   goal.copy(p).add(v(offset,.078,-offset))
  }
  else if(id==='bed'){
   p.y+=.19
   if(c.aspect<1)goal.set(.88,1.075,.008)
   else goal.set(.64,.655,.038)
  }
  else if(id==='push'||id==='volt'){
   const pad=id==='push',tan=Math.tan(c.fov*Math.PI/360)
   const d=Math.max((pad?.234:.165)/tan,(pad?.245:.189)/(tan*c.aspect))
   if(!pad)p.x-=.03
   goal.copy(p).add(v(-d*.557,d*.83,pad?-.041:0))
  }
  else if(id==='passport'){
   // Look through the front opening between the shelf and audio interface.
   p.x-=.023;p.y-=.036
   const d=Math.max(.194,.079/(c.aspect*Math.tan(c.fov*Math.PI/360)))
   goal.copy(p).add(v(-d,d*.4,0))
  }
  else if(id==='tape'||id==='ring'){
   const tape=id==='tape',tan=Math.tan(c.fov*Math.PI/360)
   const d=Math.max(tape?.189:.061,(tape?.082:.022)/(tan*c.aspect))
   p.y+=tape?.015:.008
   goal.copy(p).add(v(-d,d*.245,-d*.13))
  }
  else if(id==='adam'){
   const distance=.14+Math.max(.404,.165/(c.aspect*Math.tan(c.fov*Math.PI/360)))
   goal.copy(p).add(v(-distance*.98,.036,-distance*.1987))
  }
  else if(id==='cv'){
   const tan=Math.tan(c.fov*Math.PI/360)
   goal.copy(p).add(v(-Math.max(.714/tan,.392/(tan*c.aspect)),0,0))
  }
  else if(id==='logo'){
   const tan=Math.tan(c.fov*Math.PI/360)
   goal.copy(p).add(v(-Math.max(.865/tan,.539/(tan*c.aspect)),.018,.04))
  }
  else if(id==='sponsor')goal.copy(p).add(v(-Math.max(.82,.49/(c.aspect*Math.tan(c.fov*Math.PI/360))),.025,0))
  else if(id==='rack')goal.set(.73,.56,1.23)
  else {let d=(dist[id]||.6)*(c.aspect<1?1.18:1)
   goal.copy(p).add(v(-d*.84,d*(['key','mouse'].includes(id)?.96:.38),-.13*d))
  }
  if(id!=='ath'&&id!=='aiaiai')look.copy(p)
  syncControls()
 }
 function home(){
  detour=!reduced&&(mode==='wires'||!!targets.chair.userData.seated)
  targets.chair.userData.seated=false
  dismissWalkTip()
  free=false;selected='';mode='home';resetSensors()
  homeFrame(composition(innerWidth,innerHeight));syncControls()
 }
 function homeFrame({back,eye,aim,offset}:ReturnType<typeof composition>){
  goal.set(back,eye,-.022)
  look.set(1.6,aim,offset)
 }
 function setFree(){
  dismissWalkTip()
  detour=false
  if(!free){let dir=c.getWorldDirection(v(0,0,0));yaw=Math.atan2(dir.z,dir.x);pitch=Math.asin(dir.y);goal.copy(c.position);free=true;mode='free';selected='';syncControls()}
 }
 function button(title:string,fn:()=>void){let b=document.createElement('button');b.textContent=title;b.onclick=fn;buttons.append(b);return b}
 const homeBtn=button('⌂',home);homeBtn.setAttribute('aria-label',t.home)
 const walk=button(t.free,()=>{if(free)home();else{setFree();note(t.drag)}})
 const route=['home','mac','push','ring','tape','logo','bag','mirror']
 const scroll=document.createElement('div');scroll.id='scroll';scroll.tabIndex=0;scroll.setAttribute('aria-label',t.guide);dialog.append(scroll)
 for(let id of route){const b=document.createElement('button');b.textContent=id==='home'?t.home:t[gear[id]]||gear[id];b.onclick=()=>id==='home'?tourStep(0):open(id);scroll.append(b)}
 function tourStep(i:number){const id=route[i];if(i===0)home();else focus(id);mode='guide';syncControls()}
 scroll.onscroll=()=>{if(mode==='guide')tourStep(Math.min(route.length-1,Math.round(scroll.scrollTop/scroll.clientHeight)))}
 const tour=button(t.guide,()=>{if(mode==='guide')home();else{tourStep(0);scroll.scrollTop=0;scroll.focus();note(t.guideStart+' ↓')}})
 const level=graphicsControl(document.documentElement.lang,mode=>{
  // A quality change must not re-home the camera or restart a guided visit.
  try{setProfile(mode);sizeBuffer()}
  catch{
   setProfile(graphics());sizeBuffer()
   note(t.error);return false
  }
 },true)
 level.select.addEventListener('focus',stopWalk)
 buttons.append(level.label)
 const settings=button('⚙',()=>open('settings'));settings.setAttribute('aria-label',t.settings)
 const dpad=document.createElement('div');dpad.id='dpad';dialog.append(dpad)
 const directions=new Set<string>()
 const releases=['w','a','s','d'].map((key,i)=>{
  const button=document.createElement('button')
  button.type='button';button.setAttribute('aria-label',['↑','←','↓','→'][i])
  button.style.setProperty('--turn',[-90,180,90,0][i]+'deg')
  dpad.append(button)
  return hold(button,()=>{looked();dismissWalkTip();directions.add(key)},()=>directions.delete(key))
 })
 let sticks:{right:number,forward:number,lookX:number,lookY:number}|undefined
 function stopWalk(){sticks=undefined;keys.clear();for(const release of releases)release()}
 function padMotion(input?:typeof sticks){
  if(!input||!running||crossing||panel.open||lost||!dialog.open||document.hidden||document.documentElement.hasAttribute('data-arriving')){
   sticks=undefined
   return
  }
  if(mode!=='balcony'&&!free)setFree()
  if(input.lookX||input.lookY||input.forward||input.right)looked()
  sticks=input
 }
 // Confirm the object in the centre using the same occlusion rules as pointer picking.
 function padConfirm(){
  if(endWake())return
  if(!running||crossing||panel.open||lost||!dialog.open)return
  if(dialog.classList.contains('clean')){clean(false);return}
  if(mode==='balcony'){trip.start();return}
  const hit=pick()
  let node:T.Object3D|null=hit?.object??null
  while(node&&!node.userData.id)node=node.parent
  const id=node?.userData.id
  if(id&&id!=='logo')choose(id)
  else document.getElementById('menu')?.focus({preventScroll:true})
 }
 const sill=document.createElement('div')
 sill.id='sill';sill.setAttribute('role','group');sill.setAttribute('aria-label',t.harbour)
 dialog.append(sill)
 const sash=button('',()=>change('sash')),shade=button('',()=>change('window')),hour=button('',()=>change('lamp'))
 const trip=fishing(dialog,s,c,targets.window,reduced,t,engaged,moveStudio,()=>{
  cancelInput();focus('window');terrace.focus({preventScroll:true})
 },()=>lite)
 function balcony(){
  if(mode==='balcony'||crossing)return
  explored()
  dismissWalkTip();resetSensors();cancelInput()
  targets.chair.userData.seated=false
  selected='';mode='balcony';free=detour=false
  putDown('');syncControls();trip.enter()
 }
 const terrace=button(trip.title,balcony)
 terrace.dataset.balcony=''
 sill.append(sash,shade,hour,terrace)
 function change(id:string){
  act(id)
  touchSound(id,engaged(id),148)
  switchLabels()
 }
 function switchLabels(){
  sash.textContent=engaged('sash')?t.closeSash:t.openSash
  shade.textContent=engaged('window')?t.liftBlind:t.lowerBlind
  hour.textContent=engaged('lamp')?t.morning:t.evening
 }
 function syncControls(){
  endWake()
  if(mode!=='balcony')trip.stop()
  if(!free&&!reduced&&mode!=='balcony')motionPath.begin(c.position,aim,goal,look,detour)
  sill.hidden=mode!=='window'
  if(!sill.hidden)switchLabels()
  if(!free)stopWalk()
  scroll.hidden=mode!=='guide';dpad.hidden=!free;walk.setAttribute('aria-pressed',String(free));tour.setAttribute('aria-pressed',String(mode==='guide'))}
 let permission=0
 const phone=phoneInput(
  ()=>free&&running&&dialog.open&&!panel.open&&!touch&&!crossing,
  ()=>note(t.motionFail),
  ()=>{if(status.textContent===t.motionFail)status.textContent=''}
 )
 const calibrate=phone.reset
 function resetSensors(){permission++;phone.stop()}
 async function motion(){
  if(phone.active()){resetSensors();return false}
  const ticket=++permission
  const allowed=await allowPhone()
  if(ticket!==permission||!dialog.open||!panel.open||panel.dataset.item!=='settings')return false
  if(!allowed){note(t.motionFail);return false}
  setFree();phone.start()
  return true
 }
 function clean(enable:boolean){
  stopWalk()
  dialog.classList.toggle('clean',enable)
  if(enable){
   status.textContent=''
   el.tabIndex=0;el.setAttribute('aria-label',t.hideUi);el.focus({preventScroll:true})
  }else{
   el.removeAttribute('tabindex');el.removeAttribute('aria-label')
   if(dialog.open)settings.focus({preventScroll:true})
  }
 }
 function cancelView(){
  if(endWake())return true
  if(mode==='balcony'){
   if(dialog.classList.contains('clean'))clean(false)
   trip.exit()
  }else if(dialog.classList.contains('clean'))clean(false)
  else return false
  return true
 }
 dialog.addEventListener('close',()=>{if(mode==='balcony')home();clean(false)})
 const wallGallery=gallery(s,targets)
 const wall=trophies(s,lite)
 targets.trophies=wall.root
 const refreshWall=()=>wall.update(trophyProgress())
 refreshWall()
 window.addEventListener('cm:trophies',refreshWall)
 const letter=signedPaper(t.credits,t.myRoom)
 letter.position.set(-2.082,.68,1.31)
 letter.rotation.set(0,Math.PI/2,-.048,'YXZ')
 letter.userData.id='credits'
 targets.credits=letter
 s.add(letter)
 for(const id of ['desk','mouse','mic','aiaiai','ath','mac','volt','push','key','boot','thm','ring','monitor','adam','chair','tape']){
  if(targets[id])surface(targets[id])
 }
 const occluded=sightLines(s,c),anchor=new T.Vector3()
 const cvLabel=routeLabels(document.documentElement.lang).cv
 const printedCV=targets.cv.getObjectByName('CV invitation')!
 const nameLine=targets.cv.getObjectByName('CV name baseline')!,baselinePoint=new T.Vector3()
 const filament=targets.garland.getObjectByName('Dimmer anchor')!
 const wireLabel=threadNames[document.documentElement.lang]||threadNames.en
 const spots=['trophies','cv','sponsor','thm','boot','mac','push','monitor','mic','passport','tape','logo','mirror','window','bag','bed','adam','ring','chair','lamp','credits','garland','instruments']
 const markers=spots.map(id=>{
  const b=document.createElement('button');b.type='button';b.dataset.id=id
  const labels:Record<string,string>={passport:travelCopy(document.documentElement.lang).name,trophies:awardWords(document.documentElement.lang).title,cv:cvLabel,thm:'TryHackMe',boot:'Boot.dev',credits:t.credits,garland:wireLabel}
  b.title=id==='instruments'?'ROLI Seaboard M · RISE 2 · Nektar Impact LX88+':labels[id]||t[gear[id]]||gear[id]
  b.setAttribute('aria-label',b.title)
  if(id==='sponsor'){
   const label=document.createElement('span'),amount=document.createElement('bdi')
   amount.dir='ltr';amount.textContent='€50K+ ↗'
   label.append(t.badge,amount);b.append(label)
   b.setAttribute('aria-label',b.title+' · €50K+')
  }else if(id==='cv')b.textContent=cvLabel+' ↗'
  else if(['thm','boot','mirror','logo','lamp'].includes(id))b.textContent=id==='mirror'?'◈':id==='lamp'?'☼':'↗'
  else {
   b.className='pin'
   b.removeAttribute('title')
  }
  // A wide label can sit under the start of a swipe. Let the gesture
  // turn the camera, keeping native click, keyboard and AT activation.
  let swiped=false
  b.onpointerdown=e=>{
   if(e.button!==0||crossing||contacts.has(e.pointerId))return
   if(touch){touch.drag=true;swiped=true;return}
   swiped=false
   beginLook(e)
   trackContact(b,e,dragView,up=>{
    if(touch?.id!==e.pointerId)return
    swiped=!up||touch.drag||Math.hypot(up.clientX-touch.x,up.clientY-touch.y)>5
    touch=undefined
   })
  }
  b.onclick=e=>{
   if(swiped&&e.detail)return
   if(id==='mirror')disturb(new T.Vector2(.5,.15),e.detail?e.clientX:innerWidth/2)
   choose(id)
  }
  tags.append(b);return b
 })
 // Carry the same foil onto the distant invitation. Only a fixed palette
 // crosses into CSS. The visitor's draft stays on the record itself.
 function printSign(draft?:Proof){
  printWall(draft)
  const tone=inks[draft?.ink??'copper']
  const badge=markers[spots.indexOf('sponsor')]
  badge.style.setProperty('--disc',tone.base)
  badge.style.setProperty('--glint',tone.light)
  badge.style.setProperty('--vinyl',tone.wash)
 }
 function choose(id:string){
  explored()
  if(id==='fan'){change('fan');focus('fan')}
  else if(id==='credits')document.dispatchEvent(new Event('cm:credits'))
  else if(id==='logo'){award('object','logo');window.open(vision,'_blank','noopener,noreferrer')}
  else open(id)
 }
 function pick(e?:PointerEvent){
  const point=new T.Vector2()
  if(e){
   const bounds=el.getBoundingClientRect()
   point.set((e.clientX-bounds.left)/bounds.width*2-1,1-(e.clientY-bounds.top)/bounds.height*2)
  }
  ray.setFromCamera(point,c)
  clipRay(ray,c)
  return ray.intersectObjects(s.children,true).find(visibleHit)
 }
 function padAt(hit:T.Intersection|undefined){
  if(!hit)return 0
  if(hit.object.userData.matrix&&hit.instanceId!==undefined)return hit.instanceId+1
  if(hit.object.parent!==targets.push)return 0
  const p=targets.push.worldToLocal(hit.point.clone())
  return p.y>=-.001?nearestPad(p.x,p.z):0
 }
 let touch:{id:number,x:number,y:number,px:number,py:number,drag:boolean,water?:boolean}|undefined
 const hands=new Map<number,{n:number}|{input:boolean,index:number,x:number,y:number,v:number}>()
 const contacts=new Map<number,()=>void>()
 function trackContact(node:HTMLElement,e:PointerEvent,move:(event:PointerEvent)=>void,finish:(up?:PointerEvent)=>void){
  const id=e.pointerId
  contacts.set(id,followPointer(node,e,move,up=>{
   contacts.delete(id)
   finish(up)
  }))
 }
 function cancelInput(){
  for(const cancel of contacts.values())cancel()
  touch=undefined;hands.clear();stopWalk()
 }
 function beginLook(e:PointerEvent){
  if(phone.active())calibrate()
  touch={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,drag:false}
 }
 el.onpointerdown=e=>{
  if(endWake()){e.preventDefault();return}
  if(e.button!==0||crossing||contacts.has(e.pointerId))return
  if(document.activeElement===level.select)level.select.blur()
  trackContact(el,e,moveContact,up=>{
   if(hands.delete(e.pointerId)||touch?.id!==e.pointerId)return
   const {drag,x,y}=touch
   touch=undefined
   // An off-canvas release ends the gesture but must not use a room object.
   if(!up||up.target!==el||drag||Math.hypot(up.clientX-x,up.clientY-y)>5)return
   tapRoom(up)
  })
  if(touch&&touch.id!==e.pointerId)touch.drag=true
  if(mode==='balcony'){
   // A second finger must never replace a drag and cast on release.
   if(!touch)beginLook(e)
   return
  }
  if(!dialog.classList.contains('clean')){
   const hit=pick(e),n=padAt(hit)
   if(hit?.object.userData.liquid&&hit.uv){
    disturb(hit.uv,e.clientX)
    if(selected==='mirror'&&!touch){
     touch={id:e.pointerId,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,drag:false,water:true}
     return
    }
   }
   if(n){
    hands.set(e.pointerId,{n});playPad(n);award('pad',n-1);return
   }
   for(let node:T.Object3D|null=hit?.object??null;node;node=node.parent){
    const input=typeof node.userData.input==='number',index=input?node.userData.input:node.userData.encoder
    if(typeof index!=='number')continue
    hands.set(e.pointerId,{input,index,x:e.clientX,y:e.clientY,v:(input?kit.levels:kit.rows)[index]})
    return
   }
  }
  if(!touch)beginLook(e)
 }
 function moveContact(e:PointerEvent){
  const hand=hands.get(e.pointerId)
  if(hand){
   if('n' in hand){
    const n=padAt(pick(e))
    if(n&&n!==hand.n){playPad(hand.n=n);award('pad',n-1)}
   }else{
    const {x,y,input,index}=hand
    adjust(input,index,hand.v+(e.clientX-x+y-e.clientY)/155)
    const v=(input?kit.levels:kit.rows)[index]
    note((input&&index===4?'Monitor':(input?'IN ':'Push ')+(index+1))+' · '+Math.round(v*100)+'%')
   }
   return
  }
  dragView(e)
 }
 function dragView(e:PointerEvent){
  if(!touch||touch.id!==e.pointerId)return
  if(Math.hypot(e.clientX-touch.x,e.clientY-touch.y)>5)touch.drag=true
  if(touch.drag&&mode==='balcony'){
   const d=follow(e.clientX-touch.px,e.clientY-touch.py,speed)
   trip.drag(d.yaw,d.pitch)
   touch.px=e.clientX;touch.py=e.clientY;return
  }
  if(touch.drag&&touch.water){
   const hit=pick(e)
   if(hit?.object.userData.liquid&&hit.uv)disturb(hit.uv,e.clientX)
   return
  }
  if(touch.drag){setFree();looked();const d=follow(e.clientX-touch.px,e.clientY-touch.py,speed);yaw+=d.yaw;pitch=T.MathUtils.clamp(pitch+d.pitch,-1.19,1.19);touch.px=e.clientX;touch.py=e.clientY}
 }
 // The canvas handles taps on pointerup. WebKit can otherwise retarget
 // its compatibility click to a button in the dialog the tap just opened.
 el.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
 function tapRoom(e:PointerEvent){
  if(dialog.classList.contains('clean')){clean(false);return}
  if(mode==='balcony'){trip.start();return}
  const hit=pick(e)
  if(!hit)return
  let node:T.Object3D|null=hit.object
  if(node.userData.mxControl)mouseRig.input(node.userData.mxControl)
  if(node.userData.m96&&hit.instanceId!==undefined){keyboardRig.strike(hit.instanceId);keyAudio(hit.instanceId)}
  if(node.userData.m96Dial||node.parent?.userData.m96Dial){keyboardRig.step();keyAudio(94);return}
  while(node&&!node.userData.id)node=node.parent
  if(node)choose(node.userData.id)
 }
 const movingKeys=['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright','q','e']
 dialog.onkeydown=e=>{
  if(crossing||document.documentElement.hasAttribute('data-arriving'))return
  if(e.key==='Escape'&&e.repeat){e.preventDefault();return}
  if(endWake()){e.preventDefault();return}
  if(e.target===level.select)return
  const k=e.key.toLowerCase(),hidden=dialog.classList.contains('clean')
  if(mode==='balcony'&&trip.diving()&&e.code==='KeyH')return
  if(mode==='balcony'&&e.code==='Enter'&&e.repeat){e.preventDefault();return}
  if(!e.altKey&&!e.ctrlKey&&!e.metaKey&&(e.code==='KeyH'||(hidden&&(e.code==='Enter'||e.code==='Space')))){
   e.preventDefault();if(!e.repeat)clean(!hidden);return
  }
  if(mode==='balcony'){
   if(e.code==='Space'&&e.target instanceof HTMLButtonElement&&!e.target.hasAttribute('data-cast'))return
   if(k==='e'||e.code==='Space'){e.preventDefault();if(!e.repeat)trip.start()}
   else if(movingKeys.includes(k)){e.preventDefault();keys.add(k)}
   return
  }
  if(!movingKeys.includes(k)||mode==='guide')return
  e.preventDefault();setFree();looked();keys.add(k)
 }
 window.addEventListener('keyup',e=>keys.delete(e.key.toLowerCase()))
 window.addEventListener('blur',cancelInput)
 window.addEventListener('pagehide',cancelInput)
 const panel=document.getElementById('card') as HTMLDialogElement
 let paneOffset=0,paneRise=0,zoom=1,running=false,frame=0,lastTime=0,parked=false
 function setProfile(mode:Profile){
  profile=mode
  const light=lightScene(mode,compact)
  if(lite===light)return
  lite=light
  ripple.quality(lite);r.shadowMap.enabled=!lite;r.shadowMap.needsUpdate=true
  s.traverse(o=>{
   if(!(o instanceof T.Mesh))return
   if(Array.isArray(o.material)){for(const m of o.material)m.needsUpdate=true}
   else o.material.needsUpdate=true
  })
  if(lite)post?.park()
 }
 function sizeBuffer(){
  if(parked)return
  pixel=resolution.resize(innerWidth,innerHeight,devicePixelRatio,profile)
  r.setDrawingBufferSize(innerWidth,innerHeight,pixel)
  if(!lite){post??=optics(r,s,c);post.resize(pixel,profile)}
 }
 let viewWidth=0,viewHeight=0,viewDpr=0
 function resize(event?:UIEvent){
  // Ignore duplicate browser notifications before they cancel a drag or
  // clear the framebuffer. A direct call on resume always restores it.
  if(event&&viewWidth===innerWidth&&viewHeight===innerHeight&&viewDpr===devicePixelRatio)return
  cancelInput()
  // Don't rebuild the hidden studio on every rotation or browser bar resize.
  // resume() always uses the latest viewport before drawing the first frame.
  if(parked||lost)return
  const view=composition(innerWidth,innerHeight)
  c.aspect=innerWidth/innerHeight;c.fov=view.fov;c.updateProjectionMatrix()
  targets.sponsor.position.fromArray(view.mount)
  sizeBuffer()
  viewWidth=innerWidth;viewHeight=innerHeight;viewDpr=devicePixelRatio
  if(waking)homeFrame(view)
  else if(mode==='home')home()
  else if(!crossing&&['cv','logo','sponsor','push','volt','mirror','ring','tape','passport','adam','bed','window','fan','phone','sit','wires','chair','lamp','lens','garland','instruments'].includes(mode))focus(mode)
 }
 const lights=[v(1.562,-.368,.076),v(1.562,-.246,.076),v(1.605,.13,.214),
  v(1.926,.203,-.112),v(1.926,.445,.829),v(1.926,.149,-.743),
  v(1.926,.739,.766),v(1.926,.872,.755)]
 const pos=v(0,0,0)
 function draw(now:number){
  if(!running||document.hidden||lost)return
  // No studio redraws while the visitor considers the app file. Keep the
  // same context alive for the launch and redraw the CRT on viewport change.
  const phase=document.documentElement.dataset.arriving
  const starting=(compact||profile==='auto')&&phase==='active'&&intro
  if(starting||phase==='desktop'||phase==='ready'||phase==='boot'){
   // The CRT occupies the whole view. Prepare the studio shaders here,
   // without uploading both sets of models and surface maps at once.
   if(starting&&progress&&!context!.isContextLost()){
    // On desktop the CRT is opaque. Avoid drawing the entire studio,
    // including reflections, occlusion and shadows, behind it twice.
    if(compact)r.compile(s,c)
    prepared=compact
    progress(100)
    progress=undefined
   }
   if(phase!=='desktop')intro?.(now)
   lastTime=now
   if(running)frame=requestAnimationFrame(draw)
   return
  }
  const gap=now-lastTime,dt=Math.min(.06,gap*.001||.016);lastTime=now
  if(!panel.open&&!phase&&(!crossing||gate&&!gate.canOpen)){
   const next=resolution.sample(gap)
   if(next!==pixel){
    pixel=next;r.setPixelRatio(pixel)
    if(!lite)post?.resize(pixel,profile)
   }
  }
  if(free){
   if(panel.open||!dialog.open||gap>750)stopWalk()
   if(phone.active()){
    if(panel.open||!dialog.open||touch||crossing)calibrate()
    else{
     // Keep the walk physics cap independent of the sensor filter.
     // Visibility changes reset the anchor explicitly in pause().
     const d=phone.step(Math.max(0,gap)*.001,pitch,1.19)
     yaw+=d.yaw
     pitch=T.MathUtils.clamp(pitch+d.pitch,-1.19,1.19)
    }
   }
   const key=(a:string,b?:string)=>Number(directions.has(a)||keys.has(a)||!!b&&keys.has(b))
   const forward=key('w','arrowup')-key('s','arrowdown')+(sticks?.forward??0)
   const side=key('d')-key('a')+(sticks?.right??0)
   yaw+=dt*1.6*(key('arrowright')-key('arrowleft')+speed*(sticks?.lookX??0))
   pitch=T.MathUtils.clamp(pitch+dt*(key('e')-key('q')-speed*(sticks?.lookY??0)),-1.19,1.19)
   if(forward||side){
    targets.chair.userData.seated=false
    const step=dt/Math.max(1,Math.hypot(forward,side))
    goal.z=T.MathUtils.clamp(goal.z+step*(Math.sin(yaw)*forward+Math.cos(yaw)*side),-1.58,1.5)
    // A close-up can start beyond the walking bounds. Ease back out on the first steps.
    const edge=goal.z<-.786?1.18:Math.abs(goal.z)<.83?1.31:1.59
    const limit=Math.max(edge,goal.x-2*dt)
    goal.x=T.MathUtils.clamp(goal.x+step*(Math.cos(yaw)*forward-Math.sin(yaw)*side),-1.64,limit)
    // The open sashes swing into the aisle. Ease away from their swept
    // volume before crossing in front of the window from either side.
    if(engaged('sash')){
     const approach=1-T.MathUtils.smoothstep(Math.abs(goal.x-.535),.66,.94)
     goal.z=Math.max(goal.z,-1.58+.39*approach)
    }
    const eye=goal.x<-.8&&Math.abs(goal.z)<.8?.64:.51
    goal.y=T.MathUtils.damp(goal.y,eye,10,dt)
   }
   look.copy(goal).add(v(Math.cos(yaw)*Math.cos(pitch),Math.sin(pitch),Math.sin(yaw)*Math.cos(pitch)))
  }
  putDown(selected)
  if(selected==='ath'||selected==='aiaiai')cans(selected)
  const mixing=panel.open&&panel.dataset.item==='lamp'&&(mode==='lamp'||mode==='lens'||mode==='garland')
  const docked=mixing&&innerWidth>=640&&innerWidth>innerHeight
  const side=docked||(innerWidth>=1050&&panel.open&&['logo','push','volt','sponsor','mirror','ring','tape','phone','chair','adam','window'].includes(mode))
  // Use actual frame time for the visual clock only. Keep the physics cap.
  const travel=gate?.advance(gap*.001)??0
  const settle=T.MathUtils.smoothstep(travel,0,.49)
  const offset=gate?gate.offset*(1-settle):side?(panel.offsetWidth/2+innerWidth*.015)*(document.documentElement.dir==='rtl'?-1:1):0
  const rise=mixing&&!docked?Math.min(innerHeight*.32,panel.offsetHeight/2+6):0
  const fit=mixing?(docked?Math.min(1,(innerWidth-panel.offsetWidth)/innerHeight):.95):side?Math.min(1,c.aspect*(mode==='sponsor'?.57:.53)):1
  const nextZoom=T.MathUtils.damp(zoom,fit,13,dt)
  if(offset!==paneOffset||rise!==paneRise||fit!==zoom){
   paneOffset=offset;paneRise=rise
   zoom=c.zoom=reduced||Math.abs(nextZoom-fit)<.001?fit:nextZoom
   if(offset||rise)c.setViewOffset(innerWidth,innerHeight,offset,rise,innerWidth,innerHeight)
   else c.clearViewOffset()
  }
  let aperture=0
  if(gate){
   // Move onto the surface normal first. The exact same camera pose is
   // held until the other renderer has drawn, even on a slow connection.
   const glide=T.MathUtils.smoothstep(travel,.18,1)
   const distance=T.MathUtils.lerp(1.09,rendezvous(c.aspect,c.fov),glide)
   const m=targets.mirror
   goal.copy(m.localToWorld(pos.set(0,0,distance)))
   look.copy(m.position)
   if(peeling){
    aperture=gate.peel(gap*.001,peeling.duration)
    peeling.canvas.style.clipPath=opening(aperture,c.aspect)
   }
   ripple.dive(glide,aperture,c.aspect)
   c.position.lerpVectors(gate.start,goal,settle)
   aim.lerpVectors(gate.aim,look,settle)
  }else if(mode==='balcony'){
   if(sticks)trip.drag(dt*(sticks.right+sticks.lookX),dt*(sticks.forward-sticks.lookY))
   trip.advance(dt,keys,aim)
   if(trip.render(r,c.aspect,dt,keys)){
    if(running)frame=requestAnimationFrame(draw)
    return
   }
  }else if(waking){
   // The camera is sampled in absolute time, not integrated. A slow GPU
   // must not trap the player behind closed eyelids. resume() resets lastTime.
   wakeTime+=wakeTime===0?.016:Math.max(0,gap*.001)
   const open=waking(wakeTime,c.position,aim,goal,look)
   if(wakeTime>=wakeDuration)endWake()
   else dialog.style.setProperty('--lid',(1-open).toFixed(4))
  }else if(free||reduced){
   c.position.lerp(goal,reduced?1:1-Math.exp(-dt*24))
   aim.copy(look)
  }else{
   motionPath.update(dt,c.position,aim,goal,look)
  }
  c.lookAt(aim);c.updateMatrixWorld()
  // The dialog already removes the HUD. Don't project or raycast hidden
  // buttons. Once aligned, even the widest frustum fits inside the liquid.
  if(gate&&travel===1){
   ripple.tick(dt,c)
   const mask=c.layers.mask
   c.layers.set(liquidLayer)
   try{if(!lite&&post)post.render(true);else r.render(s,c)}
   finally{c.layers.mask=mask}
   // The liquid and its droplets are procedural. The studio maps can
   // leave the GPU before DOMAIN uploads its first frame.
   if(compact&&!gate.mapsParked){
    parkMaps(s)
    gate.mapsParked=true
   }
   gate.painted()
   if(aperture>=1)unmask()
   if(running)frame=requestAnimationFrame(draw)
   return
  }
  const used:number[][]=[]
  const project=(id:string)=>{
   targets[id].getWorldPosition(pos)
   if(id==='chair')pos.y+=.82
   if(id==='lamp'){
    // Prefer the blue spill. If it is behind the controls, use the
    // exposed upper edge, the small lamp or a diode on the wall.
    for(const light of lights){
     pos.copy(light).project(c)
     const px=(pos.x*.5+.5)*innerWidth,py=(.5-pos.y*.5)*innerHeight
     if(py>=85&&py<=innerHeight-106&&px>=26&&px<=innerWidth-26&&
        !used.some(([x,y,r])=>r?Math.abs(py-y)<54&&Math.abs(px-x)<r+24:Math.hypot(px-x,py-y)<56))break
    }
    return pos
   }
   if(id==='cv')printedCV.getWorldPosition(pos)
   if(id==='garland')filament.getWorldPosition(pos)
   if(id==='logo'){pos.z+=.32;pos.y-=.493;pos.x-=.028}
   if(id==='trophies'){pos.y-=.291;pos.z+=.06}
   if(id==='mirror')pos.y-=.406
   if(id==='instruments'){pos.z+=.15;pos.y+=.403}
   if(id==='thm'||id==='boot'){pos.z-=.055;pos.y-=.348}
   if(id==='sponsor'){pos.x-=.056;pos.y-=.11;pos.z-=.137}
   if(id==='mic'){pos.y+=.46;pos.z+=.1}
   if(id==='passport'){pos.x-=.018;pos.y-=.028}
   anchor.copy(pos)
   return pos.project(c)
  }
  wall.tick(reduced?0:now*.001)
  wallGallery(reduced?0:performance.now()*.001)
  const logo=targets.logo.getWorldPosition(pos).project(c);tick(dt,c,logo.z>0&&logo.z<1&&Math.abs(logo.x)<1&&Math.abs(logo.y)<1)
  // The card is modal. Keep its opener focusable for native focus return,
  // but leave the printed invitation clear and skip hidden raycasts.
  if(gate||waking||panel.open||dialog.classList.contains('clean'))printedCV.visible=true
  else placeMarkers()
  reflect(r,c)
  closeup?.draw(dt,s.environment)
  if(!lite&&post)post.render();else r.render(s,c)
  intro?.(now)
  if(progress&&!context!.isContextLost()){
   progress(100)
   progress=undefined
  }
  if(running)frame=requestAnimationFrame(draw)

  function placeMarkers(){
   s.updateMatrixWorld()
   // At a distance the printed button is only a few pixels high. Anchor a
   // touch target below the lightbox until the print is big enough to read.
   const callout=(b:HTMLButtonElement)=>{
    if(!free&&mode!=='home')return
    const center=targets.sponsor.getWorldPosition(pos)
    const {x,y,z}=center
    if(x-c.position.x<.18)return
    pos.x-=.056;pos.project(c)
    if(pos.z<0||pos.z>1||Math.abs(pos.x)>.92||Math.abs(pos.y)>.9)return
    const cx=(pos.x*.5+.5)*innerWidth
    const left=pos.set(x-.056,y,z-.366).project(c).x
    const right=pos.set(x-.056,y,z+.366).project(c).x
    const width=Math.abs(right-left)*innerWidth*.5
    const threshold=Math.max(203,.225*innerHeight)+(b.hasAttribute('data-far')?20:0)
    if(width>threshold)return
    const px=T.MathUtils.clamp(cx,104,innerWidth-104)
    // Prefer below the sign. When the thumb pad or the footer would
    // cover the label, attach it to the top edge instead.
    const pad=dpad.getBoundingClientRect()
    // Keep the invitation clear of the mic below the portrait mount.
    for(const edge of !free&&c.aspect<1?[1,-1]:[-1,1]){
     const cy=(.5-pos.set(x-.056,y+edge*.207,z).project(c).y*.5)*innerHeight-edge*32
     if(cy<104||cy>innerHeight-106)continue
     if(px<pad.right+102&&cy>pad.top-30&&cy<pad.bottom+30)continue
     return [px,cy]
    }
   }
   // Reserve actual control footprints, including wrapped rows after a rotation.
   const obstacles=[buttons,dpad,sill,dialog.querySelector('.hud')!]
     .map(el=>el.getBoundingClientRect()).filter(b=>b.height>0&&b.width>0)
   const cvHalf=Math.max(22,markers[spots.indexOf('cv')].offsetHeight/2)
   markers.forEach((b,i)=>{
    const id=spots[i],tag=id==='sponsor'?callout(b):undefined,p=project(id)
    const cv=id==='cv'
    const radius=cv?Math.min(78,innerWidth*.194):tag?100:23
    const px=(p.x*.5+.5)*innerWidth,py=(.5-p.y*.5)*innerHeight
    const x=cv&&mode==='home'?T.MathUtils.clamp(px,radius+8,innerWidth-radius-8):tag?.[0]??px
    let y=tag?.[1]??py
    if(cv){
     const reach=Math.abs(.55*c.projectionMatrix.elements[5]*innerHeight/Math.max(.1,c.position.distanceTo(anchor)))
     b.toggleAttribute('data-print',reach>380)
     if(mode==='home')y=Math.max(104,y)
     if(reach<=380){
      const line=nameLine.getWorldPosition(baselinePoint).project(c)
      y=Math.max(y,(1-line.y)*innerHeight/2+cvHalf+5)
     }
    }
    const half=cv?cvHalf+3:25
    const blocked=obstacles.some(rect=>x+radius+2>rect.left&&x-radius-2<rect.right&&y+half>rect.top&&y-half<rect.bottom)
    if(id==='sponsor')b.toggleAttribute('data-far',!!tag)
    b.hidden=blocked||(id==='lamp'&&(mode!=='home'||free))||((id==='push'||id==='adam'||id==='window'||id==='garland')&&selected===id)||(mode==='guide')||p.z>1||p.z<0||x<26||x>innerWidth-26||y<85||y>innerHeight-106||used.some(([a,d,r])=>Math.abs(y-d)<53&&Math.abs(x-a)<radius+(r||24)+4)||(selected!==''&&selected!==id)
    if(!b.hidden&&id!=='lamp'){
     // A shifted badge must still refer to the real sign or display.
     if(id==='sponsor'||id==='thm'||id==='boot')targets[id].getWorldPosition(anchor)
     b.hidden=occluded(targets[id],anchor,now)
    }
    if(cv)printedCV.visible=b.hidden||b.hasAttribute('data-print')
    if(!b.hidden){
     used.push([x,y,radius]);b.style.left=x+'px';b.style.top=y+'px'
     if(b.classList.contains('pin')){
      b.style.setProperty('--shift',String(T.MathUtils.clamp(x,108,innerWidth-108)-x)+'px')
      b.toggleAttribute('data-below',y<132)
     }
    }
   })
  }
 }
 let gate:(ReturnType<typeof gateClock>&{start:T.Vector3,aim:T.Vector3,offset:number,mapsParked:boolean})|undefined
 let peeling:{canvas:HTMLCanvasElement,duration:number,done:()=>void}|undefined
 function unmask(){
  if(!peeling)return
  const {canvas,done}=peeling
  peeling=undefined
  canvas.style.removeProperty('clip-path')
  done()
 }
 function cross(){
  if(!dialog.open||lost||reduced||!running||document.hidden)return
  chime.silence();focus('mirror');detour=false;crossing=true
  cancelInput();dialog.classList.add('through')
  const ticket=gate=Object.assign(gateClock(),{start:c.position.clone(),aim:aim.clone(),offset:paneOffset,mapsParked:false})
  return {
   ready:ticket.ready,
   reveal(canvas:HTMLCanvasElement,duration:number,done:()=>void){
    if(ticket!==gate||!ticket.canOpen||lost||!running||document.hidden||!CSS.supports('clip-path','polygon(0 0,100% 0,100% 100%)')){
     done();return
    }
    canvas.style.clipPath=opening(0,c.aspect)
    peeling={canvas,duration,done}
   }
  }
 }
 function leaveWater(){
  if(!crossing)return
  gate?.cancel();gate=undefined;unmask()
  crossing=false;ripple.dive(0);dialog.classList.remove('through')
  focus('mirror');motionPath.update(2,c.position,aim,goal,look)
 }
 function pause(){
  chime.silence();running=false;cancelAnimationFrame(frame);cancelInput()
  if(document.hidden&&dialog.open)calibrate()
  else resetSensors()
  gate?.cancel();unmask()
 }
 function shrinkBuffer(){
  if(lost)el.width=el.height=1
  else r.setDrawingBufferSize(1,1,1)
 }
 // DOMAIN fully covers the studio. The other panels and instruments
 // can still show its last frame or temporarily borrow this renderer.
 function parkForGame(){
  pause()
  if(parked)return
  parked=true
  post?.park()
  // The PMREM alone uses a 768 × 1024 half-float colour target plus
  // depth. On phones and low-memory devices give that space to the game.
  if(compact){
   releaseLighting()
   if(!lost)parkStudio(s,{mapsParked:gate?.mapsParked})
  }
  // The key light's shadow is rebuilt by Three on its next visible frame.
  for(const light of s.children){
   if(light instanceof T.DirectionalLight&&light.shadow.map){
    light.shadow.dispose()
    light.shadow.map=light.shadow.mapPass=null
    light.shadow.needsUpdate=true
   }
  }
  // A context lost during the dive can be restored long after the HUD
  // appears. Keep even the initial replacement buffer small in that case.
  shrinkBuffer()
 }
 let primed=false
 function resume(){
  if(lost||document.hidden||!dialog.open||document.querySelector('#cvScreen[open],#showcase[open],#acknowledgements[open],#game[open]:not(.diving,.surfacing),#computer[open],#card[open][data-item=instruments]'))return
  const phase=document.documentElement.dataset.arriving
  if(phase==='desktop')return
  if(!crossing&&(phase===undefined||phase==='enter')){
   if(mode==='balcony')trip.resume()
   else tide(engaged('sash')?'window':'inside')
  }
  if(running)return
  parked=false
  if(!env)lightRoom()
  if(profile!==graphics()){setProfile(graphics());level.sync()}
  resize()
  // Compile against the composer's linear target before the first full
  // draw. A parked Finder or a CV opened during loading needs no GPU work.
  if(!primed&&!compact&&profile==='auto'&&post&&context!.getExtension('KHR_parallel_shader_compile')){
   post.prepare()
   primed=true
  }
  lastTime=performance.now();frame=requestAnimationFrame(draw);running=true
 }
 type Preview=Pick<ReturnType<typeof inspection>,'draw'> & {cancelDrag?:()=>void}
 let closeup:Preview|undefined,keyView:ReturnType<typeof keyboardView>|undefined
 let mouseView:ReturnType<typeof partsView>|undefined,boardView:ReturnType<typeof partsView>|undefined
 function mouseDevice(){return attachPreview(mouseView??=partsView(r,mouseRig,reduced,inspectMouse))}
 function keyboard(){
  const flat=keyView??=keyboardView(r,keyboardRig)
  const detail=boardView??=partsView(r,keyboardRig,reduced)
  return attachPreview({...flat,detail,draw(dt:number,env:T.Texture|null){
   if(detail.canvas.isConnected&&!detail.canvas.closest('[hidden]'))detail.draw(dt,env)
   else flat.draw(dt,env)
  }})
 }
 function inspect(id:string,label:string){return attachPreview(inspection(r,targets[id],label,reduced))}
 function attachPreview<V extends Preview>(view:V){
  closeup?.cancelDrag?.()
  closeup=view
  // A file opened from the computer can present the same object while
  // the room is paused. Draw only the inspector on that shared context.
  let preview=0,last=performance.now()
  function render(now:number){
   if(closeup!==view||running)return
   if(!lost&&!document.hidden){
    const dt=Math.min(.06,(now-last)/1000)
    if(closeup===mouseView)mouseRig.tick(now/1000)
    else if('board' in view)keyboardRig.tick(dt,now)
    view.draw(dt,s.environment)
   }
   last=now;preview=requestAnimationFrame(render)
  }
  if(!running)preview=requestAnimationFrame(render)
  return {...view,close:()=>{
   cancelAnimationFrame(preview)
   if(closeup===view){view.cancelDrag?.();closeup=undefined}
  }}
 }
 const state=()=>{if(document.hidden||document.documentElement.dataset.arriving==='desktop'||document.querySelector('#computer[open],#game[open]:not(.diving,.surfacing)'))pause();else resume()}
 document.addEventListener('visibilitychange',state)
 el.addEventListener('webglcontextlost',e=>{
  e.preventDefault();lost=true;endWake();clean(false);pause();note(t.lost)
  // Release the old environment and postprocessing targets in the lost
  // context. A resize after restoration must only touch the new targets.
  releaseLighting()
  primed=false
  post?.park();retireUndercoats()
  // Detach the old renderer's disposal listeners before it is restored.
  parkStudio(s)
 })
 el.addEventListener('webglcontextrestored',()=>{
  // While DOMAIN owns the screen, leave the lighting map unallocated.
  // resume() rebuilds it once when the player returns to the studio.
  if(parked)r.setDrawingBufferSize(1,1,1)
  else lightRoom()
  reflect.invalidate();lost=false;status.textContent='';state()
 })
 window.addEventListener('orientationchange',cancelInput)
 // Finder may already be showing the CV while the room finishes loading.
 // Defer both the full drawing buffer and the postprocessing targets to
 // the first actual entry, using the viewport at that time.
 if(document.documentElement.dataset.arriving==='desktop'){
  parked=true
  shrinkBuffer()
 }
 window.addEventListener('resize',resize);resize();home();motionPath.update(2,c.position,aim,goal,look)
 return {padMotion,padConfirm,mouseDevice,keyboard,awardsView:()=>wall.viewer(r,()=>s.environment,()=>running,reduced),balcony,cancelView,turns:(id:string)=>Number(targets[id].userData.turn??0),printSign,proof,spool,wound,switchLabels,leaveWater,awaken,resume,pause,parkForGame,armPosition,engaged,cross,clean,focus,inspect,act,motion,calibrate,phoneSensitivity,hasMotion:phone.active,light:()=>lite,speed:(x:number)=>speed=x,home}
}
