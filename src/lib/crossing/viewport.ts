import {PerspectiveCamera} from 'three'

const field=(width:number)=>width<660?79:68

// Track the gameplay lens separately from shots such as the forest cameo
// and Rome's workbench. They save and later restore the previous field.
export function viewport(){
 let current=0,target=0
 function create(width:number,height:number){
  current=target=field(width)
  return new PerspectiveCamera(current,width/height,.04,350)
 }
 function adopt(camera:PerspectiveCamera){
  if(current===target||camera.fov!==current||camera.view?.enabled)return false
  camera.fov=current=target
  return true
 }
 function resize(camera:PerspectiveCamera,width:number,height:number){
  target=field(width)
  camera.aspect=width/height
  adopt(camera)
  camera.updateProjectionMatrix()
 }
 // The shot may have restored its saved field after the last resize event.
 function afterTick(camera:PerspectiveCamera){
  if(adopt(camera))camera.updateProjectionMatrix()
 }
 return {create,resize,afterTick}
}
