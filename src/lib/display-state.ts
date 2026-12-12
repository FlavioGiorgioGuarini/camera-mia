// Only bundled names and numeric UI state cross from the desktop to the LCDs.
// No HTML, visitors' input, queries or console contents are mirrored here.
export const apps=['files','gate','web','player','photos','set'] as const
export type App=typeof apps[number]
export type ScreenFrame={
 id:App
 title:string
 side:0|1
 x:number;y:number
}
export type Layout={
 windows:ScreenFrame[]
 theme:number
 contrast:boolean
 stage:number
 slide:number
 page:string
 file:string
}
export let layout:Layout|undefined
export function publishLayout(s:Layout){layout=s}
