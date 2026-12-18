export const chapters=[
 {key:'sea',load:()=>import('./sea')},
 {key:'forest',load:()=>import('./forest')},
 {key:'rome',load:()=>import('./rome')},
 {key:'cinema',load:()=>import('./cinema')},
 {key:'flight',load:()=>import('./flight')},
 {key:'ether',load:()=>import('./ether')},
 {key:'mars',load:()=>import('./mars')},
 {key:'return',load:()=>import('./return')},
 {key:'bari',load:()=>import('./bari')},
 {key:'theatre',load:()=>import('./petruzzelli')},
 {key:'tide',load:()=>import('./tide-10')},
 {key:'print',load:()=>import('./tide-11')},
 {key:'bindery',load:()=>import('./tide-12')},
 {key:'roofs',load:()=>import('./echo-13')},
 {key:'rail',load:()=>import('./echo-14')},
 {key:'choir',load:()=>import('./echo-15')},
 {key:'copy',load:()=>import('./filo-16')},
 {key:'thread',load:()=>import('./filo-17')}
] as const
export const chapterNumber=(id:number)=>String(id).padStart(2,'0')
export const chapterLinks=chapters.map((_,id)=>id?'#domain-'+id:'#domain')
// Keep both the unselected warning and the direct prologue link.
export const entryLinks=[...chapterLinks,'#domain-0']
export const slot='cm.crossing.1'
export const theatreId=chapters.findIndex(c=>c.key==='theatre')
export const journeySlot='cm.crossing.encore.1'
export const theatreSlot='cm.crossing.theatre.1'
export type Visit={chapter:number;data?:unknown;preview?:boolean}
export function readVisit(raw:string|null):Visit|undefined{
 try{
  const x=JSON.parse(raw||'null')
  if(Number.isInteger(x?.chapter)&&x.chapter>0&&x.chapter<chapters.length)
   return {chapter:x.chapter,data:x.data}
 }catch{}
}

// Direct theatre visits should survive a reload while another chapter is in
// progress. A free tour never replaces either checkpoint.
export function checkpointSlot(visit:Visit){
 if(!visit.preview)return slot
 if(visit.chapter>theatreId)return journeySlot
 if(visit.chapter===theatreId&&!(visit.data as {tour?:boolean}|undefined)?.tour)return theatreSlot
}
export function sideVisit(raw:string|null):Visit|undefined{
 const visit=readVisit(raw)
 const data=visit?.data as {tour?:boolean;v?:number}|null
 if(visit?.chapter===theatreId&&data?.v===1&&!data.tour)
  return {...visit,preview:true}
}
