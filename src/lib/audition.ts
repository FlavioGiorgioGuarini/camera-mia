import {monitorFrames,monitorMode,playing,readStereo,solo,transport,type MonitorMode} from './audio'

// A small two-channel scope. Read the actual post-fader samples, including
// silence. Opening this panel never creates or resumes an AudioContext.
export function audition(host:HTMLElement,t:Record<string,string>,play:HTMLButtonElement,rotate?:()=>void){
 const elem=<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,cls:string)=>{
  const el=document.createElement(tag);el.className=cls;parent.append(el);return el
 }
 const strip=elem('div',host,'audition')
 const band=elem('div',strip,'trackName')
 const track=elem('bdi',band,'')
 track.textContent='Filo di ritorno'
 const stamp=elem('bdi',band,'timecode')
 stamp.dir='ltr'
 const canvas=elem('canvas',strip,'scope')
 canvas.setAttribute('aria-hidden','true')
 canvas.width=760;canvas.height=145
 const group=elem('div',strip,'bus')
 group.setAttribute('role','group');group.setAttribute('aria-label',t.channels)
 const choices:MonitorMode[]=['left','stereo','mono','right']
 const select=(value:MonitorMode)=>{
  solo(value)
  reflect()
 }
 const keys=choices.map(mode=>{
  const button=elem('button',group,'')
  button.type='button';button.dataset.channel=mode
  const label=mode==='left'?t.leftChannel:mode==='right'?t.rightChannel:t[mode]
  button.textContent=label
  button.onclick=()=>select(mode)
  return button
 })
 const actions=elem('div',strip,'auditionActions')
 actions.append(play)
 if(rotate){
  const turn=elem('button',actions,'turnPair')
  turn.type='button';turn.textContent='↻  '+t.rotate
  turn.onclick=rotate
 }
 const note=elem('small',strip,'guideBus')
 note.textContent=t.channels
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const c=canvas.getContext('2d')
 let last=-1000,frame=0,ended=false,visible=true
 const clock=(sec:number)=>String(Math.floor(sec/60)).padStart(2,'0')+':'+String(Math.floor(sec)%60).padStart(2,'0')
 function paint(){
  const clip=playing()?transport():undefined
  stamp.textContent=clock(clip?.time??0)+'  /  '+clock(clip?.duration??48)
  if(!c)return
  readStereo()
  c.clearRect(0,0,760,145)
  c.fillStyle='#29323d'
  for(let k=0;k<=20;k++)c.fillRect(59+k*34,5,k%5===0?2:1,109)
  c.fillRect(59,33,682,1);c.fillRect(59,88,682,1)
  c.lineCap='round';c.lineJoin='round'
  c.font='bold 23px monospace';c.textAlign='center';c.textBaseline='middle'
  const mode=monitorMode()
  for(let i=0;i<2;i++){
   const y=i?88:33,color=(i?mode==='left':mode==='right')?'#757988':i?'#86e5e3':'#78efb1'
   c.strokeStyle=c.fillStyle=color;c.lineWidth=2.4
   c.fillText(i?'R':'L',27,y)
   const channel=monitorFrames[i]
   c.beginPath()
   // Fit the gain-limited monitor bus, with a quiet centre line at rest.
   for(let x=0;x<=680;x++){
    const sample=clip?channel[Math.floor(x*(channel.length-1)/680)]:0
    const v=y-24*Math.tanh(sample*12)
    if(x===0)c.moveTo(59,v);else c.lineTo(59+x,v)
   }
   c.stroke()
  }
  c.fillStyle='#363e4b';c.fillRect(20,129,720,4)
  c.fillStyle='#f6e1ba';c.fillRect(20,129,clip?720*clip.time/clip.duration:0,4)
 }
 function loop(now:number){
  frame=0
  if(!visible||document.hidden||ended)return
  if(now-last>=(reduced.matches?500:1000/30)){
   paint();last=now
  }
  if(playing())frame=requestAnimationFrame(loop)
 }
 function reflect(){
  if(ended)return
  keys.forEach((b,i)=>b.setAttribute('aria-pressed',String(monitorMode()===choices[i])))
  cancelAnimationFrame(frame);last=-1000;loop(performance.now())
 }
 const watch='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  visible=entries.at(-1)?.isIntersecting??true
  reflect()
 }):undefined
 watch?.observe(canvas)
 document.addEventListener('cm:music',reflect)
 document.addEventListener('visibilitychange',reflect)
 reflect()
 return ()=>{
  ended=true;watch?.disconnect();cancelAnimationFrame(frame)
  document.removeEventListener('cm:music',reflect)
  document.removeEventListener('visibilitychange',reflect)
  solo()
 }
}
