import type {Factory} from './api'
import {chamber} from './filo-room'
import {instruments} from './filo-score'
import {libretto} from './filo-copy'
import {beatLength,lastTrace,phrases,publish,restore17,suite,type ReturnMemory} from './filo-memory'

type Phase='teach'|'play'|'retry'|'choice'|'concert'|'cadence'|'tail'|'done'
export const create:Factory=(w,raw)=>{
 const book=libretto(w.lang),room=chamber(w,true),sound=instruments(w.audio)
 const state=restore17(raw,lastTrace()),take=state.trace,score=phrases(take),music=suite(take)
 const glyph=['▥','⠿','◊','≋']
 const controls=book.notes.map((name,i)=>glyph[i]+' '+name)
 let phase:Phase='teach',age=0,index=0,next=.42,active=-1,pulse=0,input=-1,errors=0,serial=0
 let ending:ReturnMemory['ending']='solo'
 function enter(value:Phase){
  phase=value;input=-1;age=0;index=0;next=.42
  room.select()
  room.gaze.signal=value==='play'||value==='cadence'?++serial:-1
  const labels=value==='choice'?[book.solo,book.choir]:
   value==='play'?[...controls,book.again]:value==='cadence'?controls:[]
  const choices=labels.map((label,i)=>({label,run(){
   if(w.actions===choices&&input<0)input=i
  }}))
  w.actions=choices.length?choices:undefined
 }
 function play(id:number){
  active=id;pulse=1
  sound.strike(id,(id-1.5)*.24,ending==='choir')
 }
 enter(state.stage===3?'choice':'teach')
 return {
  tick(f){
   const {dt}=f
   age+=dt;pulse=Math.max(0,pulse-dt*2.7)
   const hit=input>=0?input:f.pressed?room.select():-1
   input=-1
   const phrase=score[state.stage]??music
   const live=phase==='concert'||phase==='cadence'||phase==='tail'
   const progress=phase==='choice'||live?'':('   ·   '+(state.stage+1)+'/3')
   let line='',gate=live?.82:.25+.12*state.stage
   if(!live)sound.bed(dt,take.tempo,17)
   if(phase==='teach'){
    if(age>=next){
     if(index<phrase.length){
      play(phrase[index]);next+=beatLength(take,index++)
     }else enter('play')
    }
    line=book.listen+(active>=0&&index>0?'   '+controls[active]:'')
   }else if(phase==='play'){
    const prompt=phrase.map((n,i)=>i<index?glyph[n]:i===index&&errors>=2?'['+glyph[n]+']':'·').join('   ')
    line=book.play+'   '+prompt
    if(hit===4)enter('teach')
    else if(hit>=0&&hit<4){
     play(hit)
     if(hit!==phrase[index]){
      errors++;enter('retry')
     }else if(++index===phrase.length){
      state.stage++;errors=0
      w.checkpoint({stage:state.stage,trace:take})
      enter(state.stage===3?'choice':'teach')
     }
    }
   }else if(phase==='retry'){
    line=book.retry
    if(age>=1.12)enter('teach')
   }else if(phase==='choice'){
    line=book.who
    if(hit===0||hit===1){
     ending=hit===1?'choir':'solo'
     sound.hush();enter('concert')
     // The concert and tail both display this response. Only play it once.
     w.line?.(ending==='choir'?'filo.together':'filo.alone',0);w.say?.('',0)
    }
   }else if(phase==='concert'){
    line=ending==='choir'?book.together:book.alone
    if(age>=next){
     if(index<music.length-1){
      play(music[index]);next+=beatLength(take,index++)
     }else enter('cadence')
    }
   }else if(phase==='cadence'){
    const last=music[music.length-1]
    line=book.follow+'   '+controls[last]
    active=last;pulse=.64
    if(hit===last){
     play(last);enter('tail')
    }else if(hit>=0&&hit<4)sound.strike(hit,(hit-1.5)*.24)
   }else if(phase==='tail'){
    line=book.tail+'   ·   '+(ending==='choir'?book.together:book.alone)
    gate=.82+.18*Math.min(age,1)
    if(age>=2.95){
     enter('done')
     publish({...take,ending})
     w.done()
    }
   }
   w.hud(book.thread+progress,line)
   room.frame(f.time,active,active,pulse,gate,0,ending==='choir')
  },
  pause:sound.hush,
  dispose(){sound.hush();room.dispose()}
 }
}
