import * as T from 'three'
import type {World,Frame} from './api'
import type {unwired} from './unwired'

// Keep the camera on the ladder. Move the actual skinned head into the
// player's field of view, compensating for the changing neck and jaw pose.
export function timeStop(w:World,actor:ReturnType<typeof unwired>,light:T.PointLight){
 const body=actor.body,c=w.camera,skull=body.getObjectByName('skull')!
 const home=new T.Vector3(),eye=new T.Vector3(),approach=new T.Vector3()
 const lamp=new T.Vector3(),tint=new T.Color(),cold=new T.Color(0xaccad7),origin=new T.Vector3()
 const socket=new T.Vector3(),target=new T.Vector3(),root=new T.Vector3()
 const facing=new T.Euler(),view=new T.Quaternion(),identity=new T.Quaternion()
 const neck=new T.Quaternion(),align=new T.Quaternion(),normal=new T.Vector3(),gaze=new T.Vector3()
 const ease=T.MathUtils.smoothstep,blend=T.MathUtils.lerp
 let elapsed=0,active=false,scale=1,yaw=0,pitch=0,side=1,power=0
 function begin(){
  if(active)return
  active=true;elapsed=0
  scale=body.scale.x;home.copy(body.position);facing.copy(body.rotation)
  power=light.intensity;lamp.copy(light.position);tint.copy(light.color)
  yaw=w.yaw;pitch=w.pitch;origin.copy(c.position);view.copy(c.quaternion)
  eye.copy(w.pos);eye.y+=w.eye
  side=w.pos.x<20?-1:1
  // The ladders face inward at +/- .71 radians. The tangent toward
  // the other silo clears both handrails, with a bias away from the wall.
  approach.set(-side*Math.cos(.98),0,Math.sin(.98))
 }
 function tick(f:Frame){
  if(!active)return false
  const t=elapsed+=f.dt
  const calm=w.mild||w.reduced
  const ascend=ease(t,0,.81),listen=ease(t,.59,1.44),coil=ease(t,2.77,3.2)
  const bite=ease(t,3.2,3.33)*(1-ease(t,3.44,3.68))
  const exit=ease(t,3.45,3.95),weight=ascend*(1-exit)
  const distance=scale*((calm?1.54:1.13)-.43*listen+.28*coil-(calm?.21:.65)*bite)
  target.copy(eye).addScaledVector(approach,distance)
  target.y+=scale*(-.76*(1-ascend)+.051*Math.sin(t*5.7)-.13*coil+.13*bite)
  root.copy(target).addScaledVector(approach,scale*(.53+.15*listen+.22*coil))
  root.y-=scale*(2.76-.12*coil)
  body.position.lerpVectors(home,root,weight)
  // pose() reads the unwrapped Y angle directly for tracking and foot IK.
  const delta=Math.atan2(-approach.x,-approach.z)-facing.y
  body.rotation.y=facing.y+weight*Math.atan2(Math.sin(delta),Math.cos(delta))
  const attack=(.08+.043*Math.sin(t*21)+.16*bite)*weight
  actor.pose(f.dt,3*scale,false,attack,(.29+.37*coil)*weight,false,weight<.03,
   blend(14,distance,weight),undefined,false,w.pos,true,false,undefined,
   {mode:bite>.1?'attack':coil>.1?'coil':'observe',climb:weight*(1-listen*.64)*(1-bite),pounce:bite,
    dissolve:ease(t,3.45,3.61)*(1-ease(t,3.84,3.95))},Math.round(3*scale)-3,w.reduced)
  // Re-aim around the current neck hinge, preserving the rig's head tilt.
  // The target socket is fixed in world space even during the lunge.
  skull.parent!.getWorldQuaternion(neck)
  normal.set(0,0,1).applyQuaternion(skull.quaternion)
  gaze.subVectors(eye,target).normalize().applyQuaternion(neck.invert())
  align.setFromUnitVectors(normal,gaze)
  align.slerp(identity,1-weight*.96)
  skull.quaternion.premultiply(align)
  skull.localToWorld(socket.set(-.02,.108,.125))
  root.subVectors(target,socket).multiplyScalar(weight)
  body.position.add(root)
  socket.add(root)
  const look=ease(t,.06,calm?.97:.68)*(1-exit)
  c.position.lerpVectors(origin,eye,look)
  c.lookAt(socket)
  c.quaternion.slerp(view,1-look)
  if(!calm)c.rotateZ(side*look*(.054*listen-.16*bite))
  // The normal flashlight is suspended in a cinematic.
  light.position.lerpVectors(lamp,eye,weight)
  light.position.y-=.14*scale*weight
  light.color.copy(tint).lerp(cold,weight*(1-bite))
  light.intensity=blend(power,distance*distance*(1.9+.43*bite),weight)
  if(t<3.95)return true
  active=false
  w.yaw=yaw;w.pitch=pitch
  c.position.copy(origin);c.quaternion.copy(view)
  body.position.copy(home);body.rotation.copy(facing);body.scale.setScalar(scale)
  light.position.copy(lamp);light.color.copy(tint);light.intensity=power
  return false
 }
 return {begin,tick}
}
