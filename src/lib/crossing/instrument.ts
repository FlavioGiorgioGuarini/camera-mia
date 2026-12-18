// Fictional Martian course, constant reference speed 240 m/s. Keep the
// display stateless: entering a portal never leaves a deferred hide timer.
export const courseKph=864
export function cluster(ui:HTMLElement,language:string){
 const dial=document.createElement('section')
 dial.className='cr-dial';dial.hidden=true;dial.dir='ltr'
 const label=document.createElement('b'),value=document.createElement('strong'),units=document.createElement('small')
 const face=document.createElement('div')
 units.textContent='km/h'
 const bars=Array.from({length:10},()=>face.appendChild(document.createElement('i')))
 dial.append(label,value,units,face)
 const fmt=new Intl.NumberFormat(language,{maximumFractionDigits:0})
 function show(mach?:number,kph?:number,cap=240){
  const road=kph!==undefined&&Number.isFinite(kph)
  const automatic=road&&cap===Infinity
  if(automatic)mach=10
  else if(road)mach=Math.min(cap,Math.max(0,kph))*10/cap
  if(mach===undefined||!Number.isFinite(mach)){
   if(dial.isConnected)dial.remove()
   return
  }
  if(!dial.isConnected){ui.append(dial);dial.hidden=false}
  const x=Math.min(10,Math.max(0,mach)),step=Math.floor(x)
  if(dial.dataset.mach!==String(step)||dial.dataset.kind!==(road?'bike':'orbit')){
   dial.dataset.mach=String(step)
   dial.dataset.kind=road?'bike':'orbit'
   label.textContent=road?'ROMA   /   02':'MACH  '+String(step).padStart(2,'0')
   bars.forEach((v,i)=>v.classList.toggle('on',i<step))
  }
  value.textContent=automatic?'∞':fmt.format(x*(road?cap/10:courseKph))
 }
 return show
}
