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
 {key:'theatre',load:()=>import('./petruzzelli')}
] as const
export const chapterNumber=(id:number)=>String(id).padStart(2,'0')
export const chapterLinks=chapters.map((_,id)=>id?'#domain-'+id:'#domain')
// Keep both the unselected warning and the direct prologue link.
export const entryLinks=[...chapterLinks,'#domain-0']
export const slot='cm.crossing.1'
export const theatreId=chapters.findIndex(c=>c.key==='theatre')
export const theatreSlot='cm.crossing.theatre.1'
export type Visit={chapter:number;data?:unknown;preview?:boolean;cycle?:number;journey?:string}
export const plusSlot='cm.crossing.plus.1'
export const cycleOf=(n:unknown)=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=1?n:0
export function readVisit(raw:string|null):Visit|undefined{
 try{
  const x=JSON.parse(raw||'null')
  if(Number.isInteger(x?.chapter)&&x.chapter>=0&&x.chapter<chapters.length)
   return {chapter:x.chapter,data:x.data,...(cycleOf(x.cycle)?{cycle:cycleOf(x.cycle)}:{})}
 }catch{}
}

// Direct theatre visits should survive a reload while another chapter is in
// progress. A free tour never replaces either checkpoint.
export function checkpointSlot(visit:Visit){
 if(!Number.isInteger(visit.chapter)||visit.chapter<0||visit.chapter>=chapters.length)return
 if(!visit.preview)return cycleOf(visit.cycle)?plusSlot:slot
 if(visit.chapter===theatreId&&!(visit.data as {tour?:boolean}|undefined)?.tour)return theatreSlot
}
export function sideVisit(raw:string|null):Visit|undefined{
 const visit=readVisit(raw)
 const data=visit?.data as {tour?:boolean;v?:number}|null
 if(visit?.chapter===theatreId&&data?.v===1&&!data.tour)
  return {...visit,preview:true}
}
