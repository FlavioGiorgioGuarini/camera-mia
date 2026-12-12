import {controls,gameContext,levels,strike,update} from './audio'
import {duration,defaultPattern} from './groove'

export const kit={
 levels, rows:[.67,.72,.55,.72,.67,.67,.56,.81],
 steps:new Set<number>(),column:-1,tempo:96,tone:.46,swing:.08,
 velocity:Array<number>(64).fill(0)
}
export function adjust(input:boolean,index:number,v:number){
 v=Math.min(1,Math.max(0,v))
 if(input){
  if(index===4)controls.gain=v
  levels[index]=v;update()
 }else kit.rows[index]=v
}
function light(n:number){kit.velocity[n-1]=1}
export function playPad(n:number){
 if(!Number.isInteger(n)||n<1||n>64)return
 light(n);strike(n,kit.tone,kit.rows[(n-1)>>3])
 window.dispatchEvent(new CustomEvent('cm:pad',{detail:n}))
}
export function decay(dt:number){
 const rate=Math.exp(-dt*12)
 for(let i=0;i<64;i++)kit.velocity[i]=kit.velocity[i]<.006?0:kit.velocity[i]*rate
}
// Schedule the notes on the sample clock, even when a frame is late.
export function sequencerClock(onStep:()=>void){
 let timer=0,column=0,next=0
 const ctx=gameContext()
 const markers=new Set<number>(),queue=new Set<NonNullable<ReturnType<typeof strike>>>()
 function stop(){
  clearInterval(timer)
  markers.forEach(id=>clearTimeout(id));markers.clear()
  queue.forEach(source=>source.release());queue.clear()
  kit.column=-1;onStep()
 }
 function pump(){
  const now=ctx.currentTime
  if(next<now-.04)next=now+.01
  while(next<now+.072){
   const step=column,notes:number[]=[]
   for(let row=0;row<8;row++){
    const n=row*8+step+1
    if(!kit.steps.has(n))continue
    notes.push(n)
    const source=strike(n,kit.tone,kit.rows[row],next)
    if(source){queue.add(source);source.addEventListener('ended',()=>queue.delete(source))}
   }
   const id=window.setTimeout(()=>{
    markers.delete(id);kit.column=step;notes.forEach(light);onStep()
   },Math.max(0,(next-ctx.currentTime)*1000))
   markers.add(id)
   next+=duration(step,kit.tempo,kit.swing)
   column=(step+1)%8
  }
 }
 function resume(){
  if(document.hidden){stop();return}
  next=ctx.currentTime+.035;timer=window.setInterval(pump,22);pump()
 }
 if(!kit.steps.size)defaultPattern.forEach(n=>kit.steps.add(n))
 document.addEventListener('visibilitychange',resume);resume()
 return ()=>{document.removeEventListener('visibilitychange',resume);stop()}
}
