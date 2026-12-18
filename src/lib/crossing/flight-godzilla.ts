import * as T from 'three'

// Original gojira.glb, including the authored ten-second performance. Let
// the flight controller own world height and heading independently of the rig.
export function godzilla(model:T.Group,clips:T.AnimationClip[]){
 const clip=T.AnimationClip.findByName(clips,'All Animations_root')
 const skin=model.getObjectByName('Object_7')
 if(!clip||!(skin instanceof T.SkinnedMesh)||!(skin.material instanceof T.MeshStandardMaterial))
  throw new Error('Missing Gojira rig or animation')
 const bone=(name:string)=>{
  const joint=skin.skeleton.getBoneByName(name)
  if(!joint)throw new Error('Missing Gojira joint '+name)
  return joint
 }
 const jaw=bone('jawJA_JNT_1'),head=bone('headJA_JNT_4')
 const neck=bone('neckJA_JNT_6'),throat=bone('neckJB_JNT_5')
 const root=new T.Group(),pivot=new T.Group()
 root.name='Gojira'
 // Measured on the skinned mesh at frame zero. The tip of the tail
 // briefly dips below the feet later, so never recenter by the frame box.
 pivot.scale.setScalar(1/2.274)
 pivot.position.y=.034/2.274
 root.add(pivot);pivot.add(model)
 // Include the complete animated tail sweep in mesh-local units.
 skin.boundingSphere=new T.Sphere(new T.Vector3(0,90,-64),285)
 const hide=skin.material
 const mixer=new T.AnimationMixer(model)
 mixer.clipAction(clip).play()
 // Sample the original jaw limits. Leave the authored side-to-side motion
 // intact but move the open-mouth accent onto the actual sound envelope.
 mixer.setTime(.75)
 const shut=jaw.quaternion.clone()
 mixer.setTime(3)
 const open=jaw.quaternion.clone()
 const joints=[neck,throat,head,jaw]
 const sampled=joints.map(j=>j.quaternion.clone())
 const gaze=new T.Vector3(),world=new T.Quaternion(),local=new T.Quaternion()
 const duration=clip.duration
 function pose(seconds:number,calm:boolean,roar:number){
  // The mixer skips unchanged tracks. Restore the unmodified sample first
  // so repeated frames, slow playback and paused playback cannot accumulate tilt.
  for(let i=0;i<joints.length;i++)joints[i].quaternion.copy(sampled[i])
  mixer.setTime((Math.max(0,seconds)*(calm?.68:1))%duration)
  for(let i=0;i<joints.length;i++)sampled[i].copy(joints[i].quaternion)
  const power=T.MathUtils.clamp(roar,0,1)
  jaw.quaternion.slerp(shut,.88).slerp(open,power)
  if(power>0){
   // The snout points along head-local +Y. Share the lift through three
   // hinges, accounting for the changing pitch of the original animation.
   root.getWorldQuaternion(world).invert()
   head.getWorldQuaternion(local).premultiply(world)
   gaze.set(0,1,0).applyQuaternion(local)
   const pitch=Math.atan2(gaze.y,Math.hypot(gaze.x,gaze.z))
   const lift=Math.min(1.34,.34-pitch)*power*(calm?.65:1)
   neck.rotateX(-lift*.27);throat.rotateX(-lift*.34);head.rotateX(-lift*.39)
  }
  hide.emissiveIntensity=1.18+power*(calm?.45:1.75)
 }
 pose(0,false,0)
 return {root,pose}
}
