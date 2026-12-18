// Gamepad exposes an index and an identification string. Neither the device
// name nor the host computer's battery tells us the controller's power source.
type Pad=Pick<Gamepad,'index'|'connected'|'id'|'mapping'>
type Telemetry={transport?:'usb'|'bluetooth';battery?:number;charging?:boolean}
export function padFamily(name:string){
 const vendor=/(?:^\s*|\b(?:vendor(?:[ _-]?id)?|vid)\s*[:=_-]?\s*)(?:0x)?054c(?=\b|_)/i.test(name)
 const product=name.match(/(?:^\s*054c-|\b(?:product(?:[ _-]?id)?|pid)\s*[:=_-]?\s*)(?:0x)?([a-f0-9]{4})(?=\b|_)/i)?.[1]?.toLowerCase()
 if(/\bDual[ _-]?Sense[ _-]?Edge\b/i.test(name))return 'DualSense Edge'
 if(/\bDual[ _-]?Sense\b/i.test(name)||vendor&&(product==='0ce6'||product==='0df2'))return 'DualSense'
 if(/\b(?:Dual[ _-]?Shock[ _-]?4|DS4)\b/i.test(name)||vendor&&(product==='05c4'||product==='09cc'))return 'DUALSHOCK 4'
 if(/\b(?:PlayStation(?:\(R\))?[ _-]?[45]|PS[45])\b/i.test(name))return 'PlayStation'
 if(vendor||/\bSony\b/i.test(name))return 'Sony'
 if(/\bXbox[ _-]?360\b/i.test(name))return 'Xbox 360'
 if(/\bXbox[ _-]?One\b/i.test(name))return 'Xbox One'
 if(/\bXbox\b/i.test(name))return 'Xbox'
 if(/\bJoy-Con\b/i.test(name))return 'Joy-Con'
 if(/\b(?:Nintendo )?Switch Pro Controller\b/i.test(name))return 'Switch Pro'
 if(/\b8BitDo\b/i.test(name))return '8BitDo'
 if(/\bSteam Controller\b/i.test(name))return 'Steam Controller'
 return 'Gamepad'
}
export function padSummary(family:string,info?:Telemetry){
 const transport=info?.transport==='usb'?'USB':info?.transport==='bluetooth'?'Bluetooth':''
 const level=info?.battery
 const battery=typeof level==='number'&&Number.isFinite(level)&&level>=0&&level<=100?'≈'+Math.round(level)+'%':''
 const charge=info?.charging===true?'⚡':''
 return [family,transport,battery,charge].filter(Boolean).join(' · ')
}

// No device IDs leave this call. One connected pad can be shown at startup.
// With several, wait for the game's own reader to tell us which one it uses.
export function currentPad(pads:ReadonlyArray<Pad|null>,slot:number){
 const live=pads.filter((p):p is Pad=>!!p?.connected&&p.mapping==='standard')
 const pad=live.find(p=>p.index===slot)??(live.length===1?live[0]:undefined)
 if(!pad)return
 return {index:pad.index,family:padFamily(pad.id)}
}
const prompt:Record<string,string>={
 it:'Consenti la lettura della batteria del controller Sony',en:'Allow Sony controller battery readings',
 fr:'Autoriser la lecture de la batterie de la manette Sony',es:'Permitir leer la batería del mando Sony',
 ja:'Sonyコントローラーのバッテリー残量の読み取りを許可',uk:'Дозволити перевірку заряду контролера Sony',
 ru:'Разрешить проверку заряда контроллера Sony',pl:'Zezwól na odczyt baterii kontrolera Sony',
 pt:'Permitir a leitura da bateria do controle Sony',ar:'السماح بقراءة شحن بطارية وحدة تحكم Sony',
 he:'אפשר קריאת מצב הסוללה של בקר Sony',zh:'允许读取 Sony 手柄电量',ko:'Sony 컨트롤러 배터리 잔량 읽기 허용',
 sw:'Ruhusu kusoma kiwango cha betri ya kidhibiti cha Sony'
}
function canRequest(){
 try{
  return window.isSecureContext&&typeof (navigator as Navigator&{hid?:{requestDevice?:unknown}}).hid?.requestDevice==='function'
 }catch{return false}
}
let receive:((index:number,info:Telemetry|null)=>void)|undefined
export function setPadTelemetry(index:number,info:Telemetry|null){receive?.(index,info)}

