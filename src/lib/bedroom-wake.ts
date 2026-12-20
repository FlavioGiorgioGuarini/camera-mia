import {MathUtils,Vector3} from 'three'

const {smootherstep:ease}=MathUtils
export const wakeDuration=3.74

// Centres relative to the actual left pillow. Start clear of the seam,
// follow the duvet up into a sitting position and settle on the live desk.
// The caller owns the clock, so a hidden or unloaded room spends no frames.
export function bedroomWake(bed:Vector3){
 const pillow=bed.clone().add(new Vector3(-.662,.56,-.308))
 const quilt=bed.clone().add(new Vector3(.28,.225,-.16))
 const sitting=bed.clone().add(new Vector3(-.319,.916,-.208))
 const horizon=bed.clone().add(new Vector3(2.46,.937,.18))
 return (seconds:number,eye:Vector3,aim:Vector3,home:Vector3,look:Vector3)=>{
  const rise=ease(seconds,.54,2.95),settle=ease(seconds,1.88,wakeDuration)
  eye.lerpVectors(pillow,sitting,rise).lerp(home,settle)
  aim.lerpVectors(quilt,horizon,ease(seconds,.92,3.01)).lerp(look,settle)
  // One soft, asymmetric blink as the room comes into focus.
  return ease(seconds,0,.79)*(.61-.37*ease(seconds,.71,.96)+.76*ease(seconds,.96,1.71))
 }
}
