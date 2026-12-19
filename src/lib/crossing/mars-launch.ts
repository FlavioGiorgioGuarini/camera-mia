import {MathUtils,type Group} from 'three'

// Exact integral of the visual speed curve, which tops out after ten
// checkpoints. Do not accumulate a different rounding bias at each FPS.
export function courseDistance(seconds:number,span:number){
 const accel=Math.min(seconds,10*span)
 return 18*seconds+5*accel*accel/span+100*(seconds-accel)
}

// Keep the witness above the path before reaching the hem of her dress.
// Driving past a stationary figure at road height put the camera inside it.
export function placeWitness(lady:Group,ride:boolean,travel:number,reduced:boolean){
 const distance=ride?Math.min(travel,16):0
 lady.visible=!ride||(!reduced&&distance<15)
 lady.position.y=9*MathUtils.smoothstep(distance,0,9)
 lady.position.z=-10+distance
}
