// Locomotion in the invented theatre, in metres. Advance the cycle by
// distance, not time, so braking, reverse playback and seeks stay in sync.
const {sin,cos,PI,sqrt,max}=Math
const stride=1.56, stance=.394
export function aisleLeg(){
 const pose={kneeY:0,kneeZ:0,ankleY:0,ankleZ:0,pitch:0,lift:0}
 return (distance:number,side:number,rise:number,travel:number,hip:number)=>{
  const cycles=distance/stride+(side<0?.5:0)
  const phase=cycles-Math.floor(cycles)
  const swing=max(0,(phase-stance)/(1-stance))
  const arc=sin(PI*swing)
  // During contact, subtract exactly the forward displacement of the
  // pelvis. A cubic recovers a full stride at zero endpoint velocity.
  const forward=stride*(stance*.5-phase+swing*swing*(3-2*swing))
  const lift=arc*arc*travel
  const y=.074+.16*lift,z=.296*(1-rise)+forward*travel
  const drop=hip-y,span=Math.hypot(drop,z)
  // Two equal segments. Solve the knee forward of the hip–ankle chord.
  // Relax the solution while the reader is still in the seat.
  const bend=sqrt(max(0,.451*.451-.25*span*span))/span
  pose.kneeY=.48+((hip+y)*.5+z*bend-.48)*rise
  pose.kneeZ=.34+(z*.5+drop*bend-.34)*rise
  pose.ankleY=y;pose.ankleZ=z
  // The toe extends 21 cm past the pivot. Its vertical fall cannot
  // exceed the 16 cm clearance produced by the swing envelope.
  pose.pitch=lift*(.28+.46*cos(PI*swing));pose.lift=lift
  return pose
 }
}

export function aisleWave(distance:number){
 return cos(2*PI*(distance/stride-stance*.5))
}
