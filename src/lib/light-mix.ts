// Session only. Ranges stay in human units in the UI and normalised in the renderer.
const preset={amber:.84,blue:.78,angle:0,garland:.78}
export const threadNames:Record<string,string>={
 it:'Filo LED',en:'String lights',es:'Guirnalda LED',fr:'Guirlande LED',
 ja:'LEDライト',uk:'Гірлянда',ru:'Гирлянда',pl:'Lampki LED','pt-BR':'Cordão de luz',
 ar:'سلسلة الأضواء',he:'שרשרת אורות','zh-Hans':'灯串',ko:'줄 조명',sw:'Taa za kamba'
}
export const levels={...preset}
export function mixer(body:HTMLElement,t:Record<string,string>,night:boolean,base:string,
  toggle:(dark:boolean)=>void,zoom?: (view:'lamp'|'lens'|'garland')=>void,wire=false){
 const rig=document.createElement('div')
 rig.className='practicals'
 const buttons=document.createElement('div')
 const badge=(kind:string,label:string,click:()=>void)=>{
  const b=document.createElement('button')
  b.className=kind;b.type='button';b.textContent=label;b.onclick=click;buttons.append(b)
  return b
 }
 const refresh: (()=>void)[]=[]
 // An HTML-only visit uses stills from the same scene. Only neighbours of
 // the current angle contribute. Change opacity rather than decoding per step.
 const preview=document.createElement('div')
 preview.className='lightStudy'
 const plates:HTMLImageElement[]=[]
 if(!zoom){
  preview.setAttribute('role','img');preview.setAttribute('aria-label',t.caption)
  for(const name of ['off','blue','left','centre','right']){
   const p=new Image();p.alt='';p.dataset.plate=name
   plates.push(p);preview.append(p)
  }
  body.append(preview)
 }
 const showTime=()=>{
  for(const plate of plates)plate.src=base+'art/beam-'+(night?'night':'day')+'-'+plate.dataset.plate+'.webp'
 }
 const showLevels=()=>{
  if(zoom)return
  const {amber,blue,angle}=levels
  const weight=[1,blue,amber*Math.max(0,-angle),amber*(1-Math.abs(angle)),amber*Math.max(0,angle)]
  plates.forEach((plate,i)=>plate.style.opacity=String(weight[i]))
 }
 let detail:HTMLButtonElement|undefined,thread:HTMLButtonElement|undefined
 let view:'lamp'|'lens'|'garland'=wire?'garland':'lamp'
 function show(next:typeof view){
  view=next
  if(detail)detail.textContent=view==='lamp'?t.beamDetail:t.beamWide
  thread?.setAttribute('aria-pressed',String(view==='garland'))
  zoom?.(view)
 }
 for(const channel of ['amber','angle','blue','garland'] as const){
  if(channel==='garland'&&!zoom)continue
  const tilt=channel==='angle'
  const l=document.createElement(channel==='garland'?'span':'label'),i=document.createElement('input'),v=document.createElement('output')
  const label={amber:t.beamAmber,angle:t.beamTilt,blue:t.beamBlue,garland:threadNames[document.documentElement.lang]||threadNames.en}[channel],scale=tilt?25:100
  l.dataset.channel=channel
  i.type='range';i.dir='ltr';i.min=tilt?'-25':'0';i.max=String(scale);i.step='1'
  i.setAttribute('aria-label',label)
  const update=()=>{
   i.value=String(Math.round(scale*levels[channel]))
   l.style.setProperty('--level',(tilt?(Number(i.value)+25)*2:Number(i.value))+'%')
   v.value=i.value+(tilt?'°':'%');v.dir='ltr'
   i.setAttribute('aria-valuetext',v.value)
  }
  i.oninput=()=>{levels[channel]=i.valueAsNumber/scale;update();showLevels()}
  update();refresh.push(update)
  if(channel==='garland'){
   thread=document.createElement('button')
   thread.type='button';thread.textContent=label+' ↗'
   thread.setAttribute('aria-pressed',String(wire))
   thread.onclick=()=>show(view==='garland'?'lamp':'garland')
   l.append(thread)
  }else l.append(label)
  l.append(i,v);rig.append(l)
 }
 const time=badge('timeOfDay',night?t.morning:t.evening,()=>{
  night=!night;toggle(night);time.textContent=night?t.morning:t.evening
  showTime()
 })
 if(zoom){
  detail=badge('lampDetail',wire?t.beamWide:t.beamDetail,()=>show(view==='lamp'?'lens':'lamp'))
 }
 badge('relight',t.reset,()=>{
  Object.assign(levels,preset);refresh.forEach(f=>f());showLevels()
 })
 showTime();showLevels()
 rig.append(buttons);body.append(rig)
}
