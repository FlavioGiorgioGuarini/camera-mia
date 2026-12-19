import type {gamepad} from './crossing/gamepad'

type Frame=NonNullable<ReturnType<ReturnType<typeof gamepad>['read']>>
type Labels=ReturnType<ReturnType<typeof gamepad>['labels']>
type Handle=(frame:Frame|undefined,seconds:number,labels?:Labels)=>boolean

// Only one instrument dialog can be open. The studio owns polling and the
// input guard, so this route adds no timers and loads no 3D or audio code.
let route:{panel:HTMLDialogElement,handle:Handle,active:boolean}|undefined
export function bindKeysInput(panel:HTMLDialogElement,signal:AbortSignal,handle:Handle){
 if(signal.aborted)return
 keysInput()
 const current=route={panel,handle,active:false}
 signal.addEventListener('abort',()=>{
  if(route!==current)return
  keysInput()
  route=undefined
 },{once:true})
}

export function keysInput(panel?:HTMLDialogElement,frame?:Frame,seconds=0,labels?:Labels){
 if(!route)return false
 if(!frame||panel!==route.panel){
  if(route.active)route.handle(undefined,0)
  route.active=false
  return false
 }
 route.active=true
 return route.handle(frame,seconds,labels)
}
