// Give the Finder and its input handlers a turn between expensive model
// groups. Do not rely on animation frames, which stop in a background tab.
export function assemblyBreak(){
 let from=performance.now()
 const browser=globalThis as typeof globalThis & {scheduler?:{yield?:()=>Promise<void>}}
 return async()=>{
  if(performance.now()-from<10)return
  if(browser.scheduler?.yield)await browser.scheduler.yield()
  else await new Promise<void>(resume=>setTimeout(resume,0))
  from=performance.now()
 }
}
