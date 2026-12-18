import * as T from 'three'

type Joint={arm:T.Bone;elbow:T.Bone;hand:T.Bone;s:number}
// The target is expressed in the moving panel's coordinates. Solve in the
// performer's bind space, including non-uniform scale during the Martian reveal.
export function consoleReach({arm,elbow,hand,s}:Joint,panel:T.Group){
 const proximal=elbow.position.clone().normalize(),distal=hand.position.clone().normalize()
 const a=elbow.position.length(),b=hand.position.length()
 const upper=new T.Quaternion(),lower=new T.Quaternion()
 const axis=new T.Vector3(),pole=new T.Vector3(),hinge=new T.Vector3()
 const grip=new T.Vector3(),projection=new T.Vector3()
 return (x:number,y:number,z:number,weight:number)=>{
  if(weight<=0)return
  panel.localToWorld(grip.set(x,y,z))
  arm.parent!.worldToLocal(grip).sub(arm.position)
  const length=T.MathUtils.clamp(grip.length(),Math.abs(a-b)+.02,a+b-.004)
  if(grip.lengthSq()<1e-8)return
  axis.copy(grip).normalize()
  const run=(a*a-b*b+length*length)/(2*length)
  pole.set(s*.79,-.67,-.41)
  pole.addScaledVector(axis,-pole.dot(axis))
  if(pole.lengthSq()<.0001)pole.set(0,0,1).cross(axis)
  hinge.copy(axis).multiplyScalar(run).addScaledVector(pole.normalize(),Math.sqrt(Math.max(0,a*a-run*run)))
  projection.copy(axis).multiplyScalar(length).sub(hinge).normalize()
  upper.setFromUnitVectors(proximal,hinge.normalize())
  lower.setFromUnitVectors(distal,projection)
  arm.quaternion.slerp(upper,weight)
  elbow.quaternion.slerp(lower.premultiply(upper.invert()),weight)
 }
}
