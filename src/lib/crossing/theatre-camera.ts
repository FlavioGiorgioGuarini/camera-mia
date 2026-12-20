import type {World} from './api'
import {fragments,montageIndex,montagePosition,seats,seatX} from './theatre-map.ts'
import type {Phase} from './theatre-state.ts'
import {flavioMark,theatreCues} from './theatre-cues.ts'
import {contacts,reverseShot,rewindEnd} from './theatre-portal.ts'
import {pianoX,pianoZ,pit} from './theatre-instruments.ts'
import {lidCue,quarter} from './theatre-score.ts'

const cueAt=theatreCues()
const blend=(t:number,a:number,b:number)=>{
 const f=Math.min(1,Math.max(0,(t-a)/(b-a)))
 return f*f*(3-2*f)
}
export function theatreCamera(w:World,phase:Phase,t:number,cue=cueAt(phase,t)){
 const lens=w.camera,wide=Math.max(1,Math.min(1.7,.91/lens.aspect))
 const still=w.reduced
 function shot(x:number,y:number,z:number,tx:number,ty:number,tz:number){
  lens.position.set(x,y,z);lens.lookAt(tx,ty,tz)
 }
 const detail=(x:number,y:number,z:number,distance:number)=>shot(x+.08,y+.05,z+distance*wide,x,y,z)
 const hall=()=>shot(0,1.9,5,0,4,-14)
 const lid=()=>shot(-3.04,2.89,-12.63,-3.23,2.77,-14.81)
 // Reduced motion holds each portrait still and retains the speaker cuts.
 if(cue){
  const u=still?.5:blend(t,cue.start,cue.end)
  const distance=(.74-.12*u)*Math.sqrt(wide)
  switch(cue.speaker){
   case 'flavio':{
    const {x,y,z}=flavioMark
    const offset=phase==='incident'?-.17:phase==='resolve'?.08:.18
    const short=1-blend(globalThis.innerHeight||740,380,660)
    const hands=phase==='incident'||phase==='alarm'
    // On very tall displays the opening fingers are much closer to the
    // camera than the face. Keep both hands clear of the vertical edges.
    const room=hands?.16+.08*(wide-1)+.19*(1-blend(lens.aspect,.32,.45)):0
    return shot(x+offset,y-.06,z-distance-room,x,y-.11-.058*short-(hands?.064:0),z)
   }
   case 'stalls':{
    const x=-seatX(0),z=seats[0].z
    return shot(x+.19,1.26,z-distance,x,1.19,z)
   }
   case 'violinist':{
    // On wide screens frame the bridge above the caption band. Move to
    // the other side of the bow in the reverse shot, leaving the piano clear.
    const landscape=blend(lens.aspect,1,1.8)
    const x=phase==='alarm'?-1.035:-1.31
    return shot(x,2.39,-14.94+distance+.42+.29*landscape,-1.22,2.218-.082*landscape,-14.94)
   }
   case 'maskLeft':case 'maskRight':{
    // Keep the glove above the dialogue on wide displays, without
    // moving the lens away from the character's line of sight.
    const x=cue.speaker==='maskLeft'?-3.2:3.2
    const short=1-blend(globalThis.innerHeight||740,410,680)
    const tilt=(.113+.15*short)*blend(lens.aspect,.78,1.32)
    return shot(x+.08,2.84,-13.27+1.03*wide,x,2.79-tilt,-13.27)
   }
  }
 }
 switch(phase){
  case 'arrival':{
   const u=still?.23:blend(t,0,4.2)
   shot(-13.43*(1-u),5.35-3.71*u,52.59-17.99*u,0,6.45-4.58*u,31)
   break
  }
  case 'prologue':{
   if(t<2.1)detail(0,2.4-.31*blend(t,.35,1.95),-13.38,1.12)
   else if(t<3.25&&!still)detail(-3.2,2.9,-13.27,.55)
   else if(t<4.64||still)detail(0,2.36,-13.28,.88)
   else detail(0,1.55,32.13,.53)
   break
  }
  case 'seat':{
   if(t<1.3&&!still){shot(.58,1.34,-1.9,1.54,1.04,-1.31);break}
   const drop=still?1:blend(t,1.3,2.19)
   shot(1.54,1.65-.42*drop,1,0,2.5,-14)
   break
  }
  case 'concert':
   if(still||t<4*quarter){
    // Cut from the seat to the aisle on the downbeat. Keep both files of
    // readers below the orchestra, even with the narrowest phone lens.
    const advance=still?.5:blend(t,0,4*quarter)
    shot(0,2.43-.52*advance,2.84-1.6*advance,0,1.63+.18*advance,-14)
   }
   else if(t<8*quarter)shot(2.94,2.32,-12.9-.3*blend(t,4*quarter,8*quarter),2.05,2.24,-14.8)
   else if(t<12*quarter)shot(-.36,3.54,-12.2,0,2.61,-16.1)
   else if(t<15*quarter){
    // Three beats at the entry of the first violins. Leave lead room
    // for the hand on the return stroke, especially on narrow phones.
    const advance=blend(t,12*quarter,15*quarter),frame=Math.max(1,.82/lens.aspect)
    shot(-1.135+(.575-.054*advance)*frame,2.38+.485*frame,
     -14.73+(.54-.048*advance)*frame,-1.135,2.38,-14.73)
   }
   else if(t<16*quarter){
    // See the second finger from the scroll side until the change to C sharp.
    const back=(1+.09*blend(t,15*quarter,16*quarter))*Math.sqrt(wide)
    shot(-1.135-.96*back,2.38+.31*back,-14.73+.92*back,-1.135,2.38,-14.73)
   }
   else if(t<lidCue){
    // Follow the change of register on the last bar, then cut to the
    // reflection. Dolly clear of the pianist's head and the raised lid.
    const across=blend(t,16*quarter,lidCue)
    const reach=Math.max(1,.33*lens.zoom/(Math.tan(lens.fov*Math.PI/360)*lens.aspect))
    const z=pianoZ-.088+.062*across
    shot(pianoX+.14,pit+.79+.43*reach,z+.31*reach,pianoX+.04,pit+.79,z)
   }
   else lid()
   break
  case 'stand':lid();break
  case 'incident':{
   // Preserve the story cuts with reduced motion. A single fixed view
   // of the gate would leave all ten survivors behind the camera.
   const narrow=1-blend(lens.aspect,.4,1)
   if(t<reverseShot){
    // Follow the last pair from behind, braking before the first crossing.
    const advance=still?.76:blend(t,2.4,contacts[1])
    shot(0,3.2-.48*advance,-3.35+(7.65-.55*narrow)*advance,0,1.05,6.45+1.69*advance)
   }else if(t<rewindEnd){
    // Look down the two files from above the portal. Let the empty
    // chairs enter the frame before the close-up of the two programmes.
    const rewind=still?0:blend(t,reverseShot,rewindEnd-.9)
    shot(0,4.62-.39*rewind,7.88-(4.36-2.02*narrow)*rewind,0,1,still?1.65:3-6.12*rewind)
   }else{
    const away=still?.5:blend(t,rewindEnd,14.2)
    shot(.19,1.46,6.42-.41*away,0,.16+.34*away,8.15)
   }
   break
  }
  case 'montage':{
   // A held frame must keep its own camera side for its entire duration.
   const i=montageIndex(t,still),p=fragments[i]
   const slide=still?0:.19*Math.sin(Math.PI*(montagePosition(t)%1-.5))
   const dir=Math.abs(p.x)>11?Math.sign(p.x):0
   const reverse=i===0||i===8||i===13||i===18
   const distance=Math.max(1.65,.462*lens.zoom/(Math.tan(lens.fov*Math.PI/360)*lens.aspect))
   shot(p.x+(dir?-dir*distance:slide),p.y+1.26,p.z+(dir?slide:reverse?-distance:distance),p.x,p.y+1.14,p.z)
   break
  }
  case 'resolve':detail(0,2,-13.38,.93);break
  case 'won':hall();break
  case 'lost':shot(0,1.65,5,0,1.31,9);break
 }
}