export function padStatus(requestSony:()=>Promise<boolean>){
 let slot=-1,shown=-1
 const reports=new Map<number,{family:string;info:Telemetry}>()
 const badge=document.createElement('span')
 badge.className='pad-status';badge.dir='ltr'
 const icon=document.createElement('button')
 icon.type='button'
 const label=document.createElement('span')
 label.setAttribute('role','status');label.setAttribute('aria-atomic','true')
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg')
 svg.setAttribute('viewBox','0 0 24 18');svg.setAttribute('aria-hidden','true')
 const path=document.createElementNS(svg.namespaceURI,'path')
 path.setAttribute('d','M7 2.5h10C20 2.5 21 5 22.4 13c.5 3.4-2.5 4-4.1 2.1L16 12.5H8l-2.3 2.6C4 17 1 16.4 1.6 13 3 5 4 2.5 7 2.5ZM5 8h4M7 6v4M15.5 9h.1M18 6.7h.1')
 svg.append(path);icon.append(svg);badge.append(icon,label)
 const language=document.documentElement.lang.split('-')[0]
 icon.title=prompt[language]??prompt.en
 icon.setAttribute('aria-label',icon.title)
 // Keep focus on the canvas or the selected menu item after a pointer tap.
 icon.addEventListener('pointerdown',e=>e.preventDefault())
 icon.addEventListener('click',()=>{
  if(icon.disabled)return
  const index=shown
  void requestSony().then(allowed=>{
   if(allowed&&icon.isConnected&&index===shown&&!reports.has(index)){
    icon.dataset.authorized=''
    icon.title=language==='it'?'Accesso consentito. In attesa dei dati del controller.':'Access granted. Waiting for controller data.'
    icon.setAttribute('aria-label',icon.title)
   }
  }).catch(()=>{})
 })
 const read=():ReadonlyArray<Gamepad|null>=>{
  try{return navigator.getGamepads()??[]}catch{return []}
 }
 function render(){
  const pads=read()
  for(const [index,entry] of reports){
   const pad=pads[index]
   if(!pad?.connected||padFamily(pad.id)!==entry.family)reports.delete(index)
  }
  const pad=currentPad(pads,slot)
  const layer=document.activeElement?.closest('dialog[open]')??
   document.querySelector('dialog[open]:not(#visit)')??document.querySelector('#visit[open]')
  if(!pad||!layer||document.hidden){badge.remove();shown=-1;return}
  if(shown!==pad.index||reports.has(pad.index)){
   delete icon.dataset.authorized
   icon.title=prompt[language]??prompt.en
   icon.setAttribute('aria-label',icon.title)
  }
  shown=pad.index
  const info=reports.get(pad.index)?.info
  const text=padSummary(pad.family,info)
  if(label.textContent!==text)label.textContent=text
  const sony=/^(DualSense|DUALSHOCK 4)/.test(pad.family)
  icon.disabled=!sony||!canRequest()||text!==pad.family
  if(icon.disabled)icon.setAttribute('aria-hidden','true')
  else icon.removeAttribute('aria-hidden')
  if(badge.parentElement!==layer)layer.append(badge)
 }
 receive=(index,info)=>{
  const pad=read()[index]
  if(info&&pad?.connected)reports.set(index,{family:padFamily(pad.id),info})
  else reports.delete(index)
  render()
 }
 const reset=(e:GamepadEvent)=>{
  const index=e.gamepad.index
  reports.delete(index)
  if(index===slot)slot=-1
  if(index===shown)shown=-1
  render()
 }
 window.addEventListener('gamepadconnected',reset)
 window.addEventListener('gamepaddisconnected',reset)
 window.addEventListener('pageshow',render)
 document.addEventListener('visibilitychange',render)
 // Dialogs form the browser's top layer. Some screens replace their contents
 // during loading, so reattach the same badge without adding another frame loop.
 const layers=new MutationObserver(render)
 for(const dialog of document.querySelectorAll('dialog')){
  layers.observe(dialog,{attributeFilter:['open'],childList:true})
 }
 render()
 return (index:number)=>{slot=index;render()}
}
