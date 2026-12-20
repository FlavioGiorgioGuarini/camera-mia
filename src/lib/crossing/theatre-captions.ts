import cuts from './theatre-captions.json' with {type:'json'}
import type {TheatreCue} from './theatre-cues'
import type {World} from './api'

// Each pair is a source offset and a thousandth of the spoken take.
// The five on-device voices use the same normalized clock if the Italian
// recording takes over. A restored shot goes straight to its current phrase.
export function theatreCaptions(w:Pick<World,'line'|'say'|'lang'>,lines:string[]){
 const timing=cuts[w.lang as keyof typeof cuts]??cuts.en
 let active='',page=-1
 function clear(){active='';page=-1;w.line('',0)}
 function speak(cue:TheatreCue|undefined,age:number){
  if(!cue){if(active)clear();return}
  const index=Number(cue.key.slice(8))-1,marks=timing[index]
  const at=(age-cue.start)/(cue.voiceEnd-cue.start)*1000
  let i=0
  while(i<marks.length&&at>=marks[i+1])i+=2
  const start=active!==cue.key
  if(!start&&page===i)return
  page=i;active=cue.key
  const line=lines[index],split=line.indexOf(' · ')+3
  const prefix=line.slice(0,split),words=line.slice(split)
  const phrase=prefix+words.slice(i?marks[i-2]:0,marks[i]).trim()
  const seconds=Math.max(.12,(cue.end-age)*cue.pace-.12)
  if(start){
   const seek=(age-cue.start)*cue.pace
   w.line(cue.key,seconds,seek>.18?seek:0,phrase)
  }else w.say(phrase,seconds,cue.key)
 }
 return {clear,speak}
}
