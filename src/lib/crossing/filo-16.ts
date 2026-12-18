import type {Factory} from './api'
import {chamber} from './filo-room'
import {libretto} from './filo-copy'
import {instruments} from './filo-score'
import {beatLength,echo,familiar,leaveTrace,restore16} from './filo-memory'

type Phase='ready'|'listen'|'pick'|'copy'|'return'|'done'
export const create:Factory=(w,raw)=>{
 const book=libretto(w.lang),room=chamber(w,false),sound=instruments(w.audio)
 const state=restore16(raw,familiar()),take=state.trace
 const arrows=['←','→']
 let phase:Phase='ready',age=0,attempt=0,event=-1,active=-1,pulse=0,next=0,input=-1
 let order=echo(take,state.stage,0)
 let serial=0,portalUntil=0
 function enter(value:Phase){
  phase=value;age=0;event=-1;input=-1;room.select()
  room.gaze.signal=value==='pick'?++serial:-1
  if(value==='ready'||value==='listen')order=echo(take,state.stage,attempt)
  if(value==='return'){
   next=.48;leaveTrace(take)
   portalUntil=Math.max(3.55,(w.audio?.takeLength?.('filo.portal')??0)+.18)
   // The existing HUD already displays the same line, including on mobile.
   w.line?.('filo.portal',0);w.say?.('',0)
  }
  const labels=value==='ready'?[book.cue]:value==='pick'?[...arrows,book.repeat]:[]
  const choices=labels.map((label,i)=>({label,run(){
   if(w.actions===choices&&input<0)input=i
  }}))
  w.actions=choices.length?choices:undefined
 }
 enter('ready')
 const cue=(side:number,key:number)=>{
  pulse=1;active=side
  sound.strike(key,side===0?-.69:.69)
 }
 return {
  tick(f){
   const {dt}=f
   age+=dt;pulse=Math.max(0,pulse-2.95*dt)
   const key=input>=0?input:f.pressed?room.select():-1
   input=-1
   let line=book.watch,ghost=0,gate=.15
   const note=order.note
   if(phase!=='return')sound.bed(dt,take.tempo,16)
   if(phase==='ready'){
    if(f.pressed||key===0)enter('listen')
   }else if(phase==='listen'){
    const n=age>=order.after?2:age>=order.beat?1:age>=order.before?0:-1
    if(n>event){
     event=n
     if(n===1){w.sound('click');pulse=1;active=-1}
     else cue(n===0?1-order.real:order.real,note)
    }
    const now=[arrows[1-order.real],book.gesture,arrows[order.real]]
    if(n>=0)line=now[n]
    if(n===1)gate=.54
    if(age>=order.ask)enter('pick')
   }else if(phase==='pick'){
    line=book.which
    if(key===2)enter('listen')
    else if(key===order.real){
     cue(key,note)
     // Quantise the response into the phrasing of the portal. There is no
     // reaction-time cutoff and a slow answer never loses a note.
     take.delays[state.stage]=Math.round(Math.min(900,take.delays[state.stage]+Math.min(2,age)*76))
     if(++state.stage===4)enter('return')
     else {
      w.checkpoint({stage:state.stage,trace:{...take,notes:[...take.notes],delays:[...take.delays]}})
      attempt=0;enter('ready')
     }
    }else if(key===0||key===1){
     w.sound('growl',key===0?-.5:.5)
     attempt++;enter('copy')
    }
   }else if(phase==='copy'){
    line=book.copy
    ghost=w.reduced||w.mild?.73:Math.sin(Math.PI*Math.min(1,age/1.76))
    if(age>1.76)enter('ready')
   }else if(phase==='return'){
    gate=Math.min(1,.17+age*.64)
    line=book.portal
    if(age>=next){
     if(event<3){
      event++
      cue(event%2,take.notes[event]);next+=beatLength(take,event)
     }else if(age>Math.max(portalUntil,next+.8)){
      enter('done');w.done()
     }
    }
   }
   const id=phase==='return'?take.notes[Math.max(0,Math.min(event,3))]:order.note
   w.hud(book.room+'   ·   '+Math.min(4,state.stage+1)+'/4',book.notes[id]+'   /   '+line)
   room.frame(f.time,id,active,pulse,gate,ghost,false,phase==='listen'?age:-1)
  },
  pause:sound.hush,
  dispose(){sound.hush();room.dispose()}
 }
}
