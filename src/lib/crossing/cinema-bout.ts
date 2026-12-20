import {recital} from './recitals'
import type {World,Frame} from './api'
import {shotgun} from './cinema-shotgun'
import {duel,encounters,type Move,type DuelFrame} from './cinema-duel'
import {duelAudio} from './cinema-duel-audio'
import {encore} from './encore'
import {negative} from './cinema-negative'
import {number} from './cinema-films'
import style from './cinema-bout.css?inline'

export const commands={
 it:['Controllore','Schiva','Para','Spara','In guardia','Ferito','Sigillo infranto'],
 en:['Usher','Dodge','Parry','Fire','Get ready','Wounded','Seal broken'],
 fr:['Contrôleur','Esquiver','Parer','Tirer','En garde','Blessé','Sceau brisé'],
 es:['Revisor','Esquiva','Bloquea','Dispara','En guardia','Herido','Sello roto'],
 'pt-BR':['Fiscal','Desviar','Aparar','Atirar','Em guarda','Ferido','Selo rompido'],
 ja:['検札係','回避','弾く','撃つ','構えろ','負傷','封印を破った'],
 'zh-Hans':['检票员','闪避','格挡','射击','准备战斗','受伤','封印已破'],
 ar:['المفتش','راوغ','صدّ','أطلق','استعد','أُصبت','انكسر الختم'],
 he:['הסדרן','התחמקות','הדיפה','ירי','להתכונן','נפגעת','החותם נשבר'],
 ko:['검표원','회피','쳐내기','발사','대비','부상','봉인 해제'],
 sw:['Mkaguzi','Kwepa','Zuia','Risasi','Jitayarishe','Umejeruhiwa','Muhuri umevunjika'],
 pl:['Kontroler','Unik','Paruj','Strzel','Przygotuj się','Rana','Pieczęć pękła'],
 ru:['Контролёр','Уворот','Парируй','Огонь','Приготовься','Ранение','Печать снята'],
 uk:['Контролер','Ухил','Відбий','Вогонь','Приготуйся','Поранення','Печатку знято']
} as const
export function bout(w:World){
 const [usher,dodge,block,cut,ready,miss,broken]=commands[w.lang as keyof typeof commands]??commands.en
 const sound=duelAudio(w.audio)
 const ui=w.ui
 let prop:ReturnType<typeof shotgun>|undefined
 let stage:((state:DuelFrame,playhead:number)=>void)|undefined
 let cursor=0,lastAudio:number|undefined
 const objective=()=>room<17?number(room)+'    '+encounters[room][0]:usher+'   /   '+encounters[room][0]
 let arena:ReturnType<typeof negative>|undefined
 let score:ReturnType<typeof encore>|undefined
 let live=0,awarded=false,silenced=false
 let step:ReturnType<typeof duel>|undefined
 let bar:HTMLElement|undefined,css:HTMLStyleElement|undefined
 let input:Move|undefined,held=0,room=0,title=''
 const act=(move:Move)=>()=>{input=move}
 const left={label:'◀ '+dodge,run:act(-1)},right={label:dodge+' ▶',run:act(1)}
 const defend=[left,{label:block,run:act(0)},right]
 const punish=[left,{label:cut,run:act(0)},right]
 function enter(id:number,film:string,round:number,save:(n:number)=>void,render?:(state:DuelFrame,playhead:number)=>void){
  room=id;title=film;held=live=0;input=undefined;awarded=silenced=false
  if(ui&&!css){
   css=document.createElement('style');css.textContent=style;ui.append(css)
   bar=document.createElement('div');bar.className='cr-seals';bar.setAttribute('aria-hidden','true')
   ui.append(bar)
  }
  bar?.replaceChildren(...encounters[id][1].map(()=>document.createElement('i')))
  if(ui)ui.dataset.duel='intro'
  prop??=shotgun(w.scene,w.high)
  stage=render
  if(!render){
   arena??=negative(w.scene,w.high,w.cycle)
   arena.enter(id)
  }
  step=duel(id,round,w.mild,w.reduced,(event,pan,weapon)=>sound.cue(id,event,pan,w.mild,weapon),w.hurt,save,w.cycle)
  w.cinematic=true;w.actions=undefined;w.screening=undefined
  w.camera.zoom=1;w.camera.updateProjectionMatrix()
  w.say('',0)
  w.hud(objective(),film)
 }
 function tick(f:Frame){
  if(!step)return false
  const side=Math.abs(f.right)>.42?Math.sign(f.right):0
  const move=input??(f.pressed?0:Math.sign(f.pageTurns||0)||(side!==held?side:0)||undefined)
  held=side;input=undefined
  const state=step(f.mediaDt??f.dt,move as Move|undefined,f.skip)
  const {phase,round,revealed,fraction,expected,response,success,index,chain,extra}=state
  const bossKey=room===20?'usher:0':'cinema:'+room
  if(phase==='won'){
   if(!awarded&&(room<17||room===20)){awarded=true;w.victory?.(bossKey)}
   return true
  }
  if(!silenced&&(phase==='hush'||extra)){silenced=true;w.music('')}
  if(extra>live){
   score?.dispose()
   cursor=0;lastAudio=undefined
   live=extra
   score=w.audio&&encore(w.audio,'cinema',Math.min(room,17),extra-1)
   w.form?.(bossKey,extra-1)
  }
  score?.tick(phase==='death',w.cycle)
  const active=phase!=='intro'&&phase!=='death'&&phase!=='hush'&&phase!=='evolve'
  const open=phase==='open',wind=phase==='wind',attack=phase==='strike'
  const key=expected<0?'◀':expected>0?'▶':'◇'
  const cue=open?cut:wind?(expected?dodge:block):phase==='miss'?miss:phase==='intro'?title:
   phase==='cut'||phase==='death'||phase==='hush'?broken:phase==='evolve'?recital(bossKey,extra-1)||title:attack&&success?'✓':ready
  const form=extra?recital(bossKey,extra-1):''
  w.hud(form||objective(),wind?key+'  '+cue+'  '+(index+1)+'/'+chain:open?'◆  '+cue:phase==='evolve'?objective():cue)
  w.actions=active?(open?punish:defend):undefined
  if(ui&&bar){
   const data=ui.dataset
   const mode=active?'fight':phase==='evolve'?'intro':phase==='hush'?'death':phase
   if(data.duel!==mode)data.duel=mode
   const target=open?'2':wind?String(2+expected):''
   if(data.target!==target)data.target=target
   const locked=wind&&response===expected?'yes':''
   if(data.locked!==locked)data.locked=locked
   if(data.beat!==phase)data.beat=phase
   ui.style.setProperty('--window',String(wind||open?1-fraction:0))
   // Each new body has its own guard and a final counter. The original
   // seals are gone. Never expose a later form as an empty segment.
   const cells=extra?chain+1:revealed
   const spent=extra?(open?chain:index):round
   while(bar.children.length>cells)bar.lastElementChild!.remove()
   while(bar.children.length<cells)bar.append(document.createElement('i'))
   for(let i=0;i<cells;i++)bar.children[i].classList.toggle('cr-spent',i<spent)
  }
  if(stage){
   if(extra){
    const ctx=w.audio?.ctx
    const stamp=ctx?.state==='running'?ctx.currentTime:undefined
    if(stamp===undefined)cursor+=Math.max(0,Math.min(.1,f.mediaDt??f.dt))
    else if(lastAudio!==undefined)cursor+=Math.max(0,stamp-lastAudio)
    lastAudio=stamp
   }
   stage(state,cursor)
  }
  else arena?.frame(state,w.camera,w.reduced,w.mild)
  prop?.frame(w.camera,state,w.reduced,w.mild)
  return false
 }
 function pause(){input=undefined;held=0;lastAudio=undefined;sound.silence();score?.pause()}
 function leave(){
  if(!step)return
  score?.dispose();score=undefined
  stage=undefined;step=undefined;input=undefined;arena?.leave();prop?.hide()
  if(ui){
   delete ui.dataset.duel;delete ui.dataset.target;delete ui.dataset.locked;delete ui.dataset.beat
   ui.style.removeProperty('--window')
  }
  w.actions=undefined;w.cinematic=false
 }
 function dispose(){pause();leave();bar?.remove();css?.remove()}
 return {enter,tick,pause,leave,dispose,usher}
}
