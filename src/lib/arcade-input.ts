import type {gamepad} from './crossing/gamepad'

type Frame=NonNullable<ReturnType<ReturnType<typeof gamepad>['read']>>
type Handler=(input:Frame|'release'|'disconnect')=>boolean

// The studio owns the only controller poll. An open game can claim the input
// before ordinary dialog navigation without loading arcade code on startup.
const handlers=new WeakMap<HTMLDialogElement,Handler>()

export function bindArcadeInput(panel:HTMLDialogElement,signal:AbortSignal,handler:Handler){
 if(signal.aborted)return
 handlers.set(panel,handler)
 signal.addEventListener('abort',()=>{
  if(handlers.get(panel)===handler)handlers.delete(panel)
 },{once:true})
}

export function arcadeInput(panel:HTMLDialogElement,input:Parameters<Handler>[0]){
 return handlers.get(panel)?.(input)??false
}
