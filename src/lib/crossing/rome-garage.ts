import {fitKit} from './rome-kit'
import {parkMaps} from '../park-maps'
import {award} from '../awards-game'
import {showroomStills} from './rome-stills'
import {vehicleDocs} from './rome-specs'
import {benchWords} from './rome-bench-words'
import {workbench} from './rome-workbench'
import {panel,nearPanel} from './rome-basket'
import {entryPad,pinLights} from './rome-pin-pad'
import {cabinFile} from './rome-lift'
import * as T from 'three'
import type {World,Frame} from './api'
import {boarding} from './rome-boarding'
import {markGarageTransfer} from './recovery'
import {garageArt,doorHold,rideEnd} from './rome-garage-art'
import {fleet,specs,paints,loadModel,respray,freeCar,type Build,type CarId} from './rome-fleet'
import style from './rome-garage.css?inline'

// The PIN follows the same day/month order in every language.
const copy:Record<string,string[]>={
 it:['Compleanno di Flavio · GGMMAA. Due settimane esatte, il mese prima di dicembre, tre anni dopo il 2000.','PIN errato','Indietro','Scegli','Vernice','Motore','Riprova','La preferita di Flavio','Salta'],
 en:['Flavio’s birthday · DDMMYY. Two weeks exactly, the month before December, three years after 2000.','Wrong PIN','Back','Select','Paint','Engine','Retry','Flavio’s favourite','Skip'],
 es:['Cumpleaños de Flavio · DDMMAA. Dos semanas exactas, el mes antes de diciembre, tres años después de 2000.','PIN incorrecto','Volver','Elegir','Pintura','Motor','Reintentar','La favorita de Flavio','Saltar'],
 fr:['Anniversaire de Flavio · JJMMAA. Deux semaines pile, le mois avant décembre, trois ans après 2000.','PIN erroné','Retour','Choisir','Couleur','Moteur','Réessayer','La préférée de Flavio','Passer'],
 'pt-BR':['Aniversário de Flavio · DDMMAA. Duas semanas exatas, o mês antes de dezembro, três anos depois de 2000.','PIN incorreto','Voltar','Escolher','Cor','Motor','Tentar','A favorita de Flavio','Pular'],
 pl:['Urodziny Flavia · DDMMRR. Równo dwa tygodnie, miesiąc przed grudniem, trzy lata po 2000 roku.','Błędny PIN','Wstecz','Wybierz','Lakier','Silnik','Ponów','Ulubieniec Flavia','Pomiń'],
 uk:['День народження Флавіо · ДДММРР. Рівно два тижні, місяць перед груднем, три роки після 2000-го.','Хибний PIN','Назад','Обрати','Колір','Двигун','Повторити','Улюблене авто Флавіо','Пропустити'],
 ru:['День рождения Флавио · ДДММГГ. Ровно две недели, месяц до декабря, три года после 2000-го.','Неверный PIN','Назад','Выбрать','Цвет','Мотор','Повторить','Любимая машина Флавио','Пропустить'],
 ja:['フラヴィオの誕生日（日月年・各2桁）。ちょうど2週間、12月の前の月、2000年の3年後。','PINが違います','戻る','選択','塗装','エンジン','再試行','フラヴィオのお気に入り','スキップ'],
 'zh-Hans':['弗拉维奥的生日（日月年，各两位）。整整两周，十二月的前一个月，2000 年后第三年。','PIN 错误','返回','选择','车漆','引擎','重试','弗拉维奥的最爱','跳过'],
 ko:['플라비오의 생일 · 일월년 두 자리씩. 딱 두 주, 12월 전달, 2000년에서 3년 뒤.','잘못된 PIN','뒤로','선택','도색','엔진','재시도','플라비오가 가장 좋아하는 차','건너뛰기'],
 ar:['عيد ميلاد فلافيو. أسبوعان بالضبط، الشهر قبل ديسمبر، بعد عام 2000 بثلاث سنوات. يوم ثم شهر ثم سنة، رقمان لكل منها.','رمز غير صحيح','رجوع','اختر','الطلاء','المحرك','إعادة','سيارة فلافيو المفضلة','تخطّ'],
 he:['יום ההולדת של פלביו. שבועיים בדיוק, החודש שלפני דצמבר, שלוש שנים אחרי 2000. יום, חודש ושנה בשתי ספרות כל אחד.','קוד שגוי','חזרה','בחירה','צבע','מנוע','שוב','המכונית האהובה על פלביו','דילוג'],
 sw:['Siku ya kuzaliwa ya Flavio. Wiki mbili kamili, mwezi kabla ya Desemba, miaka mitatu baada ya 2000. Siku, mwezi, mwaka. Tarakimu mbili kila moja.','PIN si sahihi','Rudi','Chagua','Rangi','Injini','Jaribu','Gari analopenda Flavio','Ruka']
}
const {x:px,z:pz}=panel
export function garageRetry(lang:string){return (copy[lang]??copy.en)[6]}
export function garage(w:World,main:T.Group,initial:Build|undefined,confirm:(build:Build,carry:Map<CarId,T.Group>)=>void,score:{ready:(id:CarId)=>boolean;cancel:()=>void},access?:{unlocked:boolean;accept:()=>void}){
 const {scene,camera,ui}=w
 const [clue,wrong,back,choose,paint,engine,retry,favourite,skip]=copy[w.lang??'']??(w.it?copy.it:copy.en)
 const shop=main.children[0]??main
 let pad:ReturnType<typeof entryPad>|undefined
 let cabin:ReturnType<typeof cabinFile>|undefined
 function approach(){
  if(!pad)pad=entryPad(shop)
  if(!cabin&&(near()||w.pos.x>1.3&&w.pos.z>2.3))cabin=cabinFile(!w.high)
 }
 function releasePad(){pad?.dispose();pad=undefined;cabin?.dispose();cabin=undefined}
 const near=()=>stage==='off'&&!w.cinematic&&fleet.length>0&&nearPanel(w.pos.x,w.pos.z,w.yaw)
 type Stage='off'|'pin'|'call'|'lift'|'show'
 let walk:ReturnType<typeof boarding>|undefined
 let stage:Stage='off',pin='',age=0,unlocked=!!initial||access?.unlocked===true,session=0
 const lamps=pinLights(shop)
 lamps(unlocked?6:0)
 let chosen=initial,index=0,art:ReturnType<typeof garageArt>|undefined
 let pending:{id:CarId,controller:AbortController}|undefined
 let original:CarId|undefined
 let stills:ReturnType<typeof showroomStills>|undefined,bench:ReturnType<typeof workbench>|undefined
 let queued:''|'inspect'|'drive'=''
 const {inspect:inspectLabel,launch}=benchWords(w.lang??(w.it?'it':'en'))
 const shift=Math.floor((5-fleet.length)/2)
 const builds:Build[]=[],models=new Map<CarId,T.Group>(),failed=new Set<CarId>()
 const hidden:T.Object3D[]=[],position=new T.Vector3(),rotation=new T.Quaternion()
 let prevActions:World['actions'],prevGaze:World['gaze'],prevLight=w.headlight,prevCine=w.cinematic
 const info=document.createElement('section'),theme=document.createElement('style')
 theme.textContent=style
 info.className='rm-panel';info.setAttribute('aria-live','polite');info.setAttribute('aria-atomic','true')
 const tag=document.createElement('small'),title=document.createElement('strong'),stats=document.createElement('span')
 stats.dir='auto'
 const colors=document.createElement('div')
 colors.className='rm-paints';colors.setAttribute('role','group');colors.setAttribute('aria-label',paint)
 const meter=document.createElement('progress')
 const feedback=document.createElement('div'),detail=document.createElement('bdi')
 feedback.className='rm-transfer';feedback.hidden=true
 feedback.setAttribute('aria-live','off');feedback.append(meter,detail)
 meter.setAttribute('aria-label','Garage')
 info.append(tag,title,stats,feedback)
 const transfer=new Map<CarId,[number,number]>()
 function progress(){
  if(stage!=='show'&&stage!=='lift')return
  const id=builds[index].id
  const bytes=transfer.get(id)
  feedback.hidden=!!art?.failed()||!stills||(models.has(id)&&!needsDetail())||failed.has(id)
  if(feedback.hidden)return
  const name=stage==='lift'?specs[id].name+'  ·  ':''
  if(bytes&&bytes[1]>0){
   meter.max=bytes[1];meter.value=bytes[0]
   detail.textContent=name+(bytes[0]===bytes[1]?'3D  …':(bytes[0]/1e6).toFixed(1)+' / '+(bytes[1]/1e6).toFixed(1)+' MB')
  }else{
   meter.removeAttribute('value');detail.textContent=name+'…'
  }
  meter.setAttribute('aria-label',specs[id].name)
 }
 function display(next:Stage){
  if(stage==='pin'&&next!=='pin')pad?.blur()
  if(next==='off'||next==='pin'||next==='call')lamps(unlocked?6:0)
  title.dir=next==='pin'?'ltr':'auto'
  if(next==='off'&&(stage==='call'||stage==='lift'||stage==='show'))w.music('store')
  stage=next
  if(!ui)return
  if(next==='off'){
   theme.remove();info.remove();colors.remove();delete ui.dataset.rmGarage
  }else{
   ui.dataset.rmGarage=next
   if(!theme.isConnected)ui.append(theme)
   if(!info.isConnected)ui.append(info)
   if(next==='show')ui.append(colors)
  }
 }
 function cancelTask(){
  if(queued==='drive')score.cancel()
  queued=''
 }
 function close(){
  if(stage==='off')return
  markGarageTransfer(false)
  session++;cancelTask();original=undefined
  bench?.dispose();bench=undefined;stills?.dispose();stills=undefined
  pending?.controller.abort();pending=undefined
  display('off')
  walk?.restore();walk=undefined
  art?.dispose();art=undefined
  for(const car of models.values())freeCar(car)
  models.clear();failed.clear();transfer.clear();feedback.hidden=true
  for(const object of hidden)object.visible=true
  hidden.length=0
  camera.position.copy(position);camera.quaternion.copy(rotation)
  w.cinematic=prevCine;w.actions=prevActions;w.headlight=prevLight;w.gaze=prevGaze
  cancel.remove()
 }
 function update(){
  if(stage!=='show')return
  const b=builds[index],car=specs[b.id],ready=models.has(b.id)
  const badge=b.id==='dodge'?favourite:b.id==='panda'?'Super Maria Car':''
  const speed=Number.isFinite(car.cap)?String(car.cap):'∞'
  tag.textContent='ROMA  /  '+(index+1)+' · '+fleet.length+(badge?'   /   '+badge:'')
  title.textContent=car.name
  stats.textContent=(failed.has(b.id)?'⚠ '+retry:ready?'':'…  ')+
   (failed.has(b.id)?'':car.base+' → '+speed+' km/h   ·   '+engine+' '+['I','II','III'][b.tune])
  if(!failed.has(b.id)){
   const cylinders=vehicleDocs[b.id].cylinders+2*b.tune
   stats.textContent+='  ·  '+(cylinders>=8?'V':'I')+cylinders+(b.tune?'  /  KIT '+b.tune:'')
   if(queued)stats.textContent+='  ·  '+(queued==='drive'?launch:inspectLabel)+' …'
  }
  progress()
  const palette=[car.paint,...paints.slice(1)]
  if(colors.childElementCount!==palette.length){
   colors.replaceChildren()
   palette.forEach((_,i)=>{
    const button=document.createElement('button')
    button.type='button';button.onclick=()=>setPaint(i)
    button.setAttribute('aria-label',paint+' '+(i+1));colors.append(button)
   })
  }
  palette.forEach((hex,i)=>{
   const dot=colors.children[i] as HTMLButtonElement
   dot.style.setProperty('--coat',hex)
   dot.setAttribute('aria-pressed',String(i===b.paint))
  })
 }
 function setPaint(value:number){
  if(stage!=='show')return
  const b=builds[index]
  b.paint=value
  const car=models.get(b.id)
  if(car)respray(car,b)
  else stills?.update(b)
  w.sound('click');update()
 }
 function scroll(delta:number){
  if(stage!=='show')return
  cancelTask()
  index=(index+delta+builds.length)%builds.length
  const {id}=builds[index]
  // Keep the surrounding bays occupied without retaining their 3D meshes.
  for(const [key,model] of models){
   freeCar(model);stills?.restore(builds.find(b=>b.id===key)!)
  }
  models.clear();original=undefined
  prioritize(id)
  w.sound('click');update()
 }
 // One selected vehicle, plus opponents only once the Twingo race is chosen.
 // A stale request can finish after a pause, shop return or chapter change.
 let loading=false,jump=false,retryShown=false
 function needsDetail(){
  const {id}=builds[index]
  return w.high&&queued==='inspect'&&id!=='twingo'&&original!==id
 }
 function targets():CarId[]{
  const {id}=builds[index]
  return queued==='drive'&&id==='twingo'?[id,'dodge','ferrari','diablo']:[id]
 }
 function prioritize(id:CarId){
  if(pending?.id===id)return
  // Only release this preview's reader. A shared background download can
  // still finish and populate the fleet cache. The loop re-reads index.
  pending?.controller.abort()
  void previews(session)
 }
 async function previews(token:number){
  if(loading||session!==token)return
  loading=true
  try{
   while(art&&session===token){
    const detail=needsDetail()&&models.has(builds[index].id)
    const id=detail?builds[index].id:targets().find(key=>!models.has(key)&&!failed.has(key))
    if(!id)break
    const i=builds.findIndex(b=>b.id===id)
    const build=builds[i]
    const controller=new AbortController()
    pending={id:build.id,controller}
    let car:T.Group|undefined
    try{
     car=await loadModel(build.id,controller.signal,(done,total)=>{
      if(session!==token)return
      const previous=transfer.get(build.id)
      if(previous&&total===previous[1]&&done>0&&done<total&&done-previous[0]<100000)return
      transfer.set(build.id,[done,total])
      if(i===index)progress()
     },detail)
     if(!art||session!==token){freeCar(car);return}
     if(controller.signal.aborted||!targets().includes(id)){freeCar(car);continue}
     respray(car,build);fitKit(car,build);stills?.remove(build.id)
     const previous=models.get(id)
     if(previous)freeCar(previous)
     if(detail)original=id
     art.slots[i+shift].add(car);models.set(build.id,car)
    }catch(error){
     if(car)freeCar(car)
     if(session!==token)return
     if(controller.signal.aborted){transfer.delete(build.id);continue}
     // Keep a working compact model if a source file fails in inspection.
     if(detail){
      console.warn('Garage detail unavailable',id,error)
      queued='';update();continue
     }
     console.warn('Garage model unavailable',id,error)
     failed.add(build.id)
     if(i===index)queued=''
    }finally{
     if(pending?.controller===controller)pending=undefined
    }
    if(i===index){update();progress()}
   }
  }finally{if(session===token)loading=false}
 }
 function enqueue(task:'inspect'|'drive'){
  if(stage!=='show'||bench)return
  const id=builds[index].id
  if(task==='inspect'&&queued==='drive'){
   cancelTask()
   // Release any opponents that already arrived for a cancelled race.
   for(const [key,model] of models){
    if(key===id)continue
    freeCar(model);models.delete(key)
    stills?.restore(builds.find(b=>b.id===key)!)
   }
  }
  queued=task
  for(const key of targets()){
   if(failed.delete(key))transfer.delete(key)
  }
  prioritize(id)
  update()
 }
 function fulfill(){
  const b=builds[index],car=models.get(b.id)
  if(!queued||!car||stage!=='show'||bench||needsDetail())return
  if(queued==='inspect'){
   queued='';update();award('explode')
   bench=workbench(w,car,b,back,engine,()=>{
    bench?.dispose();bench=undefined;showActions()
   })
   return
  }
  if(!score.ready(b.id))return
  if(b.id==='twingo'){
   const missing=(['dodge','ferrari','diablo'] as CarId[]).find(id=>!models.has(id))
   if(missing){
    stats.textContent=(failed.has(missing)?'⚠ '+retry:'…')+'  ·  '+specs[missing].name
    return
   }
  }
  chosen={...b}
  if(b.id==='twingo')award('twingo')
  // Transfer ownership of the exact meshes already on screen.
  // Don't decode the same car a second time during the checkout.
  const carry=new Map<CarId,T.Group>()
  for(const [id,car] of models){
   if(id!==chosen.id&&!(chosen.id==='twingo'&&id!=='panda'))continue
   car.removeFromParent();car.updateMatrixWorld(true)
   carry.set(id,car);models.delete(id)
  }
  // The race takes the prepared score together with the selected meshes.
  queued=''
  close();w.sound('chime');confirm({...chosen},carry)
 }
 function show(){
  if(stage!=='lift')return
  age=Math.max(rideEnd,age)
  display('show');update();showActions();award('garage')
  art?.tick(age,index+shift,0);stills?.align(camera)
 }
 function showActions(){
  w.actions=[
   {label:'←',run:()=>scroll(-1)},{label:'→',run:()=>scroll(1)},
   {label:paint,run:()=>{
    const b=builds[index];setPaint((b.paint+1)%paints.length)
   }},
   {label:engine,run:()=>{
    const b=builds[index];b.tune=(b.tune+1)%3
    const model=models.get(b.id)
    if(model)fitKit(model,b)
    w.sound('pulse');update()
   }},
   {label:choose,run:()=>enqueue('drive')},{label:back,run:close},{label:inspectLabel,run:()=>enqueue('inspect')}
  ]
 }
 function callLift(){
  markGarageTransfer(true)
  unlocked=true;age=0;jump=w.reduced;retryShown=false;loading=false
  builds.length=0
  for(const id of fleet)builds.push(chosen?.id===id?{...chosen}:{id,paint:0,tune:0})
  index=Math.max(0,builds.findIndex(b=>b.id===(chosen?.id??'dodge')))
  art=garageArt(w,cabin);cabin=undefined
  display('call')
  tag.textContent='ROMA  /  B02';title.textContent='✓  GARAGE';stats.textContent=''
  w.actions=[{label:back,run:close}]
  walk=boarding(w,shop,art)
 }
 function approachCabin(f:Frame){
  if(!art||!walk)return
  if(art.noCabin()){
   if(!retryShown){
    retryShown=true
    feedback.hidden=true;stats.textContent='⚠ '+retry
    w.actions=[{label:retry,run:()=>{
     retryShown=false;stats.textContent='';art?.recall()
     w.actions=[{label:back,run:close}]
    }},{label:back,run:close}]
   }
   return
  }
  if(!art.cabin()){
   const percent=art.cabinPercent()
   if(feedback.hidden||meter.value!==percent){
    feedback.hidden=false;meter.max=100;meter.value=percent
    meter.setAttribute('aria-label','GARAGE')
    detail.textContent=percent+'%'+(percent===100?'  ·  3D …':'')
   }
   return
  }
  if(info.isConnected){
   feedback.hidden=true;info.remove()
  }
  const done=walk.tick(f)
  if(!done){
   if(ui?.dataset.rmBoarding==='open'&&!cancel.isConnected)ui.append(cancel)
   else if(ui?.dataset.rmBoarding!=='open')cancel.remove()
   return
  }
  cancel.remove()
  walk.restore();walk=undefined
  enterCabin()
  display('lift');title.textContent='↓   −15 m';stats.textContent=''
  liftActions();progress()
  art.tick(0,index+shift,0)
  // The first tick has moved the real cabin out of the shop.
  parkMaps(shop,true)
 }
 function liftActions(){
  w.actions=jump?[{label:back,run:close}]:[{label:skip,run:()=>{jump=true;liftActions()}},{label:back,run:close}]
 }
 function enterCabin(){
  if(!art)return
  releasePad()
  for(const obj of scene.children)if(obj!==camera&&obj.visible){obj.visible=false;hidden.push(obj)}
  art.enter();w.headlight=true
  w.music('garage-redline')
  w.sound('rush')
 }
 function digit(value:string){
  if(stage!=='pin')return
  pad?.press(value)
  if(value==='↵'){w.sound('click');return}
  pin=value==='⌫'?pin.slice(0,-1):pin+value
  if(pin==='141103'){access?.accept();w.sound('chime');callLift();return}
  const bad=pin.length===6
  if(bad)pin=''
  lamps(bad?-1:pin.length)
  w.sound(bad?'impact':'click')
  tag.textContent=bad?wrong:'ROMA   /   PIN'
  title.textContent=pin.padEnd(6,'–')
 }
 function framePad(){
  const portrait=camera.aspect<1.18
  const height=portrait?Math.max(1.63/camera.aspect,2.77):1.57
  const d=height*camera.zoom/(2*Math.tan(camera.fov*Math.PI/360))
  const z=pz+(portrait?0:height*camera.aspect*.22)
  const y=1.53-(portrait?height*.132:0)
  camera.position.set(px-.09-d,y,z)
  camera.lookAt(px,y,z)
 }
 function point(e:PointerEvent){
  if(!ui||ui.hidden||e.button!==0||(stage!=='off'&&stage!=='pin'))return
  if(!(e.target instanceof HTMLCanvasElement)||e.target.parentElement!==ui.parentElement)return
  const rect=e.target.getBoundingClientRect()
  if(!rect.width||!rect.height)return
  if(stage==='off'){
   if(!pad||!near())return
   const x=document.pointerLockElement?0:(e.clientX-rect.left)*2/rect.width-1
   const y=document.pointerLockElement?0:1-(e.clientY-rect.top)*2/rect.height
   if(!pad.aimed(camera,x,y))return
   e.preventDefault();e.stopPropagation();open()
   return
  }
  // The backing buffer may have rotated since the last frame.
  framePad()
  const key=pad?.pick(camera,(e.clientX-rect.left)*2/rect.width-1,1-(e.clientY-rect.top)*2/rect.height)
  if(key){e.preventDefault();e.stopPropagation();digit(key)}
 }
 function keyboard(e:KeyboardEvent){
  if(ui?.hidden||e.altKey||e.ctrlKey||e.metaKey)return
  if(bench){bench.key(e);return}
  if(e.repeat)return
  const number=/^(?:Digit|Numpad)([0-9])$/.exec(e.code)?.[1]
  if(stage==='off'){
   if(!pad||!near()||!ui?.isConnected||!number||unlocked)return
   open()
  }
  if(stage==='pin'&&number){
   e.preventDefault();e.stopImmediatePropagation();digit(number);return
  }
  if(e.key==='Escape'){e.stopImmediatePropagation();close()}
  else if(stage==='show'&&e.code==='KeyX')enqueue('inspect')
  else if(stage==='pin'&&e.key==='Backspace')digit('⌫')
  else if(stage==='show'&&(e.code==='ArrowLeft'||e.code==='ArrowRight'))scroll(e.code==='ArrowLeft'?-1:1)
  else if(stage==='show'&&e.key==='Enter'&&document.activeElement?.tagName!=='BUTTON')enqueue('drive')
  else return
  e.preventDefault()
 }
 function open(){
  if(stage!=='off'||!fleet.length)return
  session++;pin='';age=0
  prevActions=w.actions;prevGaze=w.gaze;prevCine=w.cinematic;prevLight=w.headlight
  position.copy(camera.position);rotation.copy(camera.quaternion)
  w.cinematic=true;w.gaze=undefined;w.say('',0)
  if(unlocked){callLift();return}
  display('pin')
  tag.textContent='ROMA   /   PIN';title.textContent='––––––';stats.textContent=clue
  approach();framePad()
  const canvas=ui?.parentElement?.querySelector(':scope > canvas')
  if(w.high&&canvas instanceof HTMLCanvasElement)pad?.focus(canvas)
  w.actions=Array.from('123456789⌫0',label=>({label,run:()=>digit(label)}))
  w.actions.push({label:back,run:close})
 }
 function tick(f:Frame){
  if(stage==='pin'){pad?.tick(f.dt);framePad();return}
  if(bench){bench.tick(f.dt);return}
  if(queued){fulfill();if(bench||!art)return}
  if(!art)return
  if(stage==='call'){approachCabin(f);return}
  if(stage==='lift'){
   if(art.ready()&&!stills){
    stills=showroomStills(art.slots,builds)
    void previews(session)
   }
   if(art.failed()){
    if(!retryShown){
     retryShown=true
     title.textContent='GARAGE';stats.textContent='⚠ '+retry;feedback.hidden=true
     w.actions=[{label:retry,run:()=>{
      retryShown=false;stats.textContent='';art?.retry();liftActions();progress()
     }},{label:back,run:close}]
    }
    return
   }
   if(!jump&&f.skip){jump=true;liftActions()}
   if(jump){
    if(!art.ready())return
    show();return
   }

   // Hold just before the authored door animation until there is a floor.
   age=Math.min(age+(f.mediaDt??f.dt),art.ready()?rideEnd:doorHold)
   const status=age<doorHold?'↓   −15 m':'GARAGE   /   −15 m'
   if(title.textContent!==status)title.textContent=status
   if(age>=rideEnd){show();return}
  }else age+=f.mediaDt??f.dt
  art.tick(age,index+shift,f.dt)
  stills?.align(camera)
 }
 const cancel=document.createElement('button')
 cancel.type='button';cancel.textContent=back;cancel.className='rm-cancel-boarding'
 cancel.onclick=close
 window.addEventListener('keydown',keyboard,true)
 window.addEventListener('pointerdown',point,true)
 return {active:()=>stage!=='off',near,open,tick,approach,pause:()=>bench?.cancelDrag(),dispose(){
  window.removeEventListener('keydown',keyboard,true)
  window.removeEventListener('pointerdown',point,true)
  close();releasePad()
 }}
}
