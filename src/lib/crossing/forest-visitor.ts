import * as T from 'three'

const ease=T.MathUtils.smoothstep
const vec=(x=0,y=0,z=0)=>new T.Vector3(x,y,z)
const orientation=(bone:T.Object3D)=>bone.getWorldQuaternion(new T.Quaternion())

// This GLB is in source units, facing −Z. Scale to the scalp rather than
// the moving tips of the four appendages, which can extend far above it.
export function visitor(model:T.Group,clips:T.AnimationClip[]){
 const root=new T.Group()
 root.name='Forest visitor'
 model.rotation.y=Math.PI
 model.scale.setScalar(2.6/107.35)
 root.add(model)
 const mixer=new T.AnimationMixer(model)
 const idle=T.AnimationClip.findByName(clips,'Idle')
 if(!idle)throw new Error('Forest visitor needs the Idle clip')
 mixer.clipAction(idle).play()
 mixer.setTime(0)
 model.traverse(o=>{if(o instanceof T.SkinnedMesh)o.frustumCulled=false})
 function joint(name:string){
  const bone=model.getObjectByName(name)
  if(!(bone instanceof T.Bone))throw new Error('Missing visitor joint '+name)
  return bone
 }
 const waist=joint('LowerTorso_02'),spine=joint('UpperTorso_03')
 const neck=joint('Neck_027'),head=joint('Head_028')
 const trunk=[waist,spine,neck,head].map(b=>({bone:b,rest:b.quaternion.clone()}))
 const upper=joint('UpperArmR_048'),fore=joint('LowerArmR_049'),hand=joint('HandR_050')
 function bend(bone:T.Bone,from:T.Quaternion,to:T.Quaternion){
  const rest=bone.quaternion.clone(),target=from.clone().invert().multiply(to)
  return (amount:number)=>bone.quaternion.copy(rest).slerp(target,amount)
 }
 // Humerus and radius share an elbow hinge. The hand turns palm-in to
 // expose the back of the fist without twisting the individual knuckles.
 const armDir=vec(-.36,-.57,.745).normalize(),foreDir=vec(.35,.305,.886).normalize()
 const hinge=vec().crossVectors(foreDir,armDir).normalize()
 const axis=(dir:T.Vector3)=>new T.Quaternion().setFromRotationMatrix(
  new T.Matrix4().makeBasis(hinge,dir,vec().crossVectors(hinge,dir)))
 const lift=axis(armDir),fold=axis(foreDir),palm=new T.Quaternion().setFromAxisAngle(vec(0,1,0),Math.PI/2)
 const shoulder=bend(upper,orientation(upper.parent!),lift)
 const elbow=bend(fore,lift,fold),wrist=bend(hand,fold,palm)
 const inverseHand=orientation(hand).invert()
 const fingers:Array<(amount:number)=>void>=[]
 function digit(names:string[],directions:T.Vector3[]){
  let previous=palm
  for(let i=0;i<names.length;i++){
   const bone=joint(names[i]),rest=inverseHand.clone().multiply(orientation(bone))
   const swing=new T.Quaternion().setFromUnitVectors(vec(0,1,0).applyQuaternion(rest),directions[i].normalize())
   const next=palm.clone().multiply(swing).multiply(rest)
   fingers.push(bend(bone,previous,next))
   previous=next
  }
 }
 const curl=(...angles:number[])=>angles.map(a=>vec(Math.sin(a),Math.cos(a),0))
 digit(['Index1R_051','Index2R_052','Index3R_053'],curl(1.34,2.77,3.8))
 digit(['Middle1R_057','Middle2R_058','Middle3R_059'],curl(-.06,.02,.1))
 digit(['Ring1R_060','Ring2R_061','Ring3R_062'],curl(1.44,2.86,3.82))
 digit(['Pinky1R_063','Pinky2R_064','Pinky3R_065'],curl(1.5,2.86,3.77))
 digit(['ThumbHR_054','Thumb1R_055','Thumb2R_056'],[vec(.77,.56,-.31),vec(.64,.74,.15),vec(.15,.43,.9)])
 function pose(seconds:number,calm:boolean){
  const t=Math.max(0,seconds)
  mixer.setTime(t*(calm?.45:1))
  // Sample offsets from rest, never accumulate them across paused frames
  // or when a previously seen moment is replayed.
  const lift=ease(t,.21,1.02),retract=ease(t,2.85,3.26)
  const lunge=ease(t,2.85,3.45)*(calm?.68:1)
  const still=calm?.28:1,held=lift*(1-retract)
  for(const {bone,rest} of trunk)bone.quaternion.copy(rest)
  waist.rotateX(-.46*lunge)
  spine.rotateX(-.12*lunge)
  neck.rotateX(.13*lunge)
  head.rotateX(.4*lunge+.047*held)
  head.rotateZ(still*(.22*ease(t,.35,1.37)-.31*ease(t,2.65,3.13)+.024*Math.sin(5.3*t)))
  shoulder(held)
  elbow(ease(t,.08,.91)*(1-retract))
  wrist(ease(t,.31,1.07)*(1-retract))
  hand.rotateZ(.051*held*still*Math.sin(4.9*t))
  const close=ease(t,.35,1.1)*(1-ease(t,2.9,3.39))
  for(const finger of fingers)finger(close)
 }
 return {root,pose}
}
