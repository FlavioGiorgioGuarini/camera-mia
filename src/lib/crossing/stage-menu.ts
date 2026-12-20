import {stageCopy} from './stage-copy'
import {printCaption} from './stage-caption'
import {newCaption} from './dub-captions'
import {graphicsControl} from '../graphics-profile'
import {phoneSensitivity} from '../phone-look'

const storage='cm.stage.1'
const initial={effects:1,voices:1,music:1,size:1,subtitles:true,names:true,props:true,hints:true}
const hintLabels:Record<string,string>={
 it:'Suggerimenti sui comandi',en:'Control hints',fr:'Aide aux commandes',es:'Pistas de controles',
 'pt-BR':'Dicas de controles',pl:'Wskazówki sterowania',uk:'Підказки керування',ru:'Подсказки управления',
 sw:'Vidokezo vya vidhibiti',ar:'تلميحات التحكم',he:'רמזי שליטה',ja:'操作ヒント',ko:'조작 안내','zh-Hans':'操作提示'
}
type Settings=typeof initial
function preferences(){
 const value={...initial}
 try{
  const data=JSON.parse(localStorage.getItem(storage)??'{}')
  for(const key of ['effects','voices','music','size'] as const){
   const v=data[key]
   if(Number.isFinite(v)&&v>=(key==='size'?.8:0)&&v<=(key==='size'?1.4:1))value[key]=v
  }
  for(const key of ['subtitles','names','props','hints'] as const)if(typeof data[key]==='boolean')value[key]=data[key]
 }catch{/* A storage failure should not prevent entering a level. */}
 return value
}
export function stagePreferences(root:HTMLElement,balance:(fx:number,v:number,m:number)=>void){
 const prefs=preferences()
 function refresh(){
  balance(prefs.effects,prefs.voices,prefs.music)
  root.style.setProperty('--cm-size',String(prefs.size))
  for(const key of ['subtitles','names','props'] as const)root.classList.toggle('cm-no-'+key,!prefs[key])
 }
 refresh()
 return {prefs,update(delta:Partial<Settings>){
  Object.assign(prefs,delta);refresh()
  try{localStorage.setItem(storage,JSON.stringify(prefs))}catch{/* Session only. */}
 }}
}
type Options={
 lang:string;voices:string;music:string
 phone?:{active:boolean;failed:boolean;words:Record<string,string>;toggle:(enable:boolean)=>Promise<boolean>;recenter:()=>void}
 help:()=>string;current:()=>string;profile:ReturnType<typeof graphicsControl>['label'];extra?:(panel:HTMLElement)=>void
}
function add<K extends keyof HTMLElementTagNameMap>(parent:HTMLElement,tag:K,cls:string,text=''){
 const e=document.createElement(tag);e.className=cls;e.textContent=text;parent.append(e);return e
}
export function stageMenu(overlay:HTMLElement,o:Options,preferences:ReturnType<typeof stagePreferences>){
 const t=stageCopy(o.lang),{prefs,update}=preferences
 const [sensitivity,master,music,voice,low,motion]=Array.from(overlay.querySelectorAll<HTMLLabelElement>('.cr-row'))
 const card=add(overlay,'section','cm-card')
 card.dir=document.documentElement.dir
 const top=add(card,'div','cm-head')
 top.append(overlay.querySelector('.cr-id')!,overlay.querySelector('.cr-title')!)
 const talisman=add(card,'button','cm-souvenir')
 talisman.type='button'
 talisman.setAttribute('aria-label','Maria · '+t.talisman)
 const signature=add(talisman,'span','cm-signature','Maria')
 add(signature,'span','cm-protection',t.talisman)
 signature.setAttribute('aria-hidden','true')
 const expand=(on:boolean)=>{
  talisman.setAttribute('aria-expanded',String(on))
  for(const area of card.children)if(area instanceof HTMLElement&&area!==talisman)area.inert=on
 }
 expand(false)
 talisman.onclick=()=>expand(talisman.getAttribute('aria-expanded')!=='true')
 talisman.onblur=()=>expand(false)
 talisman.onkeydown=e=>{
  if(e.key==='Escape'&&talisman.getAttribute('aria-expanded')==='true'){
   e.preventDefault();e.stopPropagation();expand(false)
  }
 }
 const tabs=add(card,'div','cm-tabs')
 tabs.setAttribute('role','group');tabs.setAttribute('aria-label',top.textContent??'')
 const body=add(card,'div','cm-body')
 const options=add(body,'div','cm-options')
 const aside=add(body,'div','cm-aside')
 const selected=add(aside,'h3','cm-selected')
 const blurb=add(aside,'p','cm-help')
 const demo=add(aside,'div','cm-demo')
 printCaption(demo,9,'theatre.02',newCaption(o.lang,'theatre.02')??'',o.lang)
 const prop=add(aside,'div','cm-still')
 const foot=add(card,'div','cm-foot')
 const apply=add(foot,'button','cm-reset',t.reset)
 apply.type='button'
 for(const e of overlay.querySelectorAll(':scope > button'))foot.append(e)
 overlay.append(card)
 const sections=[
  ['sound',t.sound,t.mixerHelp,15],['screen',t.screen,t.screenHelp,0],
  ['controls',t.controls,t.controlsHelp,10],['access',t.access,t.accessHelp,2]
 ] as const
 const panes=sections.map(([key,title])=>{
  const button=add(tabs,'button','cm-tab',title);button.type='button';button.dataset.page=key
  const page=add(options,'section','cm-page')
  page.setAttribute('aria-label',title)
  return {button,page}
 })
 const [audio,video,controls,access]=panes.map(p=>p.page)
 const defaults=new Map<HTMLInputElement|HTMLSelectElement,number|boolean|string>()
 function bind(row:HTMLLabelElement,value:number|boolean,scale=100){
  const field=row.querySelector('input')!
  defaults.set(field,value)
  if(field.type==='range'){
   const v=add(row,'span','cm-level')
   v.setAttribute('aria-hidden','true')
   const read=()=>{
    v.textContent=String(Math.round(field.valueAsNumber*scale))
    const part=(field.valueAsNumber-Number(field.min))/(Number(field.max)-Number(field.min))
    field.style.setProperty('--filled',100*part+'%')
   }
   read();field.addEventListener('input',read)
  }
  return row
 }
 function slider(key:'music'|'voices'|'effects'|'size',label:string){
  const item=document.createElement('label')
  item.className='cr-row';item.textContent=label
  const input=add(item,'input','cr-range')
  input.type='range';input.min=key==='size'?'.8':'0';input.max=key==='size'?'1.4':'1'
  input.step=key==='size'?'.05':'.01';input.value=String(prefs[key]);input.dataset.mix=key
  input.oninput=()=>update({[key]:input.valueAsNumber})
  return bind(item,initial[key])
 }
 function toggle(key:'names'|'props'|'subtitles'|'hints',label:string){
  const item=document.createElement('label')
  item.className='cr-row';item.textContent=label
  const input=add(item,'input','cr-check')
  input.type='checkbox';input.checked=prefs[key];input.dataset.read=key
  input.onchange=()=>update({[key]:input.checked})
  return bind(item,initial[key])
 }
 audio.append(bind(master,1),slider('effects',t.effects),slider('voices',o.voices),slider('music',o.music))
 const switches=add(audio,'div','cm-switches')
 switches.append(bind(voice,true),bind(music,true))
 video.append(o.profile,bind(motion,true))
 defaults.set(o.profile.querySelector('select')!,'auto')
 const reminder=add(controls,'div','cm-current')
 reminder.dir='auto'
 function refreshHelp(){
  reminder.textContent=o.current()
  reminder.hidden=!reminder.textContent
  if(card.dataset.page==='controls')blurb.textContent=t.controlsHelp+'\n\n'+o.help()
 }
 controls.append(bind(sensitivity,1),toggle('hints',hintLabels[o.lang]??hintLabels.en))
 if(o.phone){
  const phone=o.phone,words=phone.words
  const label=add(controls,'label','cr-row',words.motion)
  const enabled=add(label,'input','cr-check')
  enabled.type='checkbox';enabled.checked=phone.active;enabled.dataset.phoneLook=''
  bind(label,false)
  const failure=add(controls,'p','cm-help',words.motionFail)
  failure.setAttribute('role','status');failure.hidden=!phone.failed
  const level=add(controls,'label','cr-row',words.gyroSensitivity)
  const range=add(level,'input','cr-range')
  range.type='range';range.min='25';range.max='200';range.step='5'
  range.value=String(phoneSensitivity());range.dataset.phoneGain=''
  range.oninput=()=>{phoneSensitivity(range.valueAsNumber)}
  bind(level,100,1)
  range.setAttribute('aria-label',words.gyroSensitivity+' · %')
  level.querySelector('.cm-level')!.classList.add('cm-percent')
  const calibrate=add(controls,'button','cm-center',words.cal)
  calibrate.type='button';calibrate.hidden=!phone.active;calibrate.onclick=phone.recenter
  enabled.onchange=async()=>{
   const wanted=enabled.checked
   enabled.disabled=true
   const active=await phone.toggle(wanted)
   enabled.disabled=false
   enabled.checked=active;calibrate.hidden=!active;failure.hidden=!wanted||active
  }
 }
 o.extra?.(controls)
 access.append(toggle('subtitles',t.subtitles),toggle('names',t.names),toggle('props',t.props),slider('size',t.size),bind(low,false))
 let current=0
 function show(i:number){
  current=i
  const [key,title,description,id]=sections[i]
  for(const [j,{button,page}] of panes.entries()){
   page.hidden=i!==j;button.setAttribute('aria-pressed',String(i===j))
  }
  body.scrollTop=0;options.scrollTop=0;aside.scrollTop=0
  selected.textContent=title;blurb.textContent=description
  demo.hidden=key!=='access';prop.hidden=key==='access'||key==='controls'
  prop.style.backgroundPosition=(id%4*100/3)+'% '+(Math.floor(id/4)*100/3)+'%'
  card.dataset.page=key
  if(key==='controls')refreshHelp()
 }
 for(const [i,{button,page}] of panes.entries()){
  button.onclick=()=>show(i)
  button.onkeydown=e=>{
   if(!['ArrowLeft','ArrowRight'].includes(e.key))return
   e.preventDefault()
   const dir=(e.key==='ArrowRight'?1:-1)*(getComputedStyle(tabs).direction==='rtl'?-1:1)
   const next=(i+dir+panes.length)%panes.length
   show(next);panes[next].button.focus()
  }
  for(const label of page.querySelectorAll('label')){
   const mark=()=>{selected.textContent=label.firstChild?.textContent??sections[i][1]}
   label.addEventListener('focusin',mark);label.onpointerenter=mark
  }
 }
 apply.onclick=()=>{
  for(const [input,value] of defaults){
   if(!panes[current].page.contains(input))continue
   if(input instanceof HTMLInputElement&&input.type==='checkbox')input.checked=!!value
   else input.value=String(value)
   input.dispatchEvent(new Event(input.type==='range'?'input':'change',{bubbles:true}))
  }
 }
 show(0)
 return refreshHelp
}
