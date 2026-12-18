import {sceneFetch} from './crossing/scene-fetch'
import * as T from 'three'
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js'
import {base} from './base'

/** Root origin is the tip of the rostrum. Its rest length is 22 m, facing +Z.
 * tick takes elapsed seconds, pursuit intensity and jaw opening (0 to 1).
 * Ramp the opening back to zero for the grasp. Lighting belongs to the ocean. */
export async function loadReaper(signal:AbortSignal){
 const response=await sceneFetch(base+'abyss/reaper.glb',{signal})
 if(!response.ok)throw Error('Reaper GLB · '+response.status)
 const bytes=await response.arrayBuffer()
 signal.throwIfAborted()
 const {scene:root,animations}=await new GLTFLoader().parseAsync(bytes,'')
 const mixer=new T.AnimationMixer(root)
 let released=false
 function dispose(){
  if(released)return
  released=true
  signal.removeEventListener('abort',dispose)
  root.removeFromParent()
  mixer.stopAllAction()
  mixer.uncacheRoot(root)
  root.traverse(node=>{
   if(!(node instanceof T.Mesh))return
   if(node instanceof T.SkinnedMesh)node.skeleton.dispose()
   node.geometry.dispose()
   for(const material of [node.material].flat()){
    for(const value of new Set(Object.values(material)))if(value instanceof T.Texture){
     value.dispose()
     value.image?.close?.()
    }
    material.dispose()
   }
  })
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
  const backbone=['spine1','spline1p5','Spine2','spine3','tail_midBase','tail_midMid','tail_midEnd'].map(hinge)
  const neck=hinge('neck'),head=hinge('head'),jaw=hinge('jaw')
  const arms=['left','right'].map((side,i)=>({
   sign:i?-1:1,shoulder:hinge('shoulder_'+side),fin:hinge('fin_'+side+'Anal'),fluke:hinge('tail_'+side+'End')
  }))
  // The supplied rig really calls the lower right joints LB...6 and LB...1 1.
  const claws=[
   {sign:1,up:1,base:hinge('LT_mandable'),end:hinge('LT_mandable1')},
   {sign:-1,up:1,base:hinge('RT_mandable'),end:hinge('RT_mandable1')},
   {sign:1,up:-1,base:hinge('LB_mandable'),end:hinge('LB_mandable1')},
   {sign:-1,up:-1,base:hinge('LB_mandable6'),end:hinge('LB_mandable1_1')}
  ]
  const tick=(t:number,aggression:number,bite:number)=>{
   if(released)return
   const chase=T.MathUtils.clamp(aggression,0,1),open=T.MathUtils.clamp(bite,0,1)
   // Restore before absolute sampling. Three can omit writes to unchanging
   // tracks, including during pause, seek and repeated ticks at the same t.
   for(const {bone,rest} of restore)bone.quaternion.copy(rest)
   mixer.setTime(t)
   for(const {bone,rest} of restore)rest.copy(bone.quaternion)
   const phase=2.35*t,surge=5.1*t,breath=Math.sin(2.8*t),twitch=Math.sin(13*t)*chase
   for(let i=0;i<backbone.length;i++){
    const u=i/(backbone.length-1)
    const wave=(1-chase)*Math.sin(phase-i*.91)+1.55*chase*Math.sin(surge-i*1.03)
    backbone[i]((.012+.036*u)*Math.sin(phase-i*.78+.6),(.042+.135*u)*wave,.022*wave)
   }
   for(const arm of arms){
    const stroke=Math.sin(phase+.35*arm.sign)
    arm.shoulder(.075*stroke,arm.sign*.11*chase,arm.sign*(.08*stroke-.12*chase))
    arm.fin(.15*Math.sin(phase+2),arm.sign*.18*stroke,arm.sign*.09*breath)
    arm.fluke(.13*stroke,.14*Math.sin(phase+.6),arm.sign*.13*Math.cos(phase))
   }
   neck(-.12*open,.044*Math.sin(phase)*(1-chase),.03*Math.sin(t))
   head(-.11*open+.014*breath,.019*twitch,.07*chase*Math.sin(3*t))
   jaw(.046*(1+breath)+.57*open,0)
   for(const claw of claws){
    const flex=(.5+.5*breath)*.085+.15*chase+.8*open
    const fan=claw.sign*claw.up*flex
    claw.base(-claw.up*.095*open,claw.sign*(.22*flex+.014*twitch),fan*.43)
    claw.end(-claw.up*.19*open,claw.sign*(.91*flex+.027*twitch),-fan*.74)
   }
   body.emissiveIntensity=3.1+chase*3.2+open*4.6+breath*.35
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
