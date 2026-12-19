import * as T from 'three'

// Orthographic framing in camera space. A metre of instrument width projects
// onto both axes when orbiting. Include the raised lid, handles and pockets.
export function inspectorFrame(){
 const limits=new T.Box3(),box=new T.Box3(),view=new T.Matrix4()
 const centre=new T.Vector3(),size=new T.Vector3()
 return (root:T.Object3D,camera:T.OrthographicCamera,aspect:number)=>{
  root.updateMatrixWorld()
  camera.updateMatrixWorld()
  limits.makeEmpty()
  root.traverseVisible(obj=>{
   if(!(obj instanceof T.Mesh))return
   const source=obj instanceof T.InstancedMesh?obj:obj.geometry
   if(source.boundingBox===null)source.computeBoundingBox()
   if(!source.boundingBox)return
   view.multiplyMatrices(camera.matrixWorldInverse,obj.matrixWorld)
   limits.union(box.copy(source.boundingBox).applyMatrix4(view))
  })
  limits.getCenter(centre);limits.getSize(size)
  return {x:centre.x,y:centre.y,half:Math.max(size.x,size.y*aspect)*.545}
 }
}
