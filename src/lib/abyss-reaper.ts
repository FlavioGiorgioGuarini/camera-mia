import {sceneFetch} from './crossing/scene-fetch'
import {readSceneGLB} from './crossing/scene-glb'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from './base'

// This 24 fps clip starts on frame 1. Three holds that frame over the
// missing interval, snapping from the last sample at each loop. Extend
// the runtime tracks to interpolate across the seam with their own type
// (in particular, quaternion slerp). The source file stays untouched.
function closeLoop(clip:T.AnimationClip){
 for(const track of clip.tracks){
  const {times,values}=track
  if(times[0]<=0||times.length<3||times[times.length-1]!==clip.duration)continue
  const size=track.getValueSize()
  track.times=new Float32Array(times.length+1)
  track.times.set(times,1)
  track.values=new Float32Array(values.length+size)
  track.values.set(values.subarray(values.length-size))
  track.values.set(values,size)
 }
}

/** Root origin is the tip of the rostrum. Its rest length is 22 m, facing +Z.
 * tick takes elapsed seconds, pursuit intensity and jaw opening (0 to 1),
 * the current pass clock and active seconds since defeat.
 * Ramp the opening back to zero for the grasp. Lighting belongs to the ocean. */
export async function loadReaper(signal:AbortSignal,reduced=false){
 const response=await sceneFetch(base+'abyss/reaper.glb',{signal})
 if(!response.ok)throw Error('Reaper GLB · '+response.status)
 const bytes=await readSceneGLB(response,signal)
 signal.throwIfAborted()
 const {scene:root,animations}=await new GLTFLoader().parseAsync(bytes,'')
 // Later transformations attach their own shared meshes to these joints.
 // Only the imported geometry belongs to the GLB lifecycle.
 const imported:T.Mesh[]=[]
 root.traverse(node=>{if(node instanceof T.Mesh)imported.push(node)})
 const mixer=new T.AnimationMixer(root)
 let released=false
 function dispose(){
  if(released)return
  released=true
  signal.removeEventListener('abort',dispose)
  root.removeFromParent()
  mixer.stopAllAction()
  mixer.uncacheRoot(root)
  for(const node of imported){
   if(node instanceof T.SkinnedMesh)node.skeleton.dispose()
   node.geometry.dispose()
   for(const material of [node.material].flat()){
    for(const value of new Set(Object.values(material)))if(value instanceof T.Texture){
     value.dispose()
     value.image?.close?.()
    }
    material.dispose()
   }
  }
 }
 try{
  signal.throwIfAborted()
  const anchor=root.getObjectByName('ReaperAnchor')
  const skin=root.getObjectByName('Reaper_Leviathan_geo')
  if(!(skin instanceof T.SkinnedMesh)||!anchor||!animations[0]||!Number.isInteger(anchor.userData.nose))
   throw Error('Reaper · rig')
  const nose=anchor.userData.nose as number,tip=new T.Vector3()
  root.name='Reaper Leviathan'
  skin.castShadow=skin.receiveShadow=true
  // The travelling tail wave exceeds a bind-pose bounding sphere. One draw
  // is cheaper than rebuilding a 5K-vertex skinned volume every frame.
  skin.frustumCulled=false
  const body=skin.material as T.MeshStandardMaterial
  if(body.map)body.map.anisotropy=4
  closeLoop(animations[0])
  mixer.clipAction(animations[0]).play()
  mixer.setTime(0)
  root.updateMatrixWorld(true)

  // FBX bone rolls differ across the two sides. Resolve the model-space
  // pitch, yaw and roll axes in each joint's own parent frame once.
  const delta=new T.Quaternion(),restore:{bone:T.Bone,rest:T.Quaternion}[]=[]
  const hinge=(name:string)=>{
   const bone=skin.skeleton.getBoneByName(name)
   if(!bone?.parent)throw Error('Reaper · '+name)
   const local=bone.parent.getWorldQuaternion(new T.Quaternion()).invert()
   const x=new T.Vector3(1,0,0).applyQuaternion(local)
   const y=new T.Vector3(0,1,0).applyQuaternion(local)
   const z=new T.Vector3(0,0,1).applyQuaternion(local)
   restore.push({bone,rest:bone.quaternion.clone()})
   return (pitch:number,yaw:number,roll=0)=>{
    if(pitch)bone.quaternion.premultiply(delta.setFromAxisAngle(x,pitch))
    if(yaw)bone.quaternion.premultiply(delta.setFromAxisAngle(y,yaw))
    if(roll)bone.quaternion.premultiply(delta.setFromAxisAngle(z,roll))
   }
  }
  const chain=['spine1','spline1p5','Spine2','spine3','tail_midBase','tail_midMid','tail_midEnd']
  const positions=chain.map(name=>{
   const joint=skin.skeleton.getBoneByName(name)
   if(!joint)throw Error('Reaper · '+name)
   return joint.getWorldPosition(new T.Vector3())
  })
  let length=0
  const distances=positions.map((point,i)=>length+=i?point.distanceTo(positions[i-1]):0)
  const backbone=chain.map((name,i)=>({turn:hinge(name),u:distances[i]/length}))
  const neck=hinge('neck'),head=hinge('head'),jaw=hinge('jaw'),throat=hinge('throat')
  const arms=['Left','Right'].map((id,i)=>{
   const side=id.toLowerCase(),finger='fing'+id+'_mid'
   return {sign:i?-1:1,shoulder:hinge('shoulder_'+side),hand:hinge('hand'+id+'_mid'),
    base:hinge(finger+'Base'),end:hinge(finger+'Mid'),fin:hinge('fin_'+side+'Anal'),
    fluke:hinge('tail_'+side+'End')}
  })
  // The supplied rig really calls the lower right joints LB...6 and LB...1 1.
  const claws=[
   {sign:1,up:1,base:hinge('LT_mandable'),end:hinge('LT_mandable1')},
   {sign:-1,up:1,base:hinge('RT_mandable'),end:hinge('RT_mandable1')},
   {sign:1,up:-1,base:hinge('LB_mandable'),end:hinge('LB_mandable1')},
   {sign:-1,up:-1,base:hinge('LB_mandable6'),end:hinge('LB_mandable1_1')}
  ]
  const {clamp,smoothstep}=T.MathUtils
  let settledAt=-Infinity
  const tick=(age:number,aggression:number,bite:number,attack=0,sinking=0)=>{
   if(released)return
   // The result screen can stay open indefinitely. Skip all clip and bone
   // updates once the same defeat has settled, and reset on replay or seek.
   const stopped=sinking>=2.4
   if(stopped&&Math.abs(age-sinking-settledAt)<1e-8)return
   settledAt=stopped?age-sinking:-Infinity
   // Integral of 1-smoothstep. The original clip coasts to a stop without
   // restarting it, or continuing to fight indefinitely on the result screen.
   const coast=clamp(sinking/2.4,0,1)
   const t=(age-sinking+2.4*coast*(1-coast*coast*(1-.5*coast)))*(reduced?.48:1)
   const life=1-smoothstep(sinking,0,1.8),motion=life*(reduced?.24:1)
   const chase=clamp(aggression,0,1)*life,open=clamp(bite,0,1)*life
   // Restore before absolute sampling. Three can omit writes to unchanging
   // tracks, including during pause, seek and repeated ticks at the same t.
   for(const {bone,rest} of restore)bone.quaternion.copy(rest)
   mixer.setTime(t)
   for(const {bone,rest} of restore)rest.copy(bone.quaternion)
   const phase=2.35*t,breath=Math.sin(2.8*t)*motion,twitch=reduced?0:Math.sin(13*t)*chase
   // One extra full travelling wave per charge, delayed by the distance
   // along the back. Both the phase and its rate match at the pass seam.
   const extra=reduced?0:2*Math.PI
   let tail=phase
   for(const {turn,u} of backbone){
    const power=(1-smoothstep(sinking,.6*u,1.8+.6*u))*(reduced?.24:1)
    tail=phase+extra*smoothstep(attack-.44*u,4.2,7.76)-5.65*u
    const wave=(1+.55*chase)*Math.sin(tail)*power
    turn((.012+.036*u)*Math.sin(tail+.6)*power,(.042+.135*u)*wave,.022*wave)
   }
   for(const arm of arms){
    // The leading edge folds for the sprint; each flexible tip follows later.
    const s=arm.sign,beat=phase+.35*s,stroke=Math.sin(beat)*motion
    const tuck=chase*motion
    arm.shoulder(.075*stroke,s*.32*tuck,s*(.08*stroke-.12*tuck))
    arm.hand(0,s*.29*tuck,s*.115*Math.sin(beat-.48)*motion)
    arm.base(0,s*.18*tuck,s*.14*Math.sin(beat-.91)*motion)
    arm.end(0,s*.09*tuck,s*.19*Math.sin(beat-1.42)*motion)
    arm.fin(.15*Math.sin(tail+2)*motion,s*.18*stroke,s*.09*breath)
    arm.fluke(.13*stroke,.14*Math.sin(tail+.6)*motion,s*.13*Math.cos(tail)*motion)
   }
   neck(-.12*open,.044*Math.sin(phase)*(1-chase)*motion,.03*Math.sin(t)*motion)
   head(-.11*open+.014*breath,.019*twitch,.07*chase*Math.sin(3*t)*motion)
   throat(.12*Math.sin(2.8*t-.62)*motion+.26*open,0)
   jaw(.046*(1+breath)+.57*open+.076*(1-life),0)
   for(const claw of claws){
    const flex=(.5+.5*breath)*.085+(.04+.11*open)*chase+.8*open
    const fan=claw.sign*claw.up*flex
    claw.base(-claw.up*.095*open,claw.sign*(.22*flex+.014*twitch),fan*.43)
    claw.end(-claw.up*.19*open,claw.sign*(.91*flex+.027*twitch),-fan*.74)
   }
   body.emissiveIntensity=.2+life*(2.9+breath*.35)+chase*3.2+open*4.6
   // Remove only the displacement of the animated nose, leaving locomotion
   // and the collision path under the caller's control even on a looping clip.
   root.updateMatrixWorld(true)
   skin.getVertexPosition(nose,tip).applyMatrix4(skin.matrixWorld)
   anchor.position.sub(root.worldToLocal(tip))
  }
  tick(0,0,0)
  signal.addEventListener('abort',dispose,{once:true})
  return {root,tick,dispose}
 }catch(error){dispose();throw error}
}
