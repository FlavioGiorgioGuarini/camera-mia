import {MathUtils, Mesh, Raycaster, Vector3} from 'three'
import type {Object3D, PerspectiveCamera} from 'three'

// A head turn relative to the moving seat. Reapply after the director sets
// the pose each frame. Keep the horizon and heading untouched at rest.
export function passenger(){
 let yaw=0,pitch=0,aimX=0,aimY=0,idle=0
 function turn(dx:number,dy:number){
  aimX=MathUtils.clamp(aimX+dx,-1.23,1.23)
  aimY=MathUtils.clamp(aimY+dy,-.83,.56)
  idle=0
 }
 function face(camera:PerspectiveCamera,time:number,dt:number,holding:boolean,reduced:boolean){
  if(!holding)idle+=dt
  if(!reduced&&!holding&&idle>1.3){
   aimX*=Math.exp(-dt*3.35);aimY*=Math.exp(-dt*3.35)
   if(Math.abs(aimX)+Math.abs(aimY)<.00015)aimX=aimY=0
  }
  const ease=(a:number,b:number)=>reduced||Math.abs(a-b)<.0001?b:MathUtils.damp(a,b,24,dt)
  yaw=ease(yaw,aimX);pitch=ease(pitch,aimY)
  // Look back at the guide as the swell lifts. The crash owns the camera.
  const blend=1-MathUtils.smoothstep(time,64,68)
  if(yaw&&blend)camera.rotateY(yaw*blend)
  if(pitch&&blend)camera.rotateX(pitch*blend)
 }
 return {turn,face}
}

// Work in CSS pixels. Sample the lamp under the finger when it lands,
// before the boats move apart in the next swell.
export function lanternTargets(camera:PerspectiveCamera,near:Object3D,far:Object3D,guide:Object3D){
 const local=new Vector3(),point=new Vector3(),ndc=new Vector3()
 const ray=new Raycaster()
 function hits(lamp:Object3D,diameter:number,x:number,y:number,width:number,height:number){
  if(!lamp.visible||width<=0||height<=0)return false
  lamp.getWorldPosition(point)
  local.copy(point).applyMatrix4(camera.matrixWorldInverse)
  if(local.z>=-camera.near)return false
  ndc.copy(point).project(camera)
  if(Math.abs(ndc.x)>1||Math.abs(ndc.y)>1||ndc.z>1)return false
  const dx=x-(ndc.x+1)*width*.5,dy=y-(1-ndc.y)*height*.5
  const scale=height*.5*camera.projectionMatrix.elements[5]/(-local.z)
  // The far lamp has a luminous halo almost three metres across. Its
  // projected height can drift by a fingertip between two wave crests.
  const rx=lamp===far?MathUtils.clamp(scale,30,44):Math.max(24,diameter*scale*.58)
  const ry=lamp===far?Math.max(rx,34):Math.max(24,diameter*scale)
  if((dx/rx)**2+(dy/ry)**2>1)return false
  if(lamp===near||!guide.visible)return true
  // The helmsman's solid parts can hide the mast. A transparent halo
  // crossing the light is not a solid obstruction.
  ray.set(camera.position,point.clone().sub(camera.position).normalize())
  ray.far=point.distanceTo(camera.position)-.15
  return !ray.intersectObject(guide,true).some(hit=>{
   const mesh=hit.object
   return mesh instanceof Mesh&&mesh.visible&&mesh.material.opacity>.72
  })
 }
 return {
  hit(x:number,y:number,width:number,height:number){
   camera.updateWorldMatrix(true,false)
   return hits(near,.21,x,y,width,height)||hits(far,.28,x,y,width,height)
  },
  pan(lamp:Object3D){
   lamp.getWorldPosition(point)
   camera.worldToLocal(point)
   return MathUtils.clamp(1.45*point.x/Math.max(.01,Math.hypot(point.x,point.z)),-.92,.92)
  }
 }
}
