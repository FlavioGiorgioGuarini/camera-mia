import * as T from 'three'
import type {CarId} from './rome-fleet'

// The race clock can run faster than the street. Measure signed travel in
// street metres, including the shorter arc on the inside of a bend.
export function wheelMotion(car:T.Group,id:CarId){
 const corners=['FL','FR','RL','RR'].map((tag,i)=>{
  const wheel=car.getObjectByName('Wheel'+tag)
  if(!wheel)throw Error('Missing '+id+' wheel '+tag)
  const {x,y,z}=wheel.position,caliper=car.getObjectByName('Brake'+tag)
  // Measured tyre radii in the GLBs. The SP3 rear hub is 6 mm higher
  // than the tread radius and the Dodge front pair differ in hub height.
  const radius=id==='ferrari'&&i>=2?.36201:id==='dodge'?.3624:y
  // The Diablo's unloaded GLB has a flatter longitudinal profile. Fit
  // its rolling envelope once on the driving rig, preserving hub height
  // and width. A frame-by-frame hub correction makes the suspension buzz.
  if(id==='diablo')wheel.scale.z=i<2?1.012:1.007
  return {wheel,x,z,caliper,radius,front:i<2,angle:0}
 })
 const wheelbase=corners[2].z-corners[0].z
 const counter=new T.Quaternion(),level=new T.Quaternion(),up=new T.Vector3(0,1,0)
 const spin=new T.Quaternion(),euler=new T.Euler()
 let prevX=0,prevZ=0,prevHeading=0,tracking=false

 function step(heading:number,yaw:number,bob:number){
  const {x,z}=car.position
  const delta=tracking?heading-prevHeading:0
  const turn=delta>Math.PI?delta-2*Math.PI:delta< -Math.PI?delta+2*Math.PI:delta
  const half=turn*.5,mid=heading-half
  const chord=tracking?(prevX-x)*Math.sin(mid)+(prevZ-z)*Math.cos(mid):0
  const metres=Math.abs(half)<1e-5?chord:chord*half/Math.sin(half)
  prevX=x;prevZ=z;prevHeading=heading;tracking=true

  // Keep the unsprung assemblies on the road while the body dives and
  // banks. Rotate the calipers with steering only, never with the rim.
  counter.copy(car.quaternion).invert().multiply(level.setFromAxisAngle(up,heading))
  const tangent=Math.tan(yaw)
  for(const a of corners){
   const {wheel,caliper}=a
   const steer=a.front?Math.atan2(tangent,1+tangent*a.x/wheelbase):0
   a.angle-=(metres+a.x*turn)/a.radius
   wheel.position.set(a.x,a.radius-bob,a.z).applyQuaternion(counter)
   wheel.quaternion.multiplyQuaternions(counter,spin.setFromEuler(euler.set(a.angle,steer,0,'YXZ')))
   if(caliper){
    caliper.position.copy(wheel.position)
    caliper.quaternion.multiplyQuaternions(counter,spin.setFromAxisAngle(up,steer))
   }
  }
 }
 // Discard the baseline on a cut or teleport, retaining the rim phase.
 return {step,reset(){tracking=false}}
}
