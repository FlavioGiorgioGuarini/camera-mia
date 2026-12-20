import {award,catalog,progress} from './awards-game'
import * as T from 'three'
import {fx,tide,touchSound,switchBus} from './audio'
import {contact,extraction,splashSamples} from './sea-spray'
import {duration,tackle} from './angling'
import {names,fishId,emptyHook} from './landing'
import {bite,words} from './bite'
import './balcony.css'
import {secret} from './abyss-launch'

const copy:Record<string,string[]>={
 it:['Esci sul balcone','Rientra','Pesca','Recupero…','Trascina per guardarti intorno','Trascina per ruotare'],
 en:['Step onto the balcony','Go inside','Cast','Reeling in…','Drag to look around','Drag to rotate'],
 fr:['Sortir sur le balcon','Rentrer','Pêcher','Remontée…','Faites glisser pour regarder','Faites glisser pour tourner'],
 es:['Salir al balcón','Entrar','Pescar','Recogiendo…','Arrastra para mirar','Arrastra para girar'],
 'pt-BR':['Sair na varanda','Voltar','Pescar','Recolhendo…','Arraste para olhar','Arraste para girar'],
 pl:['Wyjdź na balkon','Wróć','Zarzuć','Zwijanie…','Przeciągnij, aby się rozejrzeć','Przeciągnij, aby obrócić'],
 sw:['Toka roshani','Rudi','Vua','Inavuta…','Buruta kutazama','Buruta kuzungusha'],
 uk:['Вийти на балкон','У кімнату','Закинути','Тягну…','Проведіть, щоб оглянутися','Проведіть, щоб обернути'],
 ru:['Выйти на балкон','В комнату','Забросить','Вытягиваю…','Потяните для обзора','Потяните для поворота'],
 ar:['اخرج إلى الشرفة','العودة','اصطد','نسحب الخيط…','اسحب للنظر حولك','اسحب للتدوير'],
 he:['צאו למרפסת','חזרה','לדוג','מושך…','גררו כדי להביט סביב','גררו לסיבוב'],
 ja:['バルコニーに出る','室内へ','釣る','巻き上げ中…','ドラッグして見回す','ドラッグして回す'],
 ko:['발코니로 나가기','들어가기','낚시','감는 중…','드래그하여 둘러보기','드래그하여 회전'],
 'zh-Hans':['走上阳台','回屋','钓鱼','收线中…','拖动环视','拖动旋转'],
}
const {sin}=Math
const {smoothstep,clamp,damp}=T.MathUtils
export function fishing(dialog:HTMLDialogElement,scene:T.Scene,eye:T.PerspectiveCamera,frame:T.Group,reduced:boolean,
 labels:Record<string,string>,engaged:(id:string)=>boolean,act:(id:string)=>void,inside:()=>void,light:()=>boolean){
 const [title,back,cast,wait,look,rotate]=copy[document.documentElement.lang]||copy.en
 const [tryFish,pull,holdOn,early,late,landed,more]=words[document.documentElement.lang]||words.en
 const ui=document.createElement('div')
 ui.id='balcony';ui.hidden=true;ui.tabIndex=-1
 ui.setAttribute('role','group');ui.setAttribute('aria-label',title)
 const hint=document.createElement('span'),readout=document.createElement('output'),controls=document.createElement('div')
 const button=(label:string,fn:()=>void)=>{
  const b=document.createElement('button')
  b.type='button';b.textContent=label;b.onclick=fn;controls.append(b);return b
 }
 const leave=button('← '+back,exit),fish=button(cast,()=>start())
 leave.dataset.back='';fish.dataset.cast=''
 const sun=button('',()=>{change('lamp');dayLabel()})
 function dayLabel(){
  const night=engaged('lamp')
  if(!night)delete ui.dataset.stars
  sun.setAttribute('aria-label',night?labels.morning:labels.evening);sun.textContent=night?'☀':'☾'
 }
 const track=document.createElement('div'),marker=document.createElement('em')
 track.className='bite-track';track.hidden=true;track.setAttribute('aria-hidden','true');track.append(marker)
 const extras=document.createElement('div')
 extras.className='bite-options'
 let assisted=reduced,hasFish=false,round:ReturnType<typeof bite>|undefined
 const assist=button(more,()=>{
  assisted=!assisted
  assist.setAttribute('aria-pressed',String(assisted))
 })
 assist.dataset.assist=''
 assist.setAttribute('aria-pressed',String(assisted))
 const retry=button(tryFish,()=>start(true))
 retry.dataset.fish=''
 extras.append(assist,retry)
 const count=document.createElement('bdi'),dots=document.createElement('i')
 count.dir='ltr';dots.setAttribute('aria-hidden','true')
 const caught=new Set<number>()
 // The six individual medals have the same permanent order as the tackle.
 // Prefer missing hardware after a reload or an imported collection.
 const medals=catalog.filter(m=>m.key.startsWith('catch.')&&m.target===1)
 function restore(){
  try{hasFish||=localStorage.getItem('cm.fish.1')==='1'}catch{}
  const earned=progress()
  medals.forEach((m,i)=>{if(i<names.length&&earned[m.id])caught.add(i)})
 }
 function tally(){
  if(caught.size<names.length)next=names.findIndex((_,i)=>!caught.has(i))
  count.textContent=caught.size+' / '+names.length
  dots.replaceChildren(...names.map((_,i)=>{
   const b=document.createElement('b');b.classList.toggle('found',caught.has(i));return b
  }))
 }
 function options(){
  extras.hidden=false
  retry.hidden=!hasFish&&!caught.size
  retry.textContent=hasFish?'↻  🐟':tryFish
  retry.setAttribute('aria-label',tryFish)
  retry.title=tryFish
  assist.hidden=reduced
 }
 ui.append(readout,count,dots,hint,track,extras,controls);dialog.append(ui)
 let rig:ReturnType<typeof tackle>|undefined
 const waterSounds:AudioBuffer[]=[]
 let wash:{source:AudioBufferSourceNode;stereo:StereoPannerNode;stamp:number;side:number}|undefined
 function splash(haul:boolean,side:number){
  const fx=switchBus()
  if(!fx)return
  const {ctx,bus}=fx,bank=Number(haul)
  if(!waterSounds[bank]){
   const pcm=splashSamples(haul,24000)
   waterSounds[bank]=ctx.createBuffer(1,pcm.length,24000)
   waterSounds[bank].copyToChannel(pcm,0)
  }
  const source=ctx.createBufferSource(),stereo=ctx.createStereoPanner()
  stereo.pan.value=side
  source.buffer=waterSounds[bank]
  source.connect(stereo).connect(bus)
  source.onended=()=>{source.disconnect();stereo.disconnect();if(wash?.source===source)wash=undefined}
  wash?.source.stop()
  wash={source,stereo,stamp:Math.floor(ctx.currentTime*60),side}
  source.start()
 }
 let arrived=0,leaving=false,index=-1,next=0,t=0,yaw=0,pitch=0,spin=0,lean=0,turn=0
 const startAt=new T.Vector3(),from=new T.Quaternion(),home=frame.getWorldPosition(new T.Vector3()),view=new T.Vector3()
 const pose=new T.Quaternion(),euler=new T.Euler(0,0,0,'YXZ')
 const abyss=secret(dialog,ui,fish,hint,reduced,light,()=>{
  options();arrived=2.45;index=-1;turn=lean=yaw=pitch=0
  hint.textContent=look;readout.textContent='';fish.textContent=cast
 },()=>engaged('lamp'),frame)
 function change(id:string){act(id);touchSound(id,engaged(id),148)}
 function enter(){
  if(!ui.hidden)return
  rig??=tackle(scene,eye,frame,reduced)
  startAt.copy(eye.position);from.copy(eye.quaternion)
  arrived=t=yaw=pitch=spin=turn=lean=0
  leaving=false;index=-1;restore()
  if(caught.size>=3)abyss.prepare()
  if(engaged('window'))change('window')
  if(!engaged('sash'))change('sash')
  tide('balcony')
  ui.hidden=false;dialog.classList.add('atSea')
  hint.textContent=hasFish?look:'';dayLabel();tally();options()
  readout.textContent=hasFish||caught.size?'':tryFish
  fish.textContent=cast;fish.disabled=false
  fish.focus({preventScroll:true})
 }
 function stop(){
  if(ui.hidden)return
  wash?.source.stop();wash=undefined
  round=undefined;track.hidden=true;delete ui.dataset.bite;delete ui.dataset.stars
  abyss.release();rig?.hide();ui.hidden=true;dialog.classList.remove('atSea')
  tide(engaged('sash')?'window':'inside')
 }
 function exit(){
  if(ui.hidden||leaving)return
  if(abyss.active()){abyss.cancel();return}
  leaving=true;fish.disabled=true
  if(reduced||arrived<=1.17)inside()
 }
 function start(explicit=false){
  if(abyss.active()){abyss.confirm();return}
  if(ui.hidden||leaving||fish.disabled||document.hidden)return
  if(round){round.pull();return}
  const complete=caught.size===names.length
  delete ui.dataset.stars
  if(!explicit&&complete){abyss.insist();return}
  index=explicit||(!hasFish&&!caught.size)?fishId:next
  spin=t=0;extras.hidden=true
  round=bite(assisted||reduced)
  track.style.setProperty('--open',round.start*100+'%')
  track.style.setProperty('--close',round.stop*100+'%')
  marker.style.left='0%';track.hidden=false
  fish.focus({preventScroll:true})
  cue()
  fx(234,.22,.11)
 }
 function cue(){
  if(!round||ui.dataset.bite===round.phase())return
  const phase=ui.dataset.bite=round.phase()
  const msg=phase==='ready'?pull:phase==='early'?holdOn:late
  readout.textContent=msg;fish.textContent=phase==='ready'?pull:cast;hint.textContent=''
  if(phase==='ready')fx(784,.04,.16)
 }
 function reeling(){
  ui.focus({preventScroll:true});fish.disabled=true
  readout.textContent='';hint.textContent=wait;fish.textContent=wait
 }
 const ready=()=>index>=0&&t>=duration
 function drag(x:number,y:number){
  if(ui.hidden||leaving)return
  if(abyss.active()){abyss.drag(x,y);return}
  if(ready())spin+=x*2.7
  else{
   yaw=clamp(yaw-x,-.62,.62)
   pitch=clamp(pitch+y,-.49,.34)
  }
 }
 function advance(dt:number,keys:Set<string>,aim:T.Vector3){
  if(!rig||ui.hidden||document.hidden||!(dt>0))return
  if(abyss.active()){rig.hide();abyss.fall(dt,eye,aim,home);return}
  const side=Number(keys.has('d')||keys.has('arrowright'))-Number(keys.has('a')||keys.has('arrowleft'))
  const vertical=Number(keys.has('w')||keys.has('arrowup'))-Number(keys.has('s')||keys.has('arrowdown'))
  if(side||vertical)drag(dt*side,dt*vertical)
  if(leaving){
   arrived=Math.max(1.17,arrived-dt*1.35)
   if(arrived<=1.17){inside();return}
  }else arrived=reduced?2.45:Math.min(2.45,arrived+dt)
  // Align with the clear opening and let the blind and both wings finish
  // before passing through. Keep the outside look independent of walking.
  const approach=smoothstep(arrived,0,1.14),step=smoothstep(arrived,1.17,2.38)
  const reveal=smoothstep(arrived,1.54,2.34)
  turn=reduced?yaw:damp(turn,yaw,11,dt)
  lean=reduced?pitch:damp(lean,pitch,11,dt)
  const hold=index>=0&&!ready()?smoothstep(t,0,.79)*(1-smoothstep(t,2.2,3.35)):0
  const tilt=-.21-.142*hold+lean*(1-hold)
  const angle=turn
  view.set(home.x-.42*sin(angle)*reveal,home.y+step*.059+lean*.11*reveal,home.z+.995-2.49*step)
  eye.position.lerpVectors(startAt,view,approach)
  pose.setFromEuler(euler.set(tilt*step,angle*reveal,0))
  eye.quaternion.slerpQuaternions(from,pose,approach)
  eye.getWorldDirection(aim);aim.add(eye.position)
  const visible=smoothstep(arrived,1.92,2.4)
  const before=t
  if(!leaving&&visible===1&&index>=0&&t<duration){
   if(t===0)rig.target()
   if(round){
    round.step(dt)
    const mark=reduced?(round.phase()==='ready'?(round.start+round.stop)/2:round.phase()==='late'?1:0):round.position
    marker.style.left=mark*100+'%'
    cue()
    // Never reveal a catch before a pull. Even a very early miss must
    // touch water before an empty hook can come back over the rail.
    t=reduced?contact:Math.min(extraction-.01,t+dt)
    if(round.result&&t>=contact){
     const result=round.result
     round=undefined;track.hidden=true;delete ui.dataset.bite
     reeling()
     if(result!=='hit'){
      index=emptyHook;readout.textContent=result==='early'?early:late
     }
    }
   }else t=reduced?duration:Math.min(duration,t+dt)
   if(!reduced&&before<2.1&&t>=2.1)fx(318,.11,.11)
   if(t===duration){
    if(index===fishId){
     if(!hasFish){
      hasFish=true
      try{localStorage.setItem('cm.fish.1','1')}catch{}
      window.dispatchEvent(new Event('cm-fish-landed'))
     }
     if(engaged('lamp'))ui.dataset.stars=''
     readout.textContent=landed
    }else if(index!==emptyHook){
     next=(index+1)%names.length
     if(!caught.has(index)){caught.add(index);award('catch',index);tally()}
     if(caught.size===3)abyss.prepare()
     readout.textContent=names[index]
    }
    options()
    hint.textContent=index===emptyHook?'':rotate;fish.textContent=cast;fish.disabled=false
    fx(index===emptyHook?147:587.33,.06,.36)
    if(document.activeElement===ui||document.activeElement===document.body)fish.focus({preventScroll:true})
   }
  }
  // The room advances the sea by this same step immediately after the rod.
  rig.paint(t,index,spin,visible,reduced?0:dt)
  if(!reduced&&before<contact&&t>=contact)splash(false,rig.waterPan())
  if(!reduced&&before<extraction&&t>=extraction)splash(true,rig.waterPan())
  if(wash){
   const now=wash.source.context.currentTime,stamp=Math.floor(now*60)
   if(stamp===wash.stamp)return
   wash.stamp=stamp
   const side=rig.waterPan()
   if(Math.abs(side-wash.side)>.001){
    wash.stereo.pan.setTargetAtTime(side,now,.012)
    wash.side=side
   }
  }
 }
 // A tab or instrument card can resume the room mid-dive. Preserve the
 // current crossfade (or silence) until the player actually resurfaces.
 function resume(){if(!abyss.active())tide('balcony')}
 return {enter,stop,resume,advance,exit,start,drag,title,render:abyss.render,diving:abyss.active}
}
