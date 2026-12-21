import {studioPad} from './lib/studio-pad'
import {award,progress} from './lib/awards-game'
import {archive,resumeJourney,beginJourney,cycleLabel,remember} from './lib/crossing/journey'
import {recurrenceCopy} from './lib/crossing/recurrence-copy'
import {awardsCard} from './lib/awards-card'
import {awardWords} from './lib/awards-words'
import {medalAlerts} from './lib/award-alert'
import './lib/awards-card.css'
import {reader} from './lib/cv-reader'
import {terminal} from './lib/terminal'
import {routeLabels} from './lib/route-labels'
import {showcase} from './lib/showcase'
import {mixer} from './lib/light-mix'
import {audition} from './lib/audition'
import {adriatic} from './lib/adriatic'
import {keepsake} from './lib/replay'
import {travelCopy} from './lib/travel-copy'
import type {Proof} from './lib/foil'
import {pressing} from './lib/vinyl'
import {consumeRetry,reopen,takeGarageTransfer} from './lib/crossing/recovery'
import {plusSlot,theatreId,entryLinks,chapterLinks,chapterNumber,readVisit,sideVisit,slot,theatreSlot,type Visit} from './lib/crossing/chapters'
import {labels} from './lib/crossing/messages'
import {base,langs,texts,gear,email} from './lib/catalog'
const lang=document.documentElement.lang,t=texts(lang)
const el=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as E
const btn=(label:string,action:()=>void)=>{const b=document.createElement('button');b.textContent=label;b.onclick=action;return b}
const redirecting=document.documentElement.hasAttribute('data-redirecting')
el<HTMLSelectElement>('lang').onchange=e=>{
 const code=(e.target as HTMLSelectElement).value
 if(!Object.hasOwn(langs,code))return
 try{localStorage.setItem('camera.language',code)}catch{}
 location.assign(base+code+'/')
}
function enableCopy(button:HTMLElement,address:Element){
 button.hidden=false
 button.onclick=async()=>{
  try{await navigator.clipboard.writeText(email);button.textContent=t.copied}
  catch{const range=document.createRange();range.selectNodeContents(address);getSelection()?.removeAllRanges();getSelection()?.addRange(range)}
 }
}
function sponsorCard(proposal:HTMLElement,initial?:Proof){
 enableCopy(proposal.querySelector('.copyEmail')!,proposal.querySelector('.inquiry bdi')!)
 watch?.observe(proposal)
 return pressing(proposal.querySelector('.pitch')!,t,async (proof,signal)=>{
  if(isLoading)return false
  if(!visit.open&&!await enterRoom(signal))return false
  if(card.open)card.close()
  room!.printSign(proof);room!.focus('sponsor')
  return true
 },initial)
}
const watch='IntersectionObserver' in window?new IntersectionObserver(entries=>{
 for(const entry of entries)entry.target.classList.toggle('onstage',entry.isIntersecting)
}):undefined
import {vision,band} from './lib/catalog'
import {kit,sequencerClock,playPad,adjust} from './lib/performance'
import {controls,fx,touchSound,hushSea,tide,gameContext,strike,readStereo,keyboardNote,playing,toggle,update,play} from './lib/audio'
const visit=el<HTMLDialogElement>('visit'),card=el<HTMLDialogElement>('card'),body=el('body'),computer=el<HTMLDialogElement>('computer'),game=el<HTMLDialogElement>('game')
let room:Awaited<ReturnType<typeof import('./lib/room').createRoom>>|undefined
let booted=false,low=matchMedia('(prefers-reduced-motion: reduce)').matches,still=matchMedia('(prefers-reduced-motion: reduce)').matches,volume=.4,cleanup:(()=>void)|undefined
let onPanelClose=()=>{},isLoading=false,speed=1
const toggler=()=>{toggle()}
function syncMusic(){
 document.querySelectorAll('.musicToggle').forEach(b=>b.textContent=playing()?t.stop:t.listen)
}
document.addEventListener('cm:music',syncMusic);syncMusic()
function panel(title:string,id=''){
 onPanelClose();onPanelClose=()=>{};body.replaceChildren();el('name').textContent=title
 if(!card.open)card.showModal()
 card.scrollTop=0;card.dataset.item=id
 card.querySelector('button')!.focus({preventScroll:true})
}
card.addEventListener('close',()=>{if(!card.open){onPanelClose();onPanelClose=()=>{}}})
card.addEventListener('keydown',e=>{
 if(e.key!=='Escape')return
 e.stopPropagation()
 if((card.dataset.item==='key'||card.dataset.item==='mouse'||card.dataset.item==='passport')&&!e.isComposing){
  e.preventDefault()
  if(!e.repeat&&card.open)card.close()
 }
})
card.querySelector('button')!.onclick=()=>card.close()
function say(msg:string){let p=document.createElement('p');p.textContent=msg;body.append(p);return p}
function add(label:string,fn:()=>void){const b=btn(label,fn);body.append(b);return b}
function link(label:string,url:string){
 const a=document.createElement('a');a.textContent=label+' ↗';a.href=url;a.rel='noopener noreferrer';a.target='_blank';body.append(a)
}
function slider(label:string,value:number,fn:(v:number)=>void,min=0,max=1,step=.01){
 const l=document.createElement('label'),i=document.createElement('input'),v=document.createElement('output')
 i.type='range';i.min=String(min);i.max=String(max);i.step=String(step);i.value=String(value);i.setAttribute('aria-label',label)
 v.value=i.value;i.oninput=()=>{v.value=i.value;fn(+i.value)}
 l.append(label,i,v);body.append(l);return i
}
function check(label:string,value:boolean,fn:(v:boolean)=>void){
 let l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.checked=value;i.onchange=()=>fn(i.checked)
 l.append(i,label);body.append(l)
}
function listen(){const b=add(playing()?t.stop:t.listen,toggler);b.className='musicToggle';return b}
function setEffects(v:number){
 controls.fx=v
 if(!v)muteQueuedMedals()
 update()
}
function audioControls(){
 listen();slider(t.music,controls.music,v=>{controls.music=v;update()});slider(t.effects,controls.fx,setEffects)
}
function desktopExit(){if(computer.open)computer.close();room?.resume()}
async function desktop(){
 if(isLoading)return;isLoading=true
 try{
  const {mount}=await import('./lib/desktop')
  card.close();room?.pause();computer.showModal()
  if(!booted){
   mount(computer,{lang,exit:desktopExit,object:openObject,toggle:toggler,playing,fx})
   booted=true
  }
 }catch(err){console.error(err);desktopExit();panel(t.error)}finally{isLoading=false}
}
computer.onclose=()=>room?.resume()
let previousMusic=0,previousFx=0,wasPlaying=false
function restoreMix(){
 controls.music=previousMusic;setEffects(previousFx)
 void play('home',wasPlaying)
}
let trip=0,activeTrip=false
// Only the completed ending signals a wake. Esc, the close control and
// the Macintosh command retain their normal return paths.
let wakeOnReturn:boolean|undefined
game.addEventListener('cm-bedroom-wake',e=>{
 if(activeTrip)wakeOnReturn=still||!!(e as CustomEvent<{reduced?:boolean}>).detail?.reduced
})
function resumeFromTrip(){
 if(!room)return
 room.resume()
 if(wakeOnReturn===undefined)return
 const reduced=wakeOnReturn
 wakeOnReturn=undefined
 room.awaken(reduced)
}
// Escape returns to the studio. The explicit Macintosh command can keep
// the studio parked, including its lighting, drawing buffer and surf loop.
function quit(){leaveGame(false)}
function finale(){leaveGame(true)}
function leaveGame(toMac:boolean){
 // Native close can run after the browser has already cleared dialog.open.
 if(!activeTrip)return
 activeTrip=false
 if(toMac)wakeOnReturn=undefined
 trip++;isLoading=false
 game.classList.remove('diving','surfacing');delete game.dataset.load;game.setAttribute('aria-label','Domain')
 const dispose=cleanup;cleanup=undefined
 try{room?.leaveWater()}catch(error){console.error(error)}
 try{dispose?.()}catch(error){console.error(error)}
 game.replaceChildren()
 if(game.open)game.close()
 try{restoreMix()}finally{
  if(room){
   if(!visit.open)visit.showModal()
   if(toMac&&backToMac)backToMac()
   else {visit.focus({preventScroll:true});resumeFromTrip()}
  }else{
   returnFromGame=true;fromFinale=toMac
   if(!toMac)tide('inside')
  }
 }
}
async function cross(music:boolean,visitData:Visit,replay=false,phoneLook=false){
 if(isLoading||activeTrip)return
 if(!room){
  const probe=document.createElement('canvas').getContext('webgl2')
  if(!probe){panel('Domain');say(t.error);return}
  probe.getExtension('WEBGL_lose_context')?.loseContext()
 }
 isLoading=activeTrip=true;wasPlaying=playing();previousMusic=controls.music;previousFx=controls.fx
 function setVolume(v:number){volume=v;controls.music=v;setEffects(v*.72)}
 const ticket=++trip
 const current=()=>ticket===trip&&game.open
 card.close()
 const gate=visit.open&&!still?room?.cross():undefined
 const hold=gate?.ready
 hushSea();setVolume(volume);fx(78,-.2,1.4);void play('mirror',music&&!!hold)
 const close=btn('×',quit);close.className='cancel-load';close.setAttribute('aria-label',t.back)
 const destination='Domain  /  '+labels(lang).names[visitData.chapter]+' …'
 game.textContent=hold?'':destination;game.append(close)
 if(hold){
  game.classList.add('diving');game.dataset.load=destination
  game.setAttribute('aria-label',destination)
 }
 game.showModal()
 if(!hold)room?.parkForGame()
 function onVisible(){
  if(!hold||!current())return
  void play('mirror',false)
  game.classList.replace('diving','surfacing');game.setAttribute('aria-label','Domain')
  const done=()=>{
   if(!current())return
   game.classList.remove('surfacing');room?.parkForGame()
  }
  const canvas=game.querySelector<HTMLCanvasElement>('.cr-shell>canvas')
  if(!gate||!canvas||!game.querySelector('.cr-ui:not([hidden])'))done()
  else gate.reveal(canvas,visitData.chapter===0?.89:.42,done)
 }
 try{
  const module=await import('./lib/crossing/run').catch(error=>{
   if(current()){
    quit();panel(labels(lang).error)
    add(labels(lang).retry,()=>reopen(visitData.chapter)).className='primary'
   }
   console.error(error)
   return null
  })
  if(!module)return
  const {run}=module
  if(!current())return
  game.replaceChildren()
  const recover=(options:Parameters<typeof run>[1])=>{
   if(!current())return
   const stop=cleanup;cleanup=undefined
   try{stop?.();cleanup=run(game,options)}
   catch(err){console.error(err);quit();panel(t.error)}
  }
  cleanup=run(game,{replay,phoneLook,hold,onVisible,lang,lite:room?.light()??innerWidth<800,reduced:still,low,volume,setVolume,music,onExit:quit,onMac:finale,visit:visitData,recover})
 }catch(err){if(current()){console.error(err);quit();panel(t.error)}}
 finally{if(ticket===trip)isLoading=false}
}
function backFromGame(){
 const souvenir=game.querySelector<HTMLButtonElement>('.cr-panel:not([hidden]) .cm-souvenir[aria-expanded=true]')
 if(souvenir){souvenir.click();return}
 quit()
}
game.addEventListener('cancel',e=>{if(e.target===game){e.preventDefault();backFromGame()}})
game.addEventListener('close',()=>{if(!game.open)quit()})
function channels(input:boolean){
 const bank=document.createElement('div')
 bank.className='channels';bank.dir='ltr';body.append(bank)
 const vals=input?kit.levels:kit.rows
 bank.style.gridTemplateColumns='repeat('+vals.length+',minmax(0,1fr))'
 vals.forEach((v,i)=>{
  const lab=document.createElement('label'),control=document.createElement('input'),readout=document.createElement('span')
  control.type='range';control.min='0';control.max='100';control.value=String(Math.round(v*100))
  const name=input?(i===4?'MON':'IN '+(i+1)):'0'+(i+1)
  control.setAttribute('aria-label',(input?t.gain:t.volume)+' · '+name)
  control.oninput=()=>{adjust(input,i,Number(control.value)*.01);show()}
  function show(){
   readout.textContent=control.value+'%'
   control.setAttribute('aria-valuetext',readout.textContent)
  }
  show();lab.append(name,control,readout);bank.append(lab)
 })
}
function sequencer(){
 say(t.pads)
 const grid=document.createElement('div');grid.id='pads';grid.dir='ltr';body.append(grid)
 const {steps}=kit
 let seq=false,stop:(()=>void)|undefined
 const buttons:HTMLButtonElement[]=[]
 const highlights=new Map<number,number>()
 function light(n:number){
  const b=buttons[n-1]
  b.classList.add('hit');clearTimeout(highlights.get(n))
  highlights.set(n,window.setTimeout(()=>b.classList.remove('hit'),155))
 }
 function draw(){
  buttons.forEach((b,i)=>{
   const on=steps.has(i+1),lit=i%8===kit.column
   b.setAttribute('aria-pressed',String(on))
   b.classList.toggle('beat',lit)
   if(lit&&on)light(i+1)
  })
 }
 for(let i=1;i<=64;i++){
  const b=btn(String(i),()=>{
   if(seq){if(steps.has(i))steps.delete(i);else steps.add(i);b.setAttribute('aria-pressed',String(steps.has(i)))}
   playPad(i);light(i)
   if(!seq&&visit.open)award('pad',i-1)
  })
  b.dataset.pad=String(i);grid.append(b);buttons.push(b)
 }
 draw()
 const edit=add(t.seq,()=>{seq=!seq;edit.textContent=seq?t.freeplay:t.seq;edit.setAttribute('aria-pressed',String(seq))})
 edit.setAttribute('aria-pressed','false')
 const run=add('▷ '+t.listen,()=>{
  if(stop){stop();stop=undefined}
  else {stop=sequencerClock(draw);draw()}
  run.textContent=stop?'Ⅱ '+t.stop:'▷ '+t.listen
 })
 run.className='primary'
 add(t.clear,()=>{steps.clear();draw()})
 channels(false)
 slider(t.tempo+' · BPM',kit.tempo,v=>kit.tempo=v,55,180,1)
 slider('Swing · %',Math.round(kit.swing*100),v=>kit.swing=v*.01,0,38,1)
 slider(t.tone,kit.tone,v=>kit.tone=v)
 slider(t.effects,controls.fx,setEffects)
 onPanelClose=()=>{stop?.();highlights.forEach(i=>clearTimeout(i))}
}
function voltPanel(){
 say('Push 3   →   Volt 476P   →   A7V')
 const display=document.createElement('div');display.className='stereo';display.dir='ltr'
 const meters=['L','R'].map(name=>{
  const label=document.createElement('div'),bar=document.createElement('meter')
  bar.min=0;bar.max=1;bar.high=.8;bar.low=.58;bar.optimum=.35;bar.setAttribute('aria-label',name)
  label.append(name,bar);display.append(label);return bar
 })
 body.append(display)
 channels(true)
 const sources:NonNullable<ReturnType<typeof strike>>[]=[]
 const cancel=()=>{for(const sound of sources)sound.release();sources.length=0}
 const demo=add(t.signal,()=>{
  cancel()
  const at=gameContext().currentTime+.035
  for(const [i,n] of [1,21,38,57].entries()){
   const source=strike(n,.46,.88,at+i*.335)
   if(source)sources.push(source)
  }
 })
 demo.className='primary';listen()
 slider(t.cut+' · Hz',controls.cutoff,v=>{controls.cutoff=v;update()},180,18500,20)
 slider(t.effects,controls.fx,setEffects)
 const handle=setInterval(()=>{
  if(document.hidden)return
  const peaks=readStereo()
  meters.forEach((bar,i)=>bar.value=peaks[i])
 },still?200:40)
 onPanelClose=()=>{clearInterval(handle);cancel()}
}
const route=routeLabels(lang)
const screenCV=el<HTMLDialogElement>('cvScreen')
const displayCV=showcase(el<HTMLDialogElement>('showcase'),()=>{
 if(card.open)card.close()
 if(visit.open)room?.pause()
},()=>{if(visit.open&&!screenCV.open)room?.resume()})
const viewCV=reader(screenCV,displayCV.preview,id=>void displayCV(id),()=>{
 if(visit.open){
  room?.resume()
  room?.home()
 }
})
const muteQueuedMedals=medalAlerts(lang,()=>still)
function readCV(){
 if(visit.open)award('object','cv')
 if(screenCV.open)return
 if(card.open)card.close()
 if(visit.open){room?.focus('cv');room?.pause()}
 viewCV()
}
async function pier(){
 if(card.open)card.close()
 if(!visit.open&&!(await enterRoom())){openObject('window');return}
 room?.balcony()
}
// A scale is earned by playing eight distinct pitches in one studio visit.
const playedKeys=new Set<number>()
function playedNote(note:number){
 if(!visit.open||note<0||note>=8||playedKeys.has(note))return
 playedKeys.add(note)
 award('keys.scale',playedKeys.size)
}
import {scoreBus,keyboardBus} from './lib/audio'
import type {InstrumentId} from './lib/profiles'
function openObject(id:string,fromLink=false,garageReturn=false){
 if(id==='instrument-m'||id==='instrument-rise'||id==='instrument-lx'){
  openKeys(id==='instrument-rise'?'rise':id==='instrument-lx'?'lx':'m');return
 }
 if(id==='instruments'){
  if(!visit.open||!room){openKeys('m');return}
  if(card.open)card.close()
  room.focus('instruments');return
 }
 if(id==='trophies'&&room){
  panel(awardWords(lang).title,id)
  room.focus(id)
  let track:HTMLButtonElement|undefined,stop=()=>{}
  const gallery=room.awardsView()
  const close=awardsCard(body,lang,gallery,undefined,()=>{
   void cross(controls.music>0,{chapter:2,data:{area:'street',cups:3}},true)
  },async (key,i,button)=>{
   const same=track===button
   stop();track=undefined
   if(same)return
   const ctl=new AbortController(),{signal}=ctl
   const bus=scoreBus()
   const row=button.closest('li')!,label=row.querySelector('bdi')!,name=label.textContent
   let releaseMusic=()=>{},frame=0
   track=button
   button.setAttribute('aria-pressed','true')
   stop=()=>{
    stop=()=>{}
    cancelAnimationFrame(frame);ctl.abort();releaseMusic()
    label.textContent=name;button.setAttribute('aria-pressed','false')
   }
   try{
    const [{encore},{recital}]=await Promise.all([import('./lib/crossing/encore'),import('./lib/crossing/recitals')])
    if(signal.aborted)return
    button.title=recital(key,i)
    label.textContent=name+' · '+button.title
    const [family,id]=key.split(':')
    let player:ReturnType<typeof encore>|undefined
    if(bus){
     const mix=bus.ctx.createGain();mix.connect(bus.bus)
     const restore=playing()
     if(restore)toggle()
     releaseMusic=()=>{
      player?.dispose();mix.disconnect()
      if(restore&&!playing()&&!game.open)toggle()
     }
     player=encore({ctx:bus.ctx,musicBus:mix},family==='usher'?'cinema':family as Parameters<typeof encore>[1],family==='usher'?17:+id,i)
    }
    const play=()=>{
     if(!button.isConnected||!button.closest('details')?.open){stop();track=undefined;return}
     if(document.hidden)player?.pause();else player?.tick()
     frame=requestAnimationFrame(play)
    }
    play()
    if(signal.aborted)return
    // A cold GLB or an unavailable network must not suppress the score.
    const {projection}=await import('./lib/crossing/projection')
    const reel=await projection(key,i,still,low,signal)
    if(signal.aborted)return
    const canvas=gallery.project(reel.frame,signal)
    canvas.setAttribute('role','img');canvas.setAttribute('aria-label',label.textContent)
    row.append(canvas)
   }catch(error){
    if(signal.aborted)return
    console.error(error)
    if(!frame){stop();track=undefined}
   }
  })
  onPanelClose=()=>{track=undefined;stop();close()}
  return
 }
 if(id==='passport'&&visit.open&&room){
  const copy=travelCopy(lang)
  panel(copy.name,id)
  body.classList.remove('alternate')
  room.focus(id)
  const model=room.inspect(id,copy.name+' · '+t.rotate)
  onPanelClose=model.close
  body.append(model.canvas)
  let opened=true
  const toggle=add(copy.close,()=>{opened=!opened;model.cover(opened);sync()})
  toggle.dataset.cover=''
  function sync(){
   toggle.textContent=opened?copy.close:copy.open
   toggle.setAttribute('aria-expanded',String(opened))
   const text=opened?copy.fields.map(pair=>pair.join(' · ')).join('. '):''
   model.canvas.setAttribute('aria-label',[copy.name,t.rotate,text].filter(Boolean).join(' · '))
  }
  sync()
  add(t.rotate,()=>model.rotate(0))
  award('object','passport')
  return
 }
 if(visit.open&&!fromLink)award('object',id)
 const wire=id==='garland'
 if(wire)id='lamp'
 if(id==='cv'){readCV();return}
 if(id==='logo'&&visit.open&&room){
  if(card.open)card.close()
  room.focus('logo')
  return
 }
 if(id==='thm'||id==='boot'){void displayCV(id);return}
 // Focusing the mirror releases the room listener. Pass only an already enabled choice.
 const phoneLook=id==='mirror'&&!!room?.hasMotion()
 const label=t[gear[id]]||gear[id]||t.settings
 panel(label,id)
 const move=(v?:number)=>room?.act(id,v)
 if(visit.open&&id!=='settings'){room?.focus(wire?'garland':id);if(id==='mac'||id==='monitor')move()}
 const action=(l:string,hz=330)=>{
  const b=add(l,()=>{
   move()
   const state=b.getAttribute('aria-pressed')!=='true'
   touchSound(id,state,hz);b.setAttribute('aria-pressed',String(state));b.textContent=(state?'✓ ':'')+l
   if(visit.open)card.close()
   else {body.classList.toggle('alternate',state);if(id==='lamp'||id==='bed')document.body.classList.toggle('night',state)}
  })
  b.setAttribute('aria-pressed',String(visit.open?!!room?.engaged(id):(id==='bed'||id==='lamp')&&document.body.classList.contains('night')));return b
 }
 body.classList.remove('alternate')
 if(!visit.open&&['desk','mic','ath','aiaiai','buds'].includes(id)){
  const img=new Image();img.src=base+'art/studio.webp';img.alt=t.caption;img.className='device';body.append(img)
 }
 switch(id){
 case 'mac':case 'monitor':add(t.browser,desktop).className='primary';break
 case 'push':sequencer();break
 case 'volt':voltPanel();break
 case 'adam':{
  const model=visit.open?room?.inspect(id,label+' · '+t.rotate):undefined
  if(model)body.append(model.canvas)
  const stop=audition(body,t,listen(),model?()=>model.rotate(0):undefined)
  slider(t.music,controls.music,v=>{controls.music=v;update()})
  slider(t.effects,controls.fx,setEffects)
  onPanelClose=()=>{stop();model?.close()}
  break
 }
 case 'mic':{
  const model=visit.open?room?.inspect(id,label+' · '+t.rotate):undefined
  if(model){body.append(model.canvas);onPanelClose=model.close}
  say(t.chain);say('NT1 5th Generation · PSA1+ · XLR 6 m · '+t.pop)
  const arm=visit.open?room:undefined
  if(arm)slider(t.mic+' · %',Math.round(arm.armPosition()*100),v=>{
   move(v/100)
   toggleArm.setAttribute('aria-pressed',String(arm.engaged('mic')))
  },0,100,1)
  const toggleArm=action(t.mic+' ↔',128)
  if(model)add(t.rotate,()=>model.rotate(0))
  break
 }
 case 'ath':case 'aiaiai':case 'buds':{
  const model=visit.open?room?.inspect(id,label+' · '+t.rotate):undefined
  if(model){body.append(model.canvas);onPanelClose=model.close}
  say(t.listenMode);action(id==='buds'?t.caseOpen:t.zoom)
  if(model)add(t.rotate,()=>model.rotate(0))
  listen();check('Mono',controls.mono,v=>{controls.mono=v;update()});break
 }
 case 'mouse':{
  let live=true,dispose:(()=>void)|undefined
  // A shared link is a preview until the visitor actually uses it.
  const used=()=>award('object','mouse')
  if(fromLink)body.addEventListener('click',used,{once:true})
  onPanelClose=()=>{live=false;body.removeEventListener('click',used);dispose?.()}
  const regular=()=>{slider(t.mouse,speed,v=>{speed=v;room?.speed(v)},.2,2,.1);action(t.move)}
  if(!room||!visit.open){regular();break}
  void import('./lib/parts-card').then(({partsCard})=>{
   if(!live||!card.open||card.dataset.item!=='mouse'||!room)return
   const preview=room.mouseDevice()
   try{
    const stop=partsCard(body,lang,preview)
    dispose=()=>{stop();preview.close()}
   }catch(error){preview.close();throw error}
   regular()
  }).catch(()=>{if(live&&card.open&&card.dataset.item==='mouse'){say(t.error);regular()}})
  break
 }
 case 'phone':{
  const model=visit.open?room?.inspect(id,label+' · '+t.rotate):undefined
  const still=matchMedia('(prefers-reduced-motion: reduce)').matches
  const harbour=model?undefined:adriatic(lang,true,still)
  if(model)body.append(model.canvas)
  if(harbour){
   harbour.canvas.className='harbour';harbour.canvas.setAttribute('aria-hidden','true')
   body.append(harbour.canvas)
  }
  const row=say(t.time),clock=document.createElement('time')
  row.className='bariClock';row.append(clock)
  let power=model?!!room?.engaged('phone'):true,rear=!!room?.engaged('phone-back'),last=-1
  const digital=new Intl.DateTimeFormat(lang,{timeZone:'Europe/Rome',timeStyle:'medium'})
  const refresh=()=>{
   if(!card.open||document.hidden)return
   const now=Date.now(),second=Math.floor(now/1000)
   if(second!==last){last=second;clock.textContent=digital.format(now)}
   harbour?.frame(power,performance.now(),now)
  }
  const wake=add(t.screen+' ◉',()=>{
   power=!power
   if(model)move(0)
   wake.setAttribute('aria-pressed',String(power))
   touchSound(id,power,280);refresh()
  })
  wake.className='wake';wake.setAttribute('aria-pressed',String(power))
  if(model){
   const flip=add(t.rotate,()=>{
    rear=!rear;move(1);model.rotate(Number(rear))
    flip.setAttribute('aria-pressed',String(rear))
    touchSound(id,rear,260)
   })
   flip.className='reverse';flip.setAttribute('aria-pressed',String(rear))
  }
  refresh()
  const handle=setInterval(refresh,harbour&&!still?110:500)
  onPanelClose=()=>{clearInterval(handle);model?.close()}
  break
 }
 case 'key':{
  let live=true,dispose:(()=>void)|undefined
  onPanelClose=()=>{live=false;dispose?.()}
  void import('./lib/m96-card').then(({keyboardCard})=>{
   if(!live||!card.open||card.dataset.item!=='key')return
   const preview=visit.open?room?.keyboard():undefined
   try{dispose=keyboardCard(body,lang,preview,playedNote)}
   catch(error){preview?.close();throw error}
   action(t.tray,152)
  }).catch(()=>{if(live&&card.open&&card.dataset.item==='key')say(t.error)})
  break
 }
 case 'rack':{
  say(t.board);let keys=document.createElement('div');keys.className='piano';body.append(keys)
  const shortcuts='ASDFGHJK'
  const noteKey=(e:KeyboardEvent)=>{
   if(e.altKey||e.ctrlKey||e.metaKey||e.repeat)return
   const i=shortcuts.indexOf(e.key.toUpperCase())
   if(i<0||e.key.length!==1)return
   e.preventDefault();(keys.children[i] as HTMLButtonElement).click()
  }
  card.addEventListener('keydown',noteKey)
  onPanelClose=()=>card.removeEventListener('keydown',noteKey)
  ;['D','E','F','G','A','B♭','C','D'].forEach((name,i)=>{
   let clear=0
   const play=()=>{
    keyboardNote(i);playedNote(i)
    b.classList.add('sounding');clearTimeout(clear);clear=window.setTimeout(()=>b.classList.remove('sounding'),185)
   }
   const b=btn(name,play);b.setAttribute('aria-keyshortcuts',shortcuts[i])
   const label=document.createElement('kbd');label.textContent=shortcuts[i];b.append(label)
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&e.buttons===1)play()};keys.append(b)
  })
  break
 }
 case 'chair':{
  const pic=visit.open?null:new Image()
  function show(view:'sit'|'wires'){
   if(pic){
    pic.src=base+'art/'+view+'.webp';pic.alt=t[view]
    for(const button of [sit,wires])button.setAttribute('aria-pressed',String(button===(view==='sit'?sit:wires)))
   }else {room!.focus(view);if(view==='wires')award('object','wires');card.close()}
  }
  if(pic){pic.className='device';pic.width=1280;pic.height=720;body.append(pic)}
  say(t.chairInfo)
  const sit=add(t.sit,()=>{touchSound('chair',true,105);show('sit')})
  const wires=add(t.wires,()=>{touchSound('chair',false,95);show('wires')})
  if(pic)show('sit')
  else sit.className='primary'
  break
 }
 case 'desk':action(t.tray,140);break
 case 'window':{
  const pic=!visit.open?new Image():null
  let night=visit.open?room!.engaged('lamp'):document.body.classList.contains('night')
  let lowered=visit.open&&room!.engaged('window')
  let ajar=visit.open&&room!.engaged('sash')
  if(pic){
   onPanelClose=hushSea
   pic.className='device';pic.width=1200;pic.height=750;pic.alt=t.harbour
   body.append(pic)
  }
  say(t.harbourInfo)
  if(visit.open)add(awardWords(lang).title,()=>openObject('trophies')).dataset.trophies=''
 add(route.balcony+' · '+route.fish+' ↗',pier).className='enterLab'
  const sash=add('',()=>{ajar=!ajar;toggleVista('sash',ajar)})
  const shade=add('',()=>{lowered=!lowered;toggleVista('window',lowered)})
  const hour=add('',()=>{night=!night;toggleVista('lamp',night)})
  function toggleVista(key:string,state:boolean){
   touchSound(key,state,148)
   if(visit.open){room!.act(key);room!.switchLabels();card.close()}
   else {document.body.classList.toggle('night',night);refresh()}
  }
  function refresh(){
   sash.textContent=ajar?t.closeSash:t.openSash
   shade.textContent=lowered?t.liftBlind:t.lowerBlind
   hour.textContent=night?t.morning:t.evening
   if(pic)pic.src=base+'art/harbour-'+(night?'night':'day')+(lowered?'-down':'')+(ajar?'-open':'')+'.webp'
  }
  refresh()
  break
 }
 case 'bed':{
  const pic=!visit.open?new Image():null
  function stillLife(breeze=false){
   if(!pic)return
   const night=document.body.classList.contains('night')
   pic.src=base+'art/'+(breeze?'fan':'bed')+(night?'-night':'-day')+'.webp'
   pic.alt=breeze?t.fan:t.bed
  }
  if(pic){
   pic.className='device';pic.width=1280;pic.height=720
   stillLife();body.append(pic)
  }
  say(t.bedInfo)
  const lights=action(t.lamp,124)
  const fan=add(t.fan,()=>{
   const power=fan.getAttribute('aria-pressed')!=='true'
   fan.setAttribute('aria-pressed',String(power))
   touchSound('fan',power,90)
   if(visit.open){room!.act('fan');room!.focus('fan');card.close()}
   else {fan.classList.toggle('breeze',power);stillLife(power)}
  })
  if(pic)lights.addEventListener('click',()=>stillLife(fan.getAttribute('aria-pressed')==='true'))
  fan.className='airControl'
  fan.setAttribute('aria-pressed',String(!!(visit.open&&room?.engaged('fan'))))
  break
 }
 case 'lamp':{
  const studio=visit.open?room:undefined
  const night=studio?studio.engaged('lamp'):document.body.classList.contains('night')
  mixer(body,t,night,base,dark=>{
   touchSound('lamp',dark,148)
   if(studio)studio.act('lamp')
   else document.body.classList.toggle('night',dark)
  },studio?view=>{
   studio.focus(view)
   // The mixer can inspect either object without opening another card.
   // Magnifying the lens still belongs to the lamp.
   if(view!=='lens')award('object',view)
  }:undefined,wire)
  break
 }
 case 'tape':case 'ring':{
  onPanelClose=keepsake(body,t,visit.open?room:undefined,id,label)
  const ring=id==='ring'
  say(ring?t.trip:t.etna);if(!ring)link('Bandcamp',band);break
 }
 case 'logo':link('VISIONOIR',vision);break
 case 'sponsor':{
  const proposal=el<HTMLTemplateElement>('sponsorCard').content.querySelector('.proposal')!.cloneNode(true) as HTMLElement
  const copy=proposal.querySelector('.copyEmail')!
  copy.textContent=t.copy
  proposal.querySelector('.pressing')?.remove()
  body.append(proposal);const closeSample=sponsorCard(proposal,room?.proof())
  onPanelClose=()=>{closeSample();watch?.unobserve(proposal)}
  break
 }
 case 'bag':say(t.bagInfo);add(t.ring,()=>openObject('ring'));break
 case 'mirror':{
  el('name').textContent='Domain';say(t.horror)
  const labelsGame=labels(lang)
  const warning=say(labelsGame.warning)
  let music=true;check(t.low,low,v=>low=v);check(t.still,still,v=>still=v);check(t.music,music,v=>music=v)
  slider(t.volume,volume,v=>volume=v)
  const playVisit=(v:Visit)=>cross(music,v,false,phoneLook)
  let saved:Visit|undefined,extra:Visit|undefined
  try{
   saved=readVisit(localStorage.getItem(slot))
   extra=sideVisit(localStorage.getItem(theatreSlot))
  }catch{}
  const current=resumeJourney(),history=archive(),story=history.run,copy=recurrenceCopy(lang)
  if(current)saved=current
  else if(story?.ending)saved=undefined
  if(story){
   say(cycleLabel(story.cycle)+'  ·  ◈ '+history.character.resonance)
   if(current?.cycle){
    const echo=add('◈  '+copy.motto,()=>{
     remember(current,'mirror')
     echo.textContent=copy.mirror
    })
    echo.className='new-trip'
   }
  }
  const depart=(next:boolean)=>{
   if((next||current||saved)&&!confirm((next?cycleLabel(story!.cycle+1):'NG')+'\n'+copy.confirm))return
   const v=beginJourney(next,progress().flatMap((yes,i)=>yes?[i]:[]),story?.id)
   if(v)return playVisit(v)
   if(!next&&!story)return playVisit({chapter:0})
   say(copy.error)
  }
  const enter=(chapter:number)=>{
   if(!chapter){
    if(story?.ending||current?.cycle)return playVisit({chapter:0,preview:true})
    return depart(false)
   }
   const preview=!!story||chapter===theatreId&&!!saved&&saved.chapter!==chapter
   return playVisit({chapter,preview})
  }
  const direct=Math.max(0,chapterLinks.indexOf(location.hash))
  const sea=location.hash==='#domain-0'
  say(labelsGame.theatre.warning)
  const saves=[saved,saved?.chapter===theatreId?undefined:extra].filter((v):v is Visit=>!!v)
  // Keep the intended chapter first even on an interrupted direct visit.
  const resume=(consumeRetry()||garageReturn&&direct===2)&&direct?saves.find(v=>v.chapter===direct):undefined
  const offer=(v:Visit,primary=false)=>{
   const action=add((v.journey?cycleLabel(v.cycle??0)+' · ':'')+labelsGame.next+' · '+chapterNumber(v.chapter),()=>playVisit(v))
   action.className=primary?'primary':'new-trip'
   if(garageReturn&&primary&&v===saved){
    // Keep the content warnings first. A short screen can otherwise hide
    // the one-time return behind all the settings and the theatre notice.
    action.textContent+=' · GARAGE'
    action.classList.add('resume-garage')
    warning.after(action)
   }
  }
  if(resume)offer(resume,true)
  if(direct)add(chapterNumber(direct)+'   /   '+labelsGame.names[direct],()=>enter(direct)).className=resume?'new-trip':'primary'
  if(!sea)saves.forEach((v,i)=>{if(v!==resume)offer(v,!direct&&!i)})
  if(!current?.cycle&&!story?.ending)add(saved?labelsGame.restartSea:labelsGame.startSea,()=>enter(0)).className=sea||(!saves.length&&!direct)?'primary':'new-trip'
  if(sea)saves.forEach(v=>offer(v))
  if(story?.ending)add(copy.begin+' · '+cycleLabel(story.cycle+1),()=>depart(true)).className='new-trip'
  if(!story)try{
   const legacy=readVisit(localStorage.getItem(plusSlot))
   if(legacy?.cycle)offer({...legacy,cycle:undefined,preview:true})
  }catch{}
  const select=document.createElement('details'),summary=document.createElement('summary')
  summary.textContent=labelsGame.chapters
  select.append(summary);body.append(select)
  for(const [i,name] of labelsGame.names.entries()){
   select.append(btn(chapterNumber(i)+'   /   '+(i===0?labelsGame.prologue+' · ':'')+name,()=>enter(i)))
  }
  select.append(btn(labelsGame.theatre.tour,()=>playVisit({chapter:theatreId,preview:true,data:{tour:true}})))
  break
 }
 case 'settings':{
  if(visit.open)add(t.hideUi,()=>{card.close();room?.clean(true)}).id='hideUi'
  audioControls();say(t.drag)
  const motion=add(t.motion,async()=>{
   motion.disabled=true
   await room?.motion()
   if(motion.isConnected&&card.open)card.close()
  })
  motion.dataset.phoneLook=''
  motion.setAttribute('aria-pressed',String(!!room?.hasMotion()))
  if(room&&(room.hasMotion()||matchMedia('(pointer:coarse)').matches))
   slider(t.gyroSensitivity+' · %',room.phoneSensitivity(),room.phoneSensitivity,25,200,5)
  if(room?.hasMotion())add(t.cal,()=>{room?.calibrate();card.close()})
  break
 }
 }
 if(visit.open&&id!=='settings'&&id!=='sponsor'&&id!=='lamp'&&!computer.open)add(t.focus,()=>card.close())
}
el('toDomain').onclick=()=>openObject('mirror')
const paper=el('parchment')
const credits=el<HTMLDialogElement>('acknowledgements')
function readCredits(){
 if(credits.open)return
 const inRoom=visit.open&&!game.open
 if(inRoom)room?.pause()
 const thanks=paper.querySelector('details')!
 thanks.open=game.open
 credits.showModal()
 if(inRoom)award('object','credits')
 paper.scrollTop=0
 credits.addEventListener('close',()=>{
  thanks.open=false
  if(inRoom&&visit.open)room?.resume()
 },{once:true})
}
credits.querySelector('button')!.onclick=()=>credits.close()
credits.addEventListener('keydown',e=>e.stopPropagation())
document.addEventListener('cm:credits',readCredits)
function openKeys(id:InstrumentId){
 panel('ROLI · Nektar','instruments')
 const waiting=say('…')
 let live=true,close:(()=>void)|undefined
 if(visit.open)room?.pause()
 onPanelClose=()=>{
  live=false
  close?.()
  if(visit.open)room?.resume()
 }
 void import('./lib/keys-card').then(({keysCard})=>{
  if(!live||!card.open||card.dataset.item!=='instruments')return
  close=keysCard(body,lang,id,still,keyboardBus)
  waiting.remove()
 }).catch(error=>{
  console.error(error)
  if(live)waiting.textContent=t.error
 })
}
el('menu').onclick=()=>{
 panel(t.gear)
 add(route.cv+'  ↗',readCV).className='cvFirst'
 add('TryHackMe · Top 3%    ↗',()=>openObject('thm'))
 add('Boot.dev · 44 / 167    ↗',()=>openObject('boot'))
 if(visit.open)add(awardWords(lang).title,()=>openObject('trophies')).dataset.trophies=''
 if(visit.open&&room)add(travelCopy(lang).name,()=>openObject('passport')).dataset.passport=''
 add(route.balcony+' · '+route.fish+' ↗',pier)
 add(t.credits,readCredits).dataset.credits=''
 add(t.contact+' ↗',()=>{
  panel(t.contact)
  const address=document.createElement('a')
  address.href='mailto:'+email;address.textContent=email;body.append(address)
  enableCopy(add(t.copy,()=>{}),address)
  body.append(el<HTMLTemplateElement>('profiles').content.cloneNode(true))
 })
 for(const [id,k] of Object.entries(gear)){
  if(id==='push'){
   if(visit.open&&room)add('ROLI · Nektar 3D',()=>openObject('instruments')).dataset.stand='keys'
   add('ROLI Seaboard M',()=>openKeys('m')).dataset.keyboard='m'
   add('ROLI Seaboard RISE 2',()=>openKeys('rise')).dataset.keyboard='rise'
   add('Nektar Impact LX88+',()=>openKeys('lx')).dataset.keyboard='lx'
  }
  const item=add(t[k]||k,()=>openObject(id))
  if(id==='sponsor'){
   item.className='sponsorInvite'
   const budget=document.createElement('bdi')
   budget.dir='ltr';budget.textContent='€50K+ ↗';item.append(budget)
  }
 }
}
function startRoomPreload(){
 // Start only once the room has its first view. Keep the same downloads
 // alive when the mirror pauses the studio and while navigating Domain.
 let warm:AbortController|undefined
 function prepareGame(){
  if(warm&&!warm.signal.aborted)return
  warm=new AbortController()
  const {signal}=warm
  void import('./lib/crossing/game-preload').then(({warmGame})=>warmGame(signal,document.documentElement.lang)).catch(()=>{})
 }
 window.addEventListener('pagehide',()=>warm?.abort())
 window.addEventListener('pageshow',prepareGame)
 prepareGame()
}
const loadRoom=()=>import('./lib/room')
async function enterRoom(signal?:AbortSignal,progress?:(percent:number)=>void){
 if(isLoading||signal?.aborted)return false
 isLoading=true
 try{
  // A transient Pages error can interrupt the first import. Retry only the
  // module, once. Never create a second renderer or reset the visitor's proof.
  const source=await loadRoom().catch(async error=>{
   if(!(error instanceof TypeError)||signal?.aborted||!navigator.onLine)throw error
   await new Promise(resolve=>setTimeout(resolve,650))
   if(signal?.aborted)return
   return loadRoom()
  })
  if(!source||signal?.aborted)return false
  progress?.(20)
  if(!room){
   room=await source.createRoom(visit,t,openObject,progress)
   // The Mac prepares a renderer even for a CV-only visit. Wait for the
   // actual studio handoff before warming chapters and the garage. Direct
   // visits outside the Mac have no boot meter or cm-entered event.
   if(progress)visit.addEventListener('cm-entered',startRoomPreload,{once:true})
   else startRoomPreload()
  }
  if(signal?.aborted)return false
  progress?.(93)
  if(room.engaged('lamp')!==document.body.classList.contains('night')){
   room.act('lamp');room.switchLabels()
  }
  if(!visit.open)visit.showModal()
  // The Mac may have opened a letter or a game during a slow download.
  if(document.documentElement.dataset.arriving==='desktop'){
   room.pause()
   return true
  }
  visit.focus({preventScroll:true});room.resume()
  return true
 }catch(error){
  if(!signal?.aborted)console.warn(error)
  return false
 }finally{
  isLoading=false
 }
}
// One shell for the entire visit. Closing the studio always returns to its Mac.
const direct=()=>entryLinks.includes(location.hash)
let returnFromGame=false,fromFinale=false
let backToMac:(()=>void)|undefined
function boot(){
 if(backToMac||redirecting||card.open||game.open)return
 const inspect=!direct()&&new URLSearchParams(location.search).get('inspect')==='mx-master-4'
 if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)
 backToMac=terminal(visit,enterRoom,()=>{
  hushSea();room?.clean(false)
  if(room?.engaged('fan'))room.act('fan')
  room?.printSign()
  room?.pause()
 },resumeFromTrip,returnFromGame,fromFinale,inspect?()=>openObject('mouse',true):undefined)
}
el('leave').onclick=()=>{playedKeys.clear();backToMac?.()}
// Repeated native dismissal requests can be non-cancelable. Route Escape
// before the browser pops either layer, leaving child dialogs independent.
window.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||e.isComposing)return
 if(e.repeat&&(visit.open||game.open||card.open)){e.preventDefault();return}
 if(document.querySelector('dialog[open]:not(#visit,#game)'))return
 if(game.open||visit.open){
  e.preventDefault()
  if(game.open)backFromGame()
  else if(!document.documentElement.hasAttribute('data-arriving'))room?.cancelView()
 }
},true)
// The studio is the application shell. Its Macintosh is an explicit action.
visit.addEventListener('close',()=>{
 if(!visit.open&&backToMac&&!game.open){
  visit.showModal();visit.focus({preventScroll:true});room?.resume()
 }
})
visit.addEventListener('cancel',e=>{
 if(e.target!==visit)return
 e.preventDefault()
 if(!document.documentElement.hasAttribute('data-arriving'))room?.cancelView()
})
// On an interrupted boarding, offer Continue once, before allocating the
// Macintosh or studio. Never open the game or call the lift automatically.
function interruptedGarage(){
 if(!takeGarageTransfer()||new URLSearchParams(location.search).has('inspect'))return false
 if(location.hash&&location.hash!==chapterLinks[2])return false
 try{
  const save=readVisit(localStorage.getItem(slot))
  const data=save?.data as {area?:string,garageUnlocked?:boolean}|undefined
  return save?.chapter===2&&data?.area==='store'&&data.garageUnlocked===true
 }catch{return false}
}
if(!redirecting){
 const garageReturn=interruptedGarage()
 if(garageReturn||direct()){
  delete document.documentElement.dataset.arriving
  card.addEventListener('close',boot)
  game.addEventListener('close',boot)
  openObject('mirror',false,garageReturn)
 }else boot()
}
window.addEventListener('hashchange',()=>{
 if(direct())location.reload()
 else if(location.hash)history.replaceState(history.state,'',location.pathname+location.search)
})

studioPad(()=>room)
