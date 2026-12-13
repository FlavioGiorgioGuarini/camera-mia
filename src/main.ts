import {reader} from './lib/cv-reader'
import {terminal} from './lib/terminal'
import {routeLabels} from './lib/route-labels'
import {showcase} from './lib/showcase'
import {mixer} from './lib/light-mix'
import {audition} from './lib/audition'
import {adriatic} from './lib/adriatic'
import {keepsake} from './lib/replay'
import type {Proof} from './lib/foil'
import {pressing} from './lib/vinyl'
import {consumeRetry,reopen} from './lib/crossing/recovery'
import {labels} from './lib/crossing/messages'
import gameText from './domain-text.json'
import {base,langs,texts,gear,email} from './lib/catalog'
const lang=document.documentElement.lang,t=texts(lang)
const el=<E extends HTMLElement=HTMLElement>(id:string)=>document.getElementById(id) as E
const btn=(label:string,action:()=>void)=>{const b=document.createElement('button');b.textContent=label;b.onclick=action;return b}
const redirecting=document.documentElement.hasAttribute('data-redirecting')
el<HTMLSelectElement>('lang').onchange=e=>{const code=(e.target as HTMLSelectElement).value;if(!(code in langs))return;try{localStorage.setItem('camera.language',code)}catch{}location.assign(base+code+'/'+(location.hash==='#collab'?'':location.hash))}
function time(){document.querySelector('time')!.textContent=new Date().toLocaleTimeString('it-IT',{timeZone:'Europe/Rome',hour:'2-digit',minute:'2-digit'})}
time();setInterval(time,30000)
let slide=el('counter').textContent==='02'?1:0
function show(delta:number){slide=(slide+delta+2)%2;el('counter').textContent='0'+(slide+1);el('label').textContent=el<HTMLImageElement>('cover').alt=slide?t.ring:t.caption;el<HTMLImageElement>('cover').src=base+'art/'+(slide?'leon':'studio')+'.webp'}
el('prev').onclick=()=>show(-1);el('next').onclick=()=>show(1)
function enableCopy(button:HTMLElement,address:Element){
 button.hidden=false
 button.onclick=async()=>{
  try{await navigator.clipboard.writeText(email);button.textContent=t.copied}
  catch{const range=document.createRange();range.selectNodeContents(address);getSelection()?.removeAllRanges();getSelection()?.addRange(range)}
 }
}
enableCopy(el('copy'),document.querySelector('#contact h2')!)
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
sponsorCard(document.querySelector('#collab .proposal')!)
import {vision,band} from './lib/catalog'
import {kit,sequencerClock,playPad,adjust} from './lib/performance'
import {controls,fx,touchSound,hushSea,mix,gameContext,strike,readStereo,keyboardNote,playing,toggle,update,play} from './lib/audio'
const visit=el<HTMLDialogElement>('visit'),card=el<HTMLDialogElement>('card'),body=el('body'),computer=el<HTMLDialogElement>('computer'),game=el<HTMLDialogElement>('game')
let room:Awaited<ReturnType<typeof import('./lib/room').createRoom>>|undefined
let booted=false,low=matchMedia('(prefers-reduced-motion: reduce)').matches,still=matchMedia('(prefers-reduced-motion: reduce)').matches,volume=.4,cleanup:(()=>void)|undefined
let onPanelClose=()=>{},isLoading=false,speed=1
const toggler=()=>{toggle()}
el('sound').onclick=el('play').onclick=toggler
function syncMusic(){
 el('sound').setAttribute('aria-pressed',String(playing()))
 el('sound').title=playing()?t.enabled:t.silence
 el('play').textContent=(playing()?t.stop:t.listen)+' · Filo di ritorno'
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
card.addEventListener('keydown',e=>{if(e.key==='Escape')e.stopPropagation()})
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
function audioControls(){
 listen();slider(t.music,controls.music,v=>{controls.music=v;update()});slider(t.effects,controls.fx,v=>{controls.fx=v;update()})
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
 controls.music=previousMusic;controls.fx=previousFx;update()
 void play('home',wasPlaying)
}
let trip=0
function quit(){
 if(!game.open)return
 trip++;isLoading=false
 game.classList.remove('diving','surfacing');delete game.dataset.load;game.setAttribute('aria-label','Domain')
 room?.leaveWater()
 const dispose=cleanup;cleanup=undefined;dispose?.();game.replaceChildren();game.close()
 restoreMix()
 room?.resume()
}
type Visit={chapter:number;data?:unknown}
async function cross(music:boolean,visitData?:Visit){
 if(isLoading)return
 if(!room){
  const probe=document.createElement('canvas').getContext('webgl2')
  if(!probe){panel('Domain');say(t.error);return}
  probe.getExtension('WEBGL_lose_context')?.loseContext()
 }
 isLoading=true;wasPlaying=playing();previousMusic=controls.music;previousFx=controls.fx
 function setVolume(v:number){volume=v;controls.music=v;controls.fx=v*.72;update()}
 const ticket=++trip
 const current=()=>ticket===trip&&game.open
 card.close()
 const gate=visit.open&&!still&&visitData?room?.cross():undefined
 const hold=gate?.ready
 setVolume(volume);fx(78,-.2,1.4);void play('mirror',music&&(!visitData||!!hold))
 const close=btn('×',quit);close.className='cancel-load';close.setAttribute('aria-label',t.back)
 const destination=visitData?'Domain  /  '+labels(lang).names[visitData.chapter]+' …':t.load
 game.textContent=hold?'':destination;game.append(close)
 if(hold){
  game.classList.add('diving');game.dataset.load=destination
  game.setAttribute('aria-label',destination)
 }
 else room?.pause()
 game.showModal()
 function onVisible(){
  if(!hold||!current())return
  void play('mirror',false)
  game.classList.replace('diving','surfacing');game.setAttribute('aria-label','Domain')
  const done=()=>{
   if(!current())return
   game.classList.remove('surfacing');room?.pause()
  }
  const canvas=game.querySelector<HTMLCanvasElement>('.cr-shell>canvas')
  if(!gate||!canvas||!game.querySelector('.cr-ui:not([hidden])'))done()
  else gate.reveal(canvas,visitData?.chapter===0?.89:.42,done)
 }
 try{
  if(visitData){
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
   cleanup=run(game,{hold,onVisible,lang,lite:room?.light()??innerWidth<800,reduced:still,low,volume,setVolume,music,onExit:quit,visit:visitData})
   return
  }
  const {startGame}=await import('./lib/domain')
  if(!current())return
  game.replaceChildren()
  cleanup=startGame(game,{lang,lite:room?.light()??innerWidth<800,reduced:still,low,volume,setVolume,onExit:quit,mix:threat=>mix(threat?'threat':'mirror'),fx})
 }catch(err){if(current()){console.error(err);quit();panel(t.error)}}
 finally{if(ticket===trip)isLoading=false}
}
game.addEventListener('cancel',e=>{if(!cleanup){e.preventDefault();quit()}})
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
 slider(t.effects,controls.fx,v=>{controls.fx=v;update()})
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
 slider(t.effects,controls.fx,v=>{controls.fx=v;update()})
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
function readCV(){
 if(screenCV.open)return
 if(card.open)card.close()
 if(visit.open){room?.focus('cv');room?.pause()}
 viewCV()
}
el('readCv').hidden=false
el('readCv').onclick=readCV
document.querySelectorAll<HTMLButtonElement>('[data-exhibit]').forEach(b=>b.onclick=()=>void displayCV(b.dataset.exhibit!))
async function pier(){
 if(card.open)card.close()
 if(!visit.open&&!(await enterRoom())){openObject('window');return}
 room?.balcony()
}
el<HTMLButtonElement>('items').querySelector<HTMLButtonElement>('[data-pier]')!.onclick=()=>void pier()
function openObject(id:string){
 if(id==='cv'){readCV();return}
 if(id==='logo'&&visit.open&&room){
  if(card.open)card.close()
  room.focus('logo')
  return
 }
 if(id==='thm'||id==='boot'){void displayCV(id);return}
 const label=t[gear[id]]||gear[id]||t.settings
 panel(label,id)
 const move=(v?:number)=>room?.act(id,v)
 if(visit.open&&id!=='settings'){room?.focus(id);if(id==='mac'||id==='monitor')move()}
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
  slider(t.effects,controls.fx,v=>{controls.fx=v;update()})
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
 case 'mouse':slider(t.mouse,speed,v=>{speed=v;room?.speed(v)},.2,2,.1);action(t.move);break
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
 case 'key':case 'rack':{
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
    keyboardNote(i);if(id==='key'&&visit.open)room?.act('note',i)
    b.classList.add('sounding');clearTimeout(clear);clear=window.setTimeout(()=>b.classList.remove('sounding'),185)
   }
   const b=btn(name,play);b.setAttribute('aria-keyshortcuts',shortcuts[i])
   const label=document.createElement('kbd');label.textContent=shortcuts[i];b.append(label)
   b.onpointerenter=e=>{if(e.pointerType==='mouse'&&e.buttons===1)play()};keys.append(b)
  })
  if(id==='key')action(t.tray,152);break
 }
 case 'chair':{
  const pic=visit.open?null:new Image()
  function show(view:'sit'|'wires'){
   if(pic){
    pic.src=base+'art/'+view+'.webp';pic.alt=t[view]
    for(const button of [sit,wires])button.setAttribute('aria-pressed',String(button===(view==='sit'?sit:wires)))
   }else {room!.focus(view);card.close()}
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
  },studio?close=>studio.focus(close?'lens':'lamp'):undefined)
  break
 }
 case 'tape':case 'ring':{
  onPanelClose=keepsake(body,t,visit.open?room:undefined,id,label)
  const ring=id==='ring'
  say(ring?t.trip:t.etna);if(!ring)link('Bandcamp',band);break
 }
 case 'logo':link('VISIONOIR',vision);break
 case 'sponsor':{
  const proposal=document.querySelector('#collab .proposal')!.cloneNode(true) as HTMLElement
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
  say(labelsGame.warning)
  let music=true;check(t.low,low,v=>low=v);check(t.still,still,v=>still=v);check(t.music,music,v=>music=v)
  slider(t.volume,volume,v=>volume=v)
  let saved:Visit|undefined
  try{const x=JSON.parse(localStorage.getItem('cm.crossing.1')||'null');if(Number.isInteger(x?.chapter)&&x.chapter>0&&x.chapter<labelsGame.names.length)saved=x}catch{}
  const enter=(chapter:number)=>cross(music,{chapter})
  const direct=Number(location.hash.match(/^#domain-([1-8])$/)?.[1])
  // Only an explicit retry can put a matching save ahead of the fresh start.
  const resume=consumeRetry()&&direct&&saved?.chapter===direct?saved:undefined
  if(resume)add(labelsGame.next+' · '+direct,()=>cross(music,resume)).className='primary'
  if(direct)add('0'+direct+'   /   '+labelsGame.names[direct],()=>enter(direct)).className=resume?'new-trip':'primary'
  if(saved&&!resume)add(labelsGame.next+' · '+saved.chapter,()=>cross(music,saved)).className=direct?'new-trip':'primary'
  add(t.go,()=>enter(0)).className=saved||direct?'new-trip':'primary'
  const select=document.createElement('details'),summary=document.createElement('summary')
  summary.textContent=labelsGame.chapters
  select.append(summary);body.append(select)
  for(const [i,name] of labelsGame.names.slice(1).entries()){
   select.append(btn('0'+(i+1)+'   /   '+name,()=>enter(i+1)))
  }
  select.append(btn(gameText[lang as keyof typeof gameText].title,()=>cross(music)))
  break
 }
 case 'settings':
  if(visit.open)add(t.hideUi,()=>{card.close();room?.clean(true)}).id='hideUi'
  audioControls();say(t.drag);add(room?.hasMotion()?t.stop:t.motion,async()=>{await room?.motion();card.close()})
  add(t.cal,()=>{room?.calibrate();card.close()});break
 }
 if(visit.open&&id!=='settings'&&id!=='sponsor'&&id!=='lamp'&&!computer.open)add(t.focus,()=>card.close())
}
document.querySelectorAll<HTMLButtonElement>('[data-object]').forEach(b=>b.onclick=()=>openObject(b.dataset.object!))
el('toDomain').onclick=()=>openObject('mirror')
const imprint=el<HTMLDetailsElement>('imprint'),paper=el('parchment')
const credits=el<HTMLDialogElement>('acknowledgements')
function readCredits(){
 if(credits.open)return
 const inRoom=visit.open&&!game.open
 if(inRoom)room?.pause()
 const thanks=paper.querySelector('details')!
 thanks.open=game.open
 credits.append(paper)
 credits.showModal()
 paper.scrollTop=0
 credits.addEventListener('close',()=>{
  imprint.append(paper)
  thanks.open=false
  if(inRoom&&visit.open)room?.resume()
 },{once:true})
}
credits.querySelector('button')!.onclick=()=>credits.close()
credits.addEventListener('keydown',e=>e.stopPropagation())
imprint.querySelector('summary')!.onclick=e=>{e.preventDefault();readCredits()}
document.addEventListener('cm:credits',readCredits)
// A shared link opens only the warning. Loading the game always takes a gesture.
function sharedEntrance(){
 if(/^#cv-[1-9]$/.test(location.hash)){
  const section=el<HTMLDetailsElement>(location.hash.slice(1));section.open=true;section.scrollIntoView()
 }
 if(/^#domain(?:-[1-8])?$/.test(location.hash)&&!document.querySelector('dialog[open]'))openObject('mirror')
}
window.addEventListener('hashchange',sharedEntrance)
if(!redirecting)sharedEntrance()
el('menu').onclick=()=>{
 panel(t.gear)
 add(route.cv+'  ↗',readCV).className='cvFirst'
 add('TryHackMe · Top 3%    ↗',()=>displayCV('thm'))
 add('Boot.dev · 44 / 167    ↗',()=>displayCV('boot'))
 add(route.balcony+' · '+route.fish+' ↗',pier)
 add(t.credits,readCredits).dataset.credits=''
 for(const [id,k] of Object.entries(gear)){
  const item=add(t[k]||k,()=>openObject(id))
  if(id==='sponsor'){
   item.className='sponsorInvite'
   const budget=document.createElement('bdi')
   budget.dir='ltr';budget.textContent='€50K+ ↗';item.append(budget)
  }
 }
}
const loadRoom=()=>import('./lib/room')
async function enterRoom(signal?:AbortSignal,progress?:(percent:number)=>void){
 if(isLoading||signal?.aborted)return false
 isLoading=true
 const status=el('status')
 status.textContent=progress?'':t.load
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
  room??=await source.createRoom(visit,t,openObject,progress)
  if(signal?.aborted)return false
  progress?.(93)
  if(room.engaged('lamp')!==document.body.classList.contains('night')){
   room.act('lamp');room.switchLabels()
  }
  visit.showModal();visit.focus({preventScroll:true});room.resume();status.textContent=''
  return true
 }catch(error){
  if(!signal?.aborted){console.warn(error);status.textContent=t.error}
  return false
 }finally{
  if(signal?.aborted)status.textContent=''
  isLoading=false
 }
}
el('enter').onclick=()=>{
 if(room||isLoading)void enterRoom()
 else terminal(visit,enterRoom)
}
el('leave').onclick=()=>{
 visit.close()
 history.replaceState(history.state,'',location.pathname+location.search+'#portfolio')
 el('portfolio').focus({preventScroll:true})
 el('portfolio').scrollIntoView({block:'start',behavior:'instant'})
}
visit.onclose=()=>{
 if(!room)return
 if(room.engaged('fan'))room.act('fan')
 document.body.classList.toggle('night',room.engaged('lamp'))
 room.printSign();room.pause()
}
document.addEventListener('keydown',e=>{
 if(!e.key.startsWith('Arrow')||e.defaultPrevented||document.querySelector('dialog[open]'))return
 const active=document.activeElement
 if(active?.matches('input,select,textarea')&&!(active.matches('.pressTools input')&&['ArrowUp','ArrowDown'].includes(e.key)))return
 if(!matchMedia('(min-width:1500px)').matches&&!/TV/i.test(navigator.userAgent))return
 const items=Array.from(document.querySelectorAll<HTMLElement>('main a, main button, main select, main summary, main .pressTools input')).filter(x=>x.offsetWidth>0)
 let n=items.indexOf(document.activeElement as HTMLElement)
 const delta=['ArrowUp','ArrowLeft'].includes(e.key)?-1:1
 if(n<0&&document.activeElement?.id==='portfolio')n=items.findIndex(i=>i.closest('#portfolio'))-(delta>0?1:0)
 n+=delta;e.preventDefault();items[(n+items.length)%items.length].focus()
})

// Only the head bootstrap may request automatic entry. A slow module must
// never take focus back from a visitor who already chose the HTML route.
if(!redirecting&&document.documentElement.hasAttribute('data-arriving')){
 if(location.hash||document.querySelector('dialog[open]'))delete document.documentElement.dataset.arriving
 else terminal(visit,enterRoom)
}
