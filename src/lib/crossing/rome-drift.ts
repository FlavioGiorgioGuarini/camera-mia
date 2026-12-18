import {sceneFetch} from './scene-fetch'
import {base} from '../base'
import type {CarId} from './rome-fleet'
import {standard,type Score} from './rome-overdrive'

// Eight bars of build, then 32 bars of driving at 120 BPM. Keep the 15 ms
// before the downbeat in the loop so the crossover cannot soften the kick.
const grid=Array.from({length:160},(_,i)=>i/2)
const intro={
 silhouette:0,macro:2,paint:3,orbit:4,rims:5,tailLights:6,popUp:7,
 doorOpen:8,enter:10,doorClose:12,dashboard:13,needles:14,
 ignition:15,acceleration:15.5,gameplay:16
}
export function scoreFor(id?:CarId):Score{
 if(id!=='dodge')return standard
 return {cues:intro,grid,loopStart:15.985,loopEnd:79.985,async read(signal){
  const response=await sceneFetch(base+'crossing/garage/hellcat.mp3',{signal})
  if(!response.ok)throw Error('Hellcat score unavailable')
  return response.arrayBuffer()
 }}
}
