// Node/Playwright only. No imports from src or public point to this file.
import {journal,beginJourney,park,advance,bosses,encounterEvent,remember,resumeJourney} from '../src/lib/crossing/journey.ts'
export const theatreWin={v:1,phase:'won',wardens:8,found:Array.from({length:23},(_,i)=>i+1)}
export function clearBoss(v,key){
 if(v.cycle)for(let form=0;form<3;form++)encounterEvent(v,key,form)
 encounterEvent(v,key)
}
export function clearChapter(v,secret=false){
 if(secret&&v.cycle&&v.chapter===0){remember(v,'mirror');clearBoss(v,'fishing:0')}
 for(const id of bosses[v.chapter]??[])clearBoss(v,id)
 if(v.chapter===9)v.data=theatreWin
 const result=advance(v,60,[],v.cycle%2?'jade':'amber')
 if(!result)throw Error('Rejected '+v.cycle+' / '+v.chapter)
 return result
}
export function fixture(cycle,chapter,data,completed=[],secret=false){
 if(!Number.isSafeInteger(cycle)||cycle<0||!Number.isInteger(chapter)||chapter<0||chapter>9)throw RangeError()
 const original=globalThis.localStorage
 const store={}
 try{
  globalThis.localStorage={getItem:k=>store[k]??null,setItem:(k,v)=>store[k]=v}
  let v=beginJourney(false,[])
  while(v.cycle<cycle||v.chapter!==chapter){
   const r=clearChapter(v,secret)
   v=r.ending?beginJourney(true,[],r.id):resumeJourney()
  }
  for(const key of completed)clearBoss(v,key)
  park({...v,data},0)
  return {[journal]:store[journal],[journal+'.backup']:store[journal+'.backup']}
 }finally{globalThis.localStorage=original}
}
