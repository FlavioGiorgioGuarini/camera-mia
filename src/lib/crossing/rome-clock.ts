import type {Frame} from './api'

type Schedule=(offset:number)=>(()=>void)|undefined

/** Foreground seconds of a directed shot, independent of the physics budget.
 * A suspended context can stop before its statechange reaches the main thread. */
export function shotClock(ctx?:AudioContext){
 let time=0,origin:number|undefined,audioOrigin:number|undefined
 let active=false,score:Schedule|undefined,cancel:(()=>void)|undefined
 function resume(now:number){
  if(!active||origin!==undefined)return
  origin=now-time*1000
  audioOrigin=ctx?.state==='running'?ctx.currentTime-time:undefined
  cancel=score?.(time)
 }
 function pause(now:number){
  if(origin===undefined)return
  const stop=audioOrigin!==undefined&&ctx&&ctx.state!=='running'?ctx.currentTime-audioOrigin:Infinity
  time=Math.max(time,Math.min(stop,(now-origin)*.001))
  cancel?.();cancel=undefined;origin=audioOrigin=undefined
 }
 function finish(cut=false){
  if(cut)cancel?.()
  active=false;score=cancel=undefined;origin=audioOrigin=undefined
 }
 function start(f:Frame,schedule?:Schedule){
  finish(true)
  time=0;active=true;score=schedule
  resume(f.now??performance.now())
 }
 function read(f:Frame){
  if(origin!==undefined)time=f.now===undefined?time+(f.mediaDt??f.dt):Math.max(time,(f.now-origin)*.001)
  return time
 }
 return {start,read,pause,resume,finish}
}
