import {MathUtils,type Group} from 'three'

// Keep the witness above the path before reaching the hem of her dress.
// Driving past a stationary figure at road height put the camera inside it.
export function placeWitness(lady:Group,ride:boolean,travel:number,reduced:boolean){
 const distance=ride?Math.min(travel,16):0
 lady.visible=!ride||(!reduced&&distance<15)
 lady.position.y=9*MathUtils.smoothstep(distance,0,9)
 lady.position.z=-10+distance
}
