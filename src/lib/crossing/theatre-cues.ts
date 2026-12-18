import {duration,type Phase} from './theatre-state.ts'

type Speaker='flavio'|'violinist'|'maskLeft'|'maskRight'|'stalls'
type Part='alarm'|'incident'|'resolve'
// In libretto order, independent of the language of the speaker labels.
const script:[Part,number,Speaker][]=[
 ['alarm',0,'flavio'],
 ['alarm',9.5,'violinist'],
 ['alarm',13.5,'maskLeft'],
 ['alarm',24,'maskRight'],
 ['alarm',33,'maskLeft'],
 ['incident',0,'stalls'],
 ['incident',14.2,'flavio'],
 ['incident',20,'maskRight'],
 ['incident',28,'violinist'],
 ['resolve',.18,'flavio']
]

export function theatreCues(takes?:Record<string,[number,number]>){
 const cues=script.map(([phase,start,speaker],i)=>{
  const key='theatre.'+String(i+1).padStart(2,'0')
  const next=script[i+1]
  // The spectator calls out before she rises. Leave the following run to
  // the threshold and the disappearing programmes free of dialogue.
  const end=speaker==='stalls'?2.4:next?.[0]===phase?next[1]:duration[phase]!/1000
  const length=takes?.[key]?.[1]??0
  const pace=Math.max(1,(length+.23)/(end-start))
  const voiceEnd=length?start+length/pace:end-.12
  return {phase,start,end,speaker,key,pace,voiceEnd}
 })
 return (phase:Phase,age:number)=>cues.find(c=>c.phase===phase&&age>=c.start&&age<c.end)
}
export type TheatreCue=NonNullable<ReturnType<ReturnType<typeof theatreCues>>>

// Keep the jaw and mask light still during the tail of a short recording.
// Position and cadence are reconstructed on seek from the same clock as audio.
export function articulation(cue:TheatreCue,age:number){
 const t=(age-cue.start)*cue.pace,left=(cue.voiceEnd-age)*cue.pace
 const envelope=Math.max(0,Math.min(1,t/.09,left/.12))
 return envelope*(.16+.56*Math.sin(t*13)**2+.28*Math.sin(t*21+.73)**2)
}

// The reverse shot faces the centre aisle from the stage.
export const flavioMark={x:0,y:1.707,z:0}
