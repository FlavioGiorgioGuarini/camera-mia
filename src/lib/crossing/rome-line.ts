import {Vector3} from 'three'

type Route={pts:readonly Vector3[],lengths:readonly number[],size:number}

// Keep the surveyed metre marks for encounters, bells and checkpoints. Only
// the geometry between them changes. Match the pavement filter in rome-art.
export const laneExtent=1.81
export const speedCap=(cups=0)=>cups===3?600:cups===1||cups===2?320:240
export function rideLine({pts,lengths,size}:Route){
  const knots=pts.map((p,i)=>({p,s:lengths[i]}))
    .filter(({p},i)=>!i||i===pts.length-1||p.distanceTo(pts[i-1])>2)
  const slopes=knots.slice(1).map(({p,s},i)=>{
    const a=knots[i]
    return {x:(p.x-a.p.x)/(s-a.s),z:(p.z-a.p.z)/(s-a.s)}
  })
  const bends=slopes.slice(1).map((v,i)=>{
    const x=v.x-slopes[i].x,z=v.z-slopes[i].z,at=knots[i+1].s
    // Broad bends can start earlier. Keep the approach and finish fixed.
    const radius=Math.min(at,size-at,42,14/Math.sqrt(Math.hypot(x,z)))
    return {x,z,at,radius}
  })
  // Neighbouring turns share a similar span so a gentle exit never pulls
  // the bike across the kerb on the inside of a tight S bend.
  for(const a of bends)for(const b of bends)
    a.radius=Math.min(a.radius,b.radius+.12*Math.abs(a.at-b.at))

  function sample(s:number){
    const t=Math.max(0,Math.min(size,s))
    let vx=slopes[0].x,vz=slopes[0].z,ax=0,az=0
    let x=pts[0].x+t*vx,z=pts[0].z+t*vz
    // The polyline is a sum of ramps. Round each ramp by integrating the
    // compact kernel 15/16 (1-u²)² twice. Outside its span the ramp is exact.
    for(const b of bends){
      const d=t-b.at,r=b.radius
      if(d<=-r)continue
      let ramp=d,slope=1
      if(d<r){
        const u=d/r,q=u*u
        ramp=r*(.5*u+(5+q*(15+q*(q-5)))/32)
        slope=.5+u*(15+q*(3*q-10))/16
        const rate=15*(1-q)*(1-q)/(16*r)
        ax+=rate*b.x;az+=rate*b.z
      }
      x+=ramp*b.x;z+=ramp*b.z
      vx+=slope*b.x;vz+=slope*b.z
    }
    return {x,z,vx,vz,ax,az}
  }
  function point(s:number,side=0){
    const {x,z,vx,vz}=sample(s)
    const offset=side/Math.hypot(vx,vz)
    return new Vector3(x-vz*offset,0,z+vx*offset)
  }
  function heading(s:number,radius=0,side=0){
    if(radius>0){
      const a=point(s-radius,side),b=point(s+radius,side)
      return Math.atan2(a.x-b.x,a.z-b.z)
    }
    const {vx,vz}=sample(s)
    return Math.atan2(-vx,-vz)
  }

  // Bound lateral acceleration on the faster, outside lane. Work in m²/s²
  // so braking distance is linear and the final fractional metre is exact.
  // Both tables use the 240 km/h clock. At 600, reserve more of the extra
  // speed for straights. 23 / 2.5² keeps the tightest bends steerable.
  const n=Math.ceil(size),speed2=new Float64Array(n+1),overdrive2=new Float64Array(n+1)
  for(let i=n-1;i>=0;i--){
    const {vx,vz,ax,az}=sample(i)
    const speed=Math.hypot(vx,vz)
    const turn=Math.abs(vx*az-vz*ax)/(speed*speed)
    const lateral=turn*(speed+laneExtent*turn)
    // Ease off the brake over the last few metres, including at low FPS.
    const brake=Math.min(13,5+Math.max(0,size-i-1)*2)
    const stop=2*brake*Math.min(1,size-i)
    speed2[i]=Math.min((240/3.6)**2,9/lateral,speed2[i+1]+stop)
    overdrive2[i]=Math.min((240/3.6)**2,(23/2.5**2)/lateral,overdrive2[i+1]+stop)
  }
  // Limit the exit as well as the approach. This avoids an abrupt release
  // of the speed cap where curvature tends to zero after a bend.
  for(const table of [speed2,overdrive2])
    for(let i=1;i<n;i++)table[i]=Math.min(table[i],table[i-1]+2*10)
  function limitAt(s:number,cups=0){
    if(s>=size)return 0
    const table=cups===3?overdrive2:speed2
    const t=Math.max(0,s),i=Math.floor(t),u=(t-i)/Math.min(1,size-i)
    return Math.min(240,3.6*Math.sqrt(table[i]*(1-u)+table[i+1]*u))*(speedCap(cups)/240)
  }
  function advance(s:number,kph:number,dt:number,throttle:number,brake:number,mild:boolean,cups=0){
    const cap=speedCap(cups),scale=cap/240
    const cruise=(mild?116:154)*(cups===3?2:scale)
    const desired=(cruise+(cap-cruise)*throttle)*(1-brake)
    // Keep the original one-step response on the stock bike. Boosted
    // profiles sample every metre of the road, even at 20 Hz. Encounter
    // checks use the entire swept interval [s,metres] once per frame.
    const steps=cap===240?1:Math.max(1,Math.ceil(dt*cap/3.6))
    const h=dt/steps,rate=h*scale*scale
    let speed=kph,metres=s
    for(let i=0;i<steps;i++){
      const target=Math.min(limitAt(metres,cups),desired)
      const change=Math.max(-rate*(brake>.15?91:68),Math.min(target-speed,rate*(29+36*throttle)))
      speed=Math.max(0,Math.min(cap,speed+change))
      metres=Math.min(size,metres+h*speed/3.6)
      if(metres>=size&&cap>240){speed=0;break}
    }
    return {speed,metres}
  }

  // The straight-line boost stretches the speed envelope, not the route.
  // Spend less of the boost in hairpins and in the last braking zone.
  // The arcade clock slows at extreme speeds, limiting motion per rendered
  // frame. Still integrate every metre, including both ends of a bend.
  function garageLimit(s:number,cap:number){
    const road=limitAt(s,3)
    return road+(cap-600)*(road/600)**3
  }
  function garageStep(s:number,speed:number,dt:number,throttle:number,brake:number,mild:boolean,cap:number,tune:number){
    const cruise=mild?232:308
    const desired=(cruise+(cap-cruise)*throttle)*(1-brake)
    const boost=1+.22*tune
    const steps=Math.max(1,Math.ceil(dt*230))
    const h=dt/steps
    for(let i=0;i<steps;i++){
      const target=Math.min(desired,garageLimit(s,cap))
      const pull=(140+cap*.52*throttle)*boost
      const next=Math.max(0,Math.min(speed+h*pull,Math.max(target,speed-h*cap*1.52)))
      const rate=Math.min(1,828/Math.max(1,next))
      s=Math.min(size,s+h*next*rate/3.6)
      speed=Math.min(next,garageLimit(s,cap))
      if(s>=size)break
    }
    return {speed,metres:s}
  }
  // Test the whole parking bay against the inside lane. A car parallel to
  // a raw segment can block the smoothed line several metres before a bend.
  function parkingSpace(at:number,car:Vector3,yaw:number){
    const c=Math.cos(yaw),s=Math.sin(yaw)
    for(let i=-6;i<=6;i++){
      const q=point(at+i*.5,-laneExtent)
      if((q.x-car.x)*c-(q.z-car.z)*s<1.70)return false
    }
    return true
  }
  return {point,heading,limitAt,parkingSpace,advance,garageLimit,garageStep}
}
