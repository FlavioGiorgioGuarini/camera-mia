import * as T from 'three'
import {base} from '../base'
import type {Build,CarId} from './rome-fleet'

// One tiny, factory-lit render per bay during a cold download. Real geometry
// takes over at the exact same anchor. Never hand a stand-in to the road.
export function showroomStills(slots:T.Group[],builds:Build[]){
 const screen=new T.PlaneGeometry(6.4,3.2)
 const loader=new T.TextureLoader()
 const frames=new Map<CarId,{mesh:T.Mesh<T.PlaneGeometry,T.MeshBasicMaterial>,paint:number}>()
 function remove(id:CarId){
  const frame=frames.get(id)
  if(!frame)return
  frame.mesh.removeFromParent()
  frame.mesh.material.map?.dispose()
  frame.mesh.material.dispose();frames.delete(id)
 }
 function update({id,paint}:Build){
  const frame=frames.get(id)
  if(!frame||frame.paint===paint)return
  frame.paint=paint
  loader.load(base+'crossing/garage/stills/'+id+'-'+paint+'.webp',texture=>{
   if(frames.get(id)!==frame||frame.paint!==paint){texture.dispose();return}
   texture.colorSpace=T.SRGBColorSpace
   const m=frame.mesh.material
   m.map?.dispose();m.map=texture;m.needsUpdate=true
   frame.mesh.visible=true
  })
 }
 function restore(build:Build){
  if(frames.has(build.id))return
  const i=builds.indexOf(build)
  const mesh=new T.Mesh(screen,new T.MeshBasicMaterial({transparent:true,depthWrite:false,toneMapped:false,fog:false}))
  mesh.visible=false
  mesh.name='Preview '+build.id
  // Move the plane towards the eye on the same sight lines. The front
  // tyres project below the factory floor at the centre of a bay.
  mesh.scale.setScalar(.45)
  mesh.renderOrder=1
  mesh.rotation.set(.087,Math.PI-slots[i].rotation.y-.074,0,'YXZ')
  slots[i].add(mesh)
  frames.set(build.id,{mesh,paint:-1})
  update(build)
 }
 builds.forEach(restore)
 const rotation=new T.Quaternion(),local=new T.Vector3(),anchor=new T.Vector3(0,.56,0)
 function align(camera:T.Camera){
  for(const {mesh} of frames.values()){
   const slot=mesh.parent!
   local.copy(camera.position).sub(slot.position).applyQuaternion(rotation.copy(slot.quaternion).invert())
   mesh.position.lerpVectors(local,anchor,mesh.scale.x)
  }
 }
 return {remove,restore,update,align,dispose(){for(const id of frames.keys())remove(id);screen.dispose()}}
}
