// Nothing is scheduled outside the lifetime of the scene. Gameplay advances
// its own iterator, so pause, context loss and cancellation also pause work.
export function portion(steps:Generator<void,void>,milliseconds:number,now=()=>performance.now()){
 const stop=now()+milliseconds
 do{
  if(steps.next().done)return true
 }while(now()<stop)
 return false
}

// During the loading screen there is no gameplay clock. Give the browser a
// task boundary for painting and exit/restore events, including in WebKit.
export async function prepare(steps:Generator<void,void>,current:()=>boolean){
 while(current()){
  if(portion(steps,5))return current()
  await new Promise<void>(resolve=>setTimeout(resolve,1))
 }
 steps.return(undefined)
 return false
}
