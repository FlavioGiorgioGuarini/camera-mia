import {profiles,type Profile} from './crossing/quality.ts'

const key='cm.graphics.1'
let current:Profile|undefined
export function graphics():Profile{
 if(current)return current
 let saved:string|null=null
 try{saved=localStorage.getItem(key)}catch{/* private browsing */}
 if(saved==='light'||saved==='lite')return current='low'
 if(saved==='fine'||saved==='detailed')return current='high'
 return current=profiles.find(p=>p===saved)??'auto'
}

// Keep the original lightweight bundles on phones, touch tablets and
// low-memory hardware. The choice still controls resolution on these devices.
export function compactDevice(){
 const memory=(navigator as Navigator&{deviceMemory?:number}).deviceMemory
 // A tablet with a trackpad can report a fine primary pointer in landscape.
 return innerWidth<800||matchMedia('(pointer:coarse)').matches||(memory??8)<=4||
  (navigator.maxTouchPoints>1&&/Macintosh|iPad|iPhone|Android/i.test(navigator.userAgent))
}

const labels:Record<string,[string,string,string,string,string,string,string,string]>={
 it:['Qualità grafica','Automatica','Bassa','Media','Alta','Ultra','Cinematica','Auto'],
 en:['Graphics quality','Automatic','Low','Medium','High','Ultra','Cinematic','Auto'],
 fr:['Qualité graphique','Automatique','Basse','Moyenne','Haute','Ultra','Cinéma','Auto'],
 es:['Calidad gráfica','Automática','Baja','Media','Alta','Ultra','Cine','Auto'],
 ru:['Качество графики','Автоматически','Низкое','Среднее','Высокое','Ультра','Кино','Авто'],
 uk:['Якість графіки','Автоматично','Низька','Середня','Висока','Ультра','Кіно','Авто'],
 'pt-BR':['Qualidade gráfica','Automática','Baixa','Média','Alta','Ultra','Cinema','Auto'],
 pl:['Jakość grafiki','Automatyczna','Niska','Średnia','Wysoka','Ultra','Kinowa','Auto'],
 ar:['جودة الرسومات','تلقائية','منخفضة','متوسطة','عالية','فائقة','سينمائية','تلقائي'],
 he:['איכות הגרפיקה','אוטומטית','נמוכה','בינונית','גבוהה','אולטרה','קולנועית','אוטומטית'],
 ja:['画質','自動','低','中','高','最高','シネマ','自動'],
 ko:['그래픽 품질','자동','낮음','중간','높음','울트라','시네마틱','자동'],
 'zh-Hans':['画质','自动','低','中','高','超高','电影级','自动'],
 sw:['Ubora wa picha','Kiotomatiki','Chini','Wastani','Juu','Juu sana','Kisinema','Kiotomatiki']
}

export function graphicsControl(lang:string,change:(mode:Profile)=>boolean|void,toolbar=false){
 const words=labels[lang]??labels.en
 const label=document.createElement('label'),select=document.createElement('select')
 label.dir=lang==='ar'||lang==='he'?'rtl':'ltr'
 select.dataset.graphics=''
 select.setAttribute('aria-label',words[0])
 for(const [i,mode] of profiles.entries())select.add(new Option(words[i+1],mode))
 const badge=document.createElement('span')
 if(toolbar){
  // The actual select covers the whole target and opens the platform picker.
  label.style.cssText='pointer-events:auto;position:relative;display:grid;place-items:center;align-content:center;min-height:44px;min-width:0;background:#0b0d12ed;border:1px solid #8887;border-radius:28px;padding:3px clamp(2px,1vw,14px);font-size:clamp(11px,1.8vw,14px);line-height:1.15;text-align:center'
  badge.setAttribute('aria-hidden','true')
  badge.style.cssText='overflow-wrap:anywhere;max-width:100%'
  select.style.cssText='position:absolute;inset:0;width:100%;height:100%;font-size:16px;opacity:0;cursor:pointer;touch-action:manipulation'
  select.addEventListener('focus',()=>label.style.outline='2px solid #8ce0b8')
  select.addEventListener('blur',()=>label.style.outline='')
  const caption=document.createElement('span')
  caption.setAttribute('aria-hidden','true')
  caption.textContent=words[0]
  caption.style.cssText='font-size:clamp(0px,25vw - 115px,10px);color:#abedcc;align-self:end'
  badge.style.alignSelf='start'
  label.append(caption,badge)
 }else{
  label.className='cr-row'
  label.textContent=words[0]
  // WebKit's native menu appearance can clamp a 44px target to a single line.
  const edge=label.dir==='rtl'?'left':'right'
  select.style.cssText=`-webkit-appearance:none;appearance:none;max-width:58%;height:44px;min-height:44px;font-size:16px;color:#edfff6;background:linear-gradient(45deg,transparent 50%,#8ce0b8 50%) ${edge} ${edge==='left'?10:15}px center/5px 5px no-repeat,linear-gradient(135deg,#8ce0b8 50%,transparent 50%) ${edge} ${edge==='left'?15:10}px center/5px 5px no-repeat,#14241f;border:1px solid #8ce0b880;border-radius:6px;padding:4px 8px;padding-inline-end:28px;cursor:pointer`
 }
 label.append(select)
 function sync(){
  const mode=graphics()
  select.value=mode
  const name=words[profiles.indexOf(mode)+1]
  label.title=words[0]+' · '+name
  badge.textContent=(mode==='auto'?words[7]:name)+' ▾'
 }
 select.onchange=()=>{
  const mode=profiles.find(p=>p===select.value)
  if(!mode||mode===graphics())return
  if(change(mode)===false){sync();return}
  current=mode
  try{localStorage.setItem(key,mode)}catch{/* the in-memory choice still applies */}
  sync()
 }
 sync()
 return {label,select,sync}
}
