import type {CarId} from './rome-fleet'
import {standard,type Score} from './rome-overdrive'

// Eight bars of build, then 32 bars of driving at 120 BPM. Keep the 15 ms
// before the downbeat in the loop so the crossover cannot soften the kick.
const grid=Array.from({length:160},(_,i)=>i/2)
const intro={
 silhouette:0,macro:2,paint:3,orbit:4,rims:5,tailLights:6,popUp:7,
 doorOpen:8,enter:10,doorClose:12,dashboard:13,needles:14,
 ignition:15,acceleration:15.5,gameplay:16
}
type Reader=NonNullable<Score['read']>
const embedded:Reader|undefined=undefined
let chosen:Blob|undefined
export function scoreFor(id?:CarId):Score{
 const file=chosen
 if(id!=='dodge'||(!file&&!embedded))return standard
 const read=embedded??(()=>file!.arrayBuffer())
 return {cues:intro,grid,loopStart:15.985,loopEnd:79.985,read}
}

// Public builds contain only timing data. A local WAV stays in this tab.
// Capture the bytes after validation so a later file change can't alter playback.
const digest='61af7249aa90e08aca15da76b8e6ed9019838850225466795e092c23096f35d0'
const bytes=27648102
const select:Record<string,string>={
 it:'Scegli WAV locale',en:'Choose local WAV',fr:'Choisir le WAV local',es:'Elegir WAV local',
 'pt-BR':'Escolher WAV local',pl:'Wybierz lokalny WAV',ru:'Выбрать WAV на устройстве',
 uk:'Вибрати локальний WAV',ja:'端末のWAVを選択','zh-Hans':'选择本地 WAV',ko:'기기에서 WAV 선택',
 ar:'اختر ملف WAV محليًا',he:'בחירת WAV מקומי',sw:'Chagua WAV kwenye kifaa'
}
export function localSoundtrack(lang:string){
 const button=document.createElement('button')
 const input=document.createElement('input')
 const prompt=select[lang]??select.en
 button.type='button';button.className='rm-track';button.hidden=true
 input.type='file';input.accept='.wav,audio/wav';input.hidden=true
 const label=()=>{button.textContent=chosen?'♫  Gypsy Woman   ✓   ×':'♫  Gypsy Woman   ·   '+prompt}
 label()
 button.onclick=()=>{
  if(chosen){chosen=undefined;label();return}
  input.value=''
  input.click()
 }
 input.onchange=async()=>{
  const file=input.files?.[0]
  if(!file)return
  button.disabled=true;button.textContent='♫  …'
  try{
   if(file.size!==bytes)throw Error()
   const raw=await file.arrayBuffer()
   const sha=await crypto.subtle.digest('SHA-256',raw)
   if(Array.from(new Uint8Array(sha),n=>n.toString(16).padStart(2,'0')).join('')!==digest)throw Error()
   chosen=new Blob([raw],{type:'audio/wav'})
   label()
  }catch{button.textContent='⚠  Hellcat.wav   ·   '+prompt}
  finally{button.disabled=false;input.value=''}
 }
 return {button,input,show(enabled:boolean){button.hidden=!enabled||!!embedded},busy:()=>button.disabled}
}
