import {inks,segments,drawCut,type Ink,type Proof} from './foil'
import {poster} from './poster'
import {gameContext,strike,controls,readStereo} from './audio'

// A local, disposable label. No form, persistent storage, remote fonts or URLs.
export function pressing(host:HTMLElement,t:Record<string,string>,wall:(proof:Proof,signal:AbortSignal)=>Promise<boolean>,initial?:Proof){
 const copy=<K extends keyof HTMLElementTagNameMap>(tag:K,parent:HTMLElement,cls:string)=>{
  const e=document.createElement(tag);e.className=cls;parent.append(e);return e
 }
 const shell=copy('details',host,'pressing')
 const summary=copy('summary',shell,'')
 summary.textContent=t.preview
 const stage=copy('div',shell,'jacket')
 const table=copy('div',stage,'plinth')
 const disc=copy('button',table,'wax')
 disc.type='button';disc.dir='ltr';disc.setAttribute('aria-label',t.turnDisc)
 // Cut one revolution into the disc from the four live instrument meters.
 // The label stays upright while the visitor listens, unless turned by hand.
 const groove=copy('canvas',disc,'cut')
 groove.setAttribute('aria-hidden','true')
 groove.width=groove.height=360
 const stylus=groove.getContext('2d')
 let jacket:CanvasRenderingContext2D|null=null
 const cuts=new Float32Array(segments)
 let head=-1
 function engrave(elapsed:number){
  if(!stylus||elapsed<0)return
  const to=Math.min(segments-1,Math.floor(elapsed*segments/8))
  const [, ,kick,bass,keys,top]=readStereo()
  const size=Math.sqrt(Math.min(1,.52*kick+.7*bass+.73*keys+.54*top))
  if(head===to&&cuts[to]>=size)return
  for(let i=head+1;i<to;i++)cuts[i]=size
  cuts[to]=Math.max(cuts[to],size)
  head=to
  if(!reduced.matches)paint()
 }
 function paint(){
  if(!stylus)return
  stylus.setTransform(1,0,0,1,180,180)
  stylus.clearRect(-180,-180,360,360)
  if(!(playing&&reduced.matches))drawCut(stylus,ink,cuts,head+1)
  if(jacket){
   jacket.clearRect(0,0,240,240)
   jacket.drawImage(groove,0,0,240,240)
  }
 }
 function resetCut(cut?:Float32Array){
  head=(cut?.length??0)-1
  cuts.fill(0)
  if(cut)cuts.set(cut)
  paint()
 }
 const label=copy('span',disc,'sticker')
 const mark=copy('bdi',label,'imprint'),stamp=copy('span',label,'stamp')
 stamp.textContent='CM  •  001    /    A'
 const tools=copy('div',stage,'pressTools')
 const caption=copy('label',tools,'')
 caption.append(t.labelName)
 const input=copy('input',caption,'')
 input.type='text';input.dir='auto';input.autocomplete='off';input.spellcheck=false;input.maxLength=18;input.placeholder=t.yourBrand
 const original=initial?.name===t.yourBrand?'':initial?.name??''
 input.value=original
 // A visitor returning from the lightbox sees the same pressing on the invitation.
 // Keep it decorative so only the real turntable enters the tab order.
 const proof=host.closest<HTMLElement>('.proposal')
 const art=proof?.querySelector<HTMLElement>('.orb')
 let echo:HTMLElement|undefined,cover:HTMLElement|undefined
 // An invitation can be cloned from an open preview. Never inherit a draft.
 art?.querySelector('.proofCover')?.remove()
 art?.querySelector('.tryRecord')?.remove()
 proof?.classList.remove('printed')
 let shortcut:HTMLButtonElement|undefined
 if(proof&&art){
  // The moving sculpture doubles as a shortcut to the same accessible disclosure.
  art.removeAttribute('aria-hidden')
  shortcut=copy('button',art,'tryRecord')
  shortcut.type='button'
  shortcut.setAttribute('aria-label',t.preview)
  shortcut.title=t.preview
  shortcut.setAttribute('aria-expanded','false')
  shortcut.onclick=()=>{
   shell.open=!shell.open
   summary.focus({preventScroll:true})
  }
  cover=document.createElement('span');cover.className='plinth proofCover'
  cover.setAttribute('aria-hidden','true')
  const record=copy('span',cover,'wax')
  record.dir='ltr'
  const imprint=copy('canvas',record,'cut')
  imprint.width=imprint.height=240
  jacket=imprint.getContext('2d')
  const tag=label.cloneNode(true) as HTMLElement
  record.append(tag)
  echo=tag.querySelector<HTMLElement>('.imprint')!
 }
 function preview(active:boolean){
  if(!art||!cover||!proof)return
  proof.classList.toggle('printed',active)
  if(active)art.append(cover)
  else cover.remove()
 }
 preview(!!initial)
 const play=copy('button',tools,'audition')
 play.type='button'
 const colors=copy('div',shell,'finishes')
 colors.role='group';colors.setAttribute('aria-label',t.foil)
 const selected=copy('span',colors,'chosen')
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 let playing=false,sampler=0
 let ink:Ink=initial?.ink??'copper'
 const swatches=(Object.keys(inks) as Ink[]).map(key=>{
  const swatch=copy('button',colors,'finish')
  swatch.type='button';swatch.title=t[key];swatch.setAttribute('aria-label',t[key])
  swatch.style.setProperty('--swatch',inks[key].base)
  swatch.onclick=()=>color(key)
  return {key,swatch}
 })
 function color(key:Ink){
  ink=key;paint()
  selected.textContent=t.foil+' · '+t[key]
  swatches.forEach(item=>item.swatch.setAttribute('aria-pressed',String(item.key===key)))
  const foil=inks[key]
  for(const k of ['light','base','edge'] as const){
   shell.style.setProperty('--foil-'+k,foil[k])
   proof?.style.setProperty('--foil-'+k,foil[k])
  }
 }
 color(ink);resetCut(initial?.cut)
 const view=copy('button',shell,'seeSign')
 view.type='button';view.textContent=t.seeSign+'  ↗'
 const save=copy('button',shell,'savePoster')
 save.type='button';save.textContent='↓   '+t.savePoster+'  ·  PNG'
 const status=copy('span',shell,'printStatus');status.role='status'
 const brand=()=>Array.from(input.value.replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,'').trim()).slice(0,18).join('')||t.yourBrand
 // Snapshot before opening the room or waiting for the web fonts.
 const snapshot=():Proof=>({name:brand(),ink,cut:head<0?undefined:cuts.slice(0,head+1)})
 save.onclick=async()=>{
  save.disabled=true;status.textContent='';save.setAttribute('aria-busy','true')
  const proof=snapshot()
  try{
   await document.fonts.ready
   const blob=await poster(proof,t,host.querySelector('.budget bdi')!.textContent!)
   if(!shell.open||!shell.isConnected)return
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob);link.download='Camera-Mia-'+(proof.ink==='copper'?'emerald':proof.ink)+'.png'
   try{shell.append(link);link.click();status.textContent=''}
   finally{link.remove();setTimeout(()=>URL.revokeObjectURL(link.href),30000)}
  }catch{status.textContent=t.error}
  finally{save.disabled=false;save.removeAttribute('aria-busy')}
 }
 let pending:AbortController|undefined
 view.onclick=async()=>{
  const request=pending=new AbortController()
  view.disabled=true;view.setAttribute('aria-busy','true');stop();status.textContent=t.load
  try{
   const shown=await wall(snapshot(),request.signal)
   if(request.signal.aborted)return
   status.textContent=shown?'':t.error
   if(shown)shell.open=false
  }finally{
   view.disabled=false;view.removeAttribute('aria-busy');pending=undefined
  }
 }
 let angle=0,spin=0,frame=0,last=0,origin=0,beat=-1,delay=0
 let hand:{x:number,y:number,angle:number,drag:boolean}|undefined
 let voices:NonNullable<ReturnType<typeof strike>>[]=[]
 let audio:AudioContext|undefined
 const setPlay=()=>{
  play.textContent=playing?'Ⅱ  '+t.stop:'▶  '+t.listen+'  ·  0:08'
  play.setAttribute('aria-pressed',String(playing))
 }
 setPlay()
 const measure=document.createElement('canvas').getContext('2d')
 if(measure)measure.font='850 100px "Manrope Variable", Arial, sans-serif'
 function title(){
  const name=brand()
  // Fit the actual glyphs within the circular label, including wide scripts.
  const width=measure?.measureText(name).width??100*Array.from(name).length
  mark.textContent=name;mark.style.fontSize=Math.min(8.7,4400/Math.max(1,width))+'cqi'
  if(echo){echo.textContent=name;echo.style.fontSize=mark.style.fontSize}
 }
 input.oninput=title;title()
 document.fonts.ready.then(()=>{if(shell.isConnected)title()})
 function rotate(){
  disc.style.setProperty('--tilt',String(spin*.42)+'deg')
  label.style.transform='rotate('+angle+'deg)'
 }
 function stop(){
  // Leave the last take on display for export until the visitor closes it.
  playing=false;clearInterval(sampler);sampler=0;paint()
  spin=0;last=0;beat=-1
  voices.forEach(v=>v.release());voices=[];clearTimeout(delay)
  cancelAnimationFrame(frame);frame=0;rotate();setPlay()
  table.style.removeProperty('--pulse');cover?.style.removeProperty('--pulse')
 }
 const pattern=[[57,25,9],[51],[43,19],[38,54],[61,29],[6,54],[47,23],[16,56]]
 function render(now:number){
  frame=0
  const dt=last?Math.min(.067,(now-last)/1000):0
  last=now
  if(!hand&&!reduced.matches){
   angle+=dt*360*spin
   spin*=Math.exp(-dt*3.6)
  }else if(reduced.matches)spin=0
  rotate()
  if(playing&&audio&&!reduced.matches){
   engrave(audio.currentTime-origin)
   const b=Math.floor((audio.currentTime-origin)*4)
   if(b!==beat){
    beat=b
    const glow=String(b%4===0?.97:b%2===0?.64:.44)
    table.style.setProperty('--pulse',glow);cover?.style.setProperty('--pulse',glow)
   }
  }
  if(!reduced.matches&&(playing||Math.abs(spin)>.01))frame=requestAnimationFrame(render)
  else last=0
 }
 const animate=()=>{rotate();if(!frame)frame=requestAnimationFrame(render)}
 function listen(){
  if(playing){stop();return}
  if(!controls.fx||!controls.gain){status.textContent=(!controls.fx?t.effects:t.gain)+' · 0%';return}
  status.textContent=''
  const ctx=audio=gameContext()
  resetCut()
  playing=true;origin=ctx.currentTime+.06
  for(let i=0;i<32;i++){
   const notes=pattern[i%8]
   for(const n of notes){
    const source=strike(n===6&&i===29?8:n,.46,.74,origin+i*.25)
    if(source)voices.push(source)
   }
  }
  // A motion-sensitive listener gets one still print when the audio stops.
  if(reduced.matches)sampler=window.setInterval(()=>engrave(ctx.currentTime-origin),1000*8/segments)
  setPlay();animate();delay=window.setTimeout(stop,8750)
 }
 play.onclick=listen
 const polar=(e:PointerEvent)=>{
  const box=table.getBoundingClientRect()
  return Math.atan2(e.clientY-box.top-box.height/2,e.clientX-box.left-box.width/2)
 }
 disc.onpointerdown=e=>{
  disc.setPointerCapture(e.pointerId)
  hand={x:e.clientX,y:e.clientY,angle:polar(e),drag:false}
 }
 disc.onpointermove=e=>{
  if(!hand)return
  const a=polar(e),d=a-hand.angle
  if(Math.hypot(hand.x-e.clientX,hand.y-e.clientY)>5)hand.drag=true
  if(hand.drag){angle+=Math.atan2(Math.sin(d),Math.cos(d))*180/Math.PI;rotate()}
  hand.angle=a
 }
 function turn(dir:number){
  if(reduced.matches){angle+=dir*30;rotate()}
  else{spin=dir*2.7;animate()}
 }
 let moved=false
 disc.onpointerup=()=>{moved=!!hand?.drag;hand=undefined}
 disc.onpointercancel=disc.onlostpointercapture=()=>{hand=undefined}
 disc.onclick=e=>{if(!moved||!e.detail)turn(1);moved=false}
 disc.onkeydown=e=>{
  if(e.key==='ArrowRight'||e.key==='ArrowLeft'){e.preventDefault();e.stopPropagation();turn(e.key==='ArrowRight'?1:-1)}
 }
 const hide=()=>{if(document.hidden)stop()}
 const preference=()=>{if(reduced.matches)stop()}
 const watch='IntersectionObserver' in window?new IntersectionObserver(entries=>{
  if(!entries.at(-1)?.isIntersecting)stop()
 }):undefined
 let reveal=false
 summary.addEventListener('click',()=>{reveal=!shell.open})
 shortcut?.addEventListener('click',()=>{reveal=shell.open})
 shell.ontoggle=()=>{
  const requested=reveal
  reveal=false
  shortcut?.setAttribute('aria-expanded',String(shell.open))
  if(shell.open){
   preview(true);watch?.observe(stage)
   reduced.addEventListener('change',preference)
   document.addEventListener('visibilitychange',hide)
   if(requested)requestAnimationFrame(()=>shell.isConnected&&shell.open&&shell.scrollIntoView({block:'nearest',behavior:'instant'}))
  }else close()
 }
 function close(){
  pending?.abort()
  reduced.removeEventListener('change',preference)
  stop();status.textContent='';watch?.disconnect();document.removeEventListener('visibilitychange',hide)
  preview(!!initial);input.value=original;angle=0;resetCut(initial?.cut);color(initial?.ink??'copper');title();rotate()
 }
 return ()=>{shell.ontoggle=null;close();shell.remove()}
}
